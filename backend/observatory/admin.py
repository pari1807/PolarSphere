from django.contrib import admin
from .models import Station, Route, Zone


@admin.register(Station)
class StationAdmin(admin.ModelAdmin):
    list_display = ('name', 'station_type', 'hemisphere', 'operator_country', 'latitude', 'longitude', 'current_temp_c', 'is_active')
    list_filter = ('hemisphere', 'station_type', 'is_active', 'operator_country')
    search_fields = ('name', 'operator_country', 'scientific_focus')


@admin.register(Route)
class RouteAdmin(admin.ModelAdmin):
    list_display = ('name', 'expedition_leader', 'year', 'hemisphere')
    list_filter = ('hemisphere', 'year')


@admin.register(Zone)
class ZoneAdmin(admin.ModelAdmin):
    list_display = ('name', 'zone_type')
    list_filter = ('zone_type',)
