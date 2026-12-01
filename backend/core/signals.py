from django.core.cache import cache
from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver

from climate.models import DataSourceLog, SeaIceReading, TemperatureReading
from community.models import Community
from core.models import NewsItem
from events.models import Event
from observatory.models import Station
from research.models import Paper


@receiver([post_save, post_delete], sender=Paper)
@receiver([post_save, post_delete], sender=Event)
@receiver([post_save, post_delete], sender=Community)
@receiver([post_save, post_delete], sender=NewsItem)
@receiver([post_save, post_delete], sender=Station)
def invalidate_public_landing_cache(**kwargs):
    cache.delete('public_landing_payload')


@receiver([post_save, post_delete], sender=SeaIceReading)
@receiver([post_save, post_delete], sender=TemperatureReading)
@receiver([post_save, post_delete], sender=DataSourceLog)
def invalidate_climate_overview_cache(**kwargs):
    cache.delete('climate_overview_payload')
