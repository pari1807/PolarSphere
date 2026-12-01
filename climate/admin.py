from django.contrib import admin
from .models import SeaIceReading, TemperatureReading, DataSourceLog


@admin.register(SeaIceReading)
class SeaIceReadingAdmin(admin.ModelAdmin):
    list_display = ('hemisphere', 'date', 'extent_million_sq_km', 'anomaly_percent', 'source')
    list_filter = ('hemisphere', 'source')
    date_hierarchy = 'date'


@admin.register(TemperatureReading)
class TemperatureReadingAdmin(admin.ModelAdmin):
    list_display = ('region', 'year', 'month', 'anomaly_celsius', 'source')
    list_filter = ('region', 'source')
    search_fields = ('year', 'source')


@admin.register(DataSourceLog)
class DataSourceLogAdmin(admin.ModelAdmin):
    list_display = ('dataset_name', 'provider', 'status', 'record_count', 'last_updated')
    list_filter = ('provider', 'status')
