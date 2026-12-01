from django.shortcuts import render
from django.http import JsonResponse
from .models import SeaIceReading, TemperatureReading, DataSourceLog

def climate_dashboard_view(request):
    latest_arctic = SeaIceReading.objects.filter(hemisphere='north').order_by('-date').first()
    latest_antarctic = SeaIceReading.objects.filter(hemisphere='south').order_by('-date').first()
    latest_temp = TemperatureReading.objects.order_by('-year').first()
    data_sources = DataSourceLog.objects.all()

    context = {
        'latest_arctic': latest_arctic,
        'latest_antarctic': latest_antarctic,
        'latest_temp': latest_temp,
        'data_sources': data_sources,
    }
    return render(request, 'climate/dashboard.html', context)

def api_sea_ice_data(request):
    hemisphere = request.GET.get('hemisphere', 'north')
    readings = SeaIceReading.objects.filter(hemisphere=hemisphere).order_by('date')[:36]
    data = [{
        'date': r.date.strftime('%Y-%m-%d'),
        'extent': r.extent_million_sq_km,
        'anomaly': r.anomaly_percent
    } for r in readings]
    return JsonResponse({'status': 'ok', 'hemisphere': hemisphere, 'readings': data})
