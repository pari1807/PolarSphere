from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from .models import SeaIceReading, TemperatureReading, DataSourceLog
from .serializers import (
    SeaIceReadingSerializer, TemperatureReadingSerializer,
    DataSourceLogSerializer,
)
from .services.noaa_service import sync_temperature_readings_to_db


def _ensure_temperature_readings():
    if not TemperatureReading.objects.exists():
        sync_temperature_readings_to_db(years_back=45)


@api_view(['GET'])
@permission_classes([AllowAny])
def api_climate_overview(request):
    """Summary stats for climate dashboard hero cards."""
    _ensure_temperature_readings()

    arctic = SeaIceReading.objects.filter(hemisphere='north').order_by('-date').first()
    antarctic = SeaIceReading.objects.filter(hemisphere='south').order_by('-date').first()
    temp = (
        TemperatureReading.objects.filter(region='global').order_by('-year', '-month').first()
        or TemperatureReading.objects.order_by('-year', '-month').first()
    )
    arctic_temp = TemperatureReading.objects.filter(region='arctic').order_by('-year', '-month').first()
    sources = DataSourceLog.objects.count()

    return Response({
        'arctic_ice': {
            'extent': arctic.extent_million_sq_km if arctic else None,
            'date': arctic.date if arctic else None,
            'anomaly': arctic.anomaly_percent if arctic else None,
        },
        'antarctic_ice': {
            'extent': antarctic.extent_million_sq_km if antarctic else None,
            'date': antarctic.date if antarctic else None,
            'anomaly': antarctic.anomaly_percent if antarctic else None,
        },
        'temperature': {
            'anomaly': temp.anomaly_celsius if temp else None,
            'year': temp.year if temp else None,
            'region': temp.get_region_display() if temp else None,
            'source': temp.source if temp else None,
            'arctic_anomaly': arctic_temp.anomaly_celsius if arctic_temp else None,
        },
        'data_sources_count': sources,
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_sea_ice(request):
    hemisphere = request.GET.get('hemisphere', 'north')
    limit = int(request.GET.get('limit', 60))
    readings = SeaIceReading.objects.filter(hemisphere=hemisphere).order_by('date')[:limit]
    return Response({
        'hemisphere': hemisphere,
        'readings': SeaIceReadingSerializer(readings, many=True).data,
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_temperature(request):
    _ensure_temperature_readings()
    region = request.GET.get('region', 'global')
    readings = TemperatureReading.objects.filter(region=region).order_by('year', 'month')
    return Response({
        'region': region,
        'readings': TemperatureReadingSerializer(readings, many=True).data,
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_data_sources(request):
    sources = DataSourceLog.objects.all()
    return Response(DataSourceLogSerializer(sources, many=True).data)
