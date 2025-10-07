from datetime import date
from django.db.models import Count, Q, Min
from django.db import models
from rest_framework import viewsets, mixins, status
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser

from .models import Equipment, Booking
from .serializers import (
    EquipmentSerializer,
    BookingSerializer,
    AvailabilityQuerySerializer,
)


class EquipmentViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.CreateModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    queryset = Equipment.objects.filter(is_active=True).order_by("name")
    serializer_class = EquipmentSerializer
    permission_classes = [AllowAny]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    @action(detail=True, methods=["get"], url_path="availability", permission_classes=[AllowAny])
    def availability(self, request, pk=None):
        equipment = self.get_object()
        serializer = AvailabilityQuerySerializer(data=request.query_params)
        serializer.is_valid(raise_exception=True)
        start_date = serializer.validated_data["start_date"]
        end_date = serializer.validated_data["end_date"]

        # Get all overlapping bookings
        overlapping_bookings = Booking.objects.filter(
            equipment=equipment,
            start_date__lte=end_date,
            end_date__gte=start_date,
        )
        
        # Calculate available quantity
        overlapping_count = overlapping_bookings.count()
        available_quantity = max(equipment.stock - overlapping_count, 0)
        
        # Compute next free window (start and end) relative to a reference date
        # Reference date: the requested start_date within the equipment's availability window
        from datetime import timedelta
        ref = start_date
        if equipment.availability_start and ref < equipment.availability_start:
            ref = equipment.availability_start
        if equipment.availability_end and ref > equipment.availability_end:
            ref = equipment.availability_end

        # Get all bookings for the equipment, ordered by start
        all_bookings = (
            Booking.objects.filter(equipment=equipment)
            .order_by("start_date")
            .values("start_date", "end_date")
        )

        next_window_start = None
        next_window_end = None

        # Helper to clamp dates within equipment overall availability
        def clamp_within_window(d):
            if equipment.availability_start and d < equipment.availability_start:
                return equipment.availability_start
            if equipment.availability_end and d > equipment.availability_end:
                return equipment.availability_end
            return d

        # Find if ref falls inside a booking; if so, free starts the day after that booking ends
        covering_booking = None
        for b in all_bookings:
            if b["start_date"] <= ref <= b["end_date"]:
                covering_booking = b
                break

        if covering_booking:
            candidate_start = covering_booking["end_date"] + timedelta(days=1)
        else:
            candidate_start = ref

        candidate_start = clamp_within_window(candidate_start)

        # Find the next booking that starts after candidate_start to bound the free window
        next_blocking = None
        for b in all_bookings:
            if b["start_date"] > candidate_start:
                next_blocking = b
                break

        if next_blocking:
            candidate_end = next_blocking["start_date"] - timedelta(days=1)
        else:
            candidate_end = equipment.availability_end or end_date

        if candidate_end and candidate_start and candidate_start <= candidate_end:
            next_window_start = candidate_start
            next_window_end = candidate_end
        
        return Response({
            "equipment_id": equipment.id,
            "start_date": start_date,
            "end_date": end_date,
            "available": available_quantity > 0,
            "available_quantity": available_quantity,
            "total_stock": equipment.stock,
            "booked_quantity": overlapping_count,
            # Backward compat single date and the new explicit window
            "next_available_date": (next_window_start.isoformat() if next_window_start else None),
            "next_window_start": (next_window_start.isoformat() if next_window_start else None),
            "next_window_end": (next_window_end.isoformat() if next_window_end else None),
            "equipment_availability_start": equipment.availability_start,
            "equipment_availability_end": equipment.availability_end,
        })

    def get_permissions(self):
        if self.action in ["create", "update", "partial_update", "destroy"]:
            return [IsAuthenticated()]
        return super().get_permissions()

    def perform_create(self, serializer):
        if self.request.user.is_authenticated:
            serializer.save(owner=self.request.user)
        else:
            serializer.save()

    def list(self, request, *args, **kwargs):
        qs = self.get_queryset()
        # Filters: q, category, location, min_price, max_price, date
        q = request.query_params.get("q")
        category = request.query_params.get("category")
        location = request.query_params.get("location")
        min_price = request.query_params.get("min_price")
        max_price = request.query_params.get("max_price")
        date_str = request.query_params.get("date")

        if q:
            qs = qs.filter(Q(name__icontains=q) | Q(description__icontains=q))
        if category:
            qs = qs.filter(category__iexact=category)
        if location:
            qs = qs.filter(location__icontains=location)
        if min_price:
            qs = qs.filter(daily_price__gte=min_price)
        if max_price:
            qs = qs.filter(daily_price__lte=max_price)
        if date_str:
            try:
                target = date.fromisoformat(date_str)
                qs = qs.filter(
                    Q(availability_start__isnull=True) | Q(availability_start__lte=target),
                    Q(availability_end__isnull=True) | Q(availability_end__gte=target),
                )
            except ValueError:
                pass

        self.queryset = qs
        return super().list(request, *args, **kwargs)


class BookingViewSet(mixins.CreateModelMixin, mixins.ListModelMixin, viewsets.GenericViewSet):
    queryset = Booking.objects.select_related("equipment", "user").all().order_by("-created_at")
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # Users can see their own bookings; staff can see all
        qs = super().get_queryset()
        user = self.request.user
        if user and user.is_authenticated and not user.is_staff:
            qs = qs.filter(user=user)
        return qs

    @action(detail=False, methods=["post"], url_path="checkout")
    def checkout(self, request):
        # payload: { items: [{ equipment: id, start_date, end_date }...] }
        items = request.data.get("items", [])
        if not isinstance(items, list) or not items:
            return Response({"detail": "No items provided"}, status=400)
        created = []
        for item in items:
            serializer = BookingSerializer(data=item, context={"request": request})
            serializer.is_valid(raise_exception=True)
            created.append(serializer.save())
        return Response(BookingSerializer(created, many=True).data, status=201)


# Create your views here.
