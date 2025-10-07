from django.db import models
from django.utils import timezone
import os


def equipment_image_upload_path(instance, filename):
    """Generate upload path for equipment images"""
    return f'equipment_images/{instance.id}/{filename}'


class Equipment(models.Model):
    owner = models.ForeignKey("accounts.CustomUser", on_delete=models.CASCADE, related_name="owned_equipment", null=True, blank=True)
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    category = models.CharField(max_length=100, blank=True)
    location = models.CharField(max_length=255, blank=True)
    daily_price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    stock = models.PositiveIntegerField(default=1)
    image_url = models.URLField(blank=True)  # Keep for backward compatibility
    image = models.FileField(upload_to=equipment_image_upload_path, blank=True, null=True)  # New field for file uploads
    availability_start = models.DateField(null=True, blank=True)
    availability_end = models.DateField(null=True, blank=True)
    is_active = models.BooleanField(default=True)

    def __str__(self) -> str:  # type: ignore[override]
        return f"{self.name} (stock: {self.stock})"


class Booking(models.Model):
    equipment = models.ForeignKey(Equipment, on_delete=models.CASCADE, related_name="bookings")
    user = models.ForeignKey("accounts.CustomUser", on_delete=models.CASCADE, related_name="equipment_bookings")
    start_date = models.DateField()
    end_date = models.DateField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [
            models.Index(fields=["equipment", "start_date", "end_date"]),
        ]

    def __str__(self) -> str:  # type: ignore[override]
        return f"{self.equipment.name}: {self.start_date} → {self.end_date} for {self.user_id}"

    def clean(self) -> None:  # type: ignore[override]
        # Basic validations
        if self.end_date < self.start_date:
            from django.core.exceptions import ValidationError

            raise ValidationError("end_date must be on or after start_date")

        if self.start_date < timezone.now().date():
            from django.core.exceptions import ValidationError

            raise ValidationError("start_date cannot be in the past")

        # Validate within equipment availability window if defined
        if self.equipment.availability_start and self.start_date < self.equipment.availability_start:
            from django.core.exceptions import ValidationError

            raise ValidationError("Requested dates start before equipment availability")
        if self.equipment.availability_end and self.end_date > self.equipment.availability_end:
            from django.core.exceptions import ValidationError

            raise ValidationError("Requested dates end after equipment availability")

        # Stock-aware availability: count overlapping bookings and compare to stock
        overlap_qs = (
            Booking.objects.filter(equipment=self.equipment)
            .exclude(pk=self.pk)
            .filter(start_date__lte=self.end_date, end_date__gte=self.start_date)
        )
        overlapping_count = overlap_qs.count()
        if overlapping_count >= self.equipment.stock:
            from django.core.exceptions import ValidationError

            raise ValidationError("No stock available for the selected dates")


# Create your models here.
