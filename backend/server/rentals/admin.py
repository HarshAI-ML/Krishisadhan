from django.contrib import admin
from .models import Equipment, Booking


@admin.register(Equipment)
class EquipmentAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "stock", "daily_price", "is_active")
    list_filter = ("is_active",)
    search_fields = ("name",)


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ("id", "equipment", "user", "start_date", "end_date", "created_at")
    list_filter = ("start_date", "end_date", "equipment")
    search_fields = ("equipment__name", "user__email")


# Register your models here.
