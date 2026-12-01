from research.models import Category, Paper
from events.models import Event
from climate.models import DataSourceLog

def global_context(request):
    return {
        'nav_categories': Category.objects.all()[:6],
        'upcoming_events_count': Event.objects.filter(is_published=True).count(),
        'portal_status': DataSourceLog.objects.first() or {'status': 'Live Operations', 'provider': 'NASA/NSIDC/NOAA'},
    }
