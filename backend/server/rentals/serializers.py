from rest_framework import serializers
from .models import Equipment, Booking


class EquipmentSerializer(serializers.ModelSerializer):
    owner_name = serializers.SerializerMethodField()
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = Equipment
        fields = [
            "id",
            "owner",
            "owner_name",
            "name",
            "description",
            "category",
            "location",
            "daily_price",
            "stock",
            "image_url",
            "image",
            "availability_start",
            "availability_end",
            "is_active",
        ]
        read_only_fields = ["owner"]

    def get_owner_name(self, obj):
        return getattr(obj.owner, "email", None) or getattr(obj.owner, "username", None)
    
    def get_image_url(self, obj):
        """Return the image URL - either from uploaded file or from image_url field"""
        if obj.image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.image.url)
            return obj.image.url
        return obj.image_url


class AvailabilityQuerySerializer(serializers.Serializer):
    start_date = serializers.DateField()
    end_date = serializers.DateField()


class BookingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = ["id", "equipment", "user", "start_date", "end_date", "created_at"]
        read_only_fields = ["id", "created_at", "user"]

    def validate(self, attrs):
        # defer detailed checks to model.clean but ensure minimal integrity
        if attrs["end_date"] < attrs["start_date"]:
            raise serializers.ValidationError("end_date must be on or after start_date")
        return attrs

    def create(self, validated_data):
        request = self.context.get("request")
        if request and request.user and request.user.is_authenticated:
            validated_data["user"] = request.user
        return super().create(validated_data)


