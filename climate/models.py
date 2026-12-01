from django.db import models

class SeaIceReading(models.Model):
    HEMISPHERES = [
        ('north', 'Arctic (Northern Hemisphere)'),
        ('south', 'Antarctic (Southern Hemisphere)'),
    ]
    hemisphere = models.CharField(max_length=10, choices=HEMISPHERES)
    date = models.DateField()
    extent_million_sq_km = models.FloatField(help_text="Sea ice extent in million square kilometers")
    area_million_sq_km = models.FloatField(blank=True, null=True)
    anomaly_percent = models.FloatField(default=0.0)
    source = models.CharField(max_length=120, default='NSIDC / NASA EarthData')

    class Meta:
        unique_together = ('hemisphere', 'date')
        ordering = ['-date']

    def __str__(self):
        return f"{self.get_hemisphere_display()} - {self.date}: {self.extent_million_sq_km}M km²"

class TemperatureReading(models.Model):
    REGION_CHOICES = [
        ('arctic', 'Arctic Circle (66.5°N+)'),
        ('antarctic', 'Antarctic Continent (60°S+)'),
        ('global', 'Global Average Anomaly'),
    ]
    region = models.CharField(max_length=20, choices=REGION_CHOICES)
    year = models.IntegerField()
    month = models.IntegerField(default=0, help_text="0 for annual average, 1-12 for monthly")
    anomaly_celsius = models.FloatField(help_text="Temperature deviation relative to baseline (1981-2010)")
    source = models.CharField(max_length=120, default='NOAA Climate.gov / ERA5')

    class Meta:
        ordering = ['-year', '-month']

    def __str__(self):
        return f"{self.region.title()} ({self.year}) {self.anomaly_celsius:+.2f}°C"

class DataSourceLog(models.Model):
    dataset_name = models.CharField(max_length=150)
    provider = models.CharField(max_length=150)
    last_updated = models.DateTimeField(auto_now=True)
    status = models.CharField(max_length=50, default='Operational')
    record_count = models.PositiveIntegerField(default=0)

    def __str__(self):
        return f"{self.dataset_name} ({self.provider}) - {self.last_updated.strftime('%Y-%m-%d %H:%M')}"
