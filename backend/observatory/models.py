from django.db import models

class Station(models.Model):
    STATION_TYPES = [
        ('research', 'Permanent Scientific Station'),
        ('weather', 'Automated Weather Station (AWS)'),
        ('marine', 'Marine / Ice Monitoring Buoy'),
        ('camp', 'Seasonal Expedition Field Camp'),
    ]
    HEMISPHERES = [
        ('arctic', 'Arctic'),
        ('antarctic', 'Antarctic'),
    ]

    name = models.CharField(max_length=180)
    station_type = models.CharField(max_length=20, choices=STATION_TYPES, default='research')
    hemisphere = models.CharField(max_length=15, choices=HEMISPHERES)
    operator_country = models.CharField(max_length=100)
    established_year = models.IntegerField(blank=True, null=True)
    latitude = models.FloatField()
    longitude = models.FloatField()
    elevation_m = models.FloatField(blank=True, null=True)
    description = models.TextField()
    scientific_focus = models.CharField(max_length=250, help_text="e.g. Atmospheric chemistry, glaciology")
    photo = models.ImageField(upload_to='stations/', blank=True, null=True)
    current_temp_c = models.FloatField(blank=True, null=True)
    wind_speed_kmh = models.FloatField(blank=True, null=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.name} ({self.operator_country})"

class Route(models.Model):
    name = models.CharField(max_length=200)
    expedition_leader = models.CharField(max_length=150)
    year = models.IntegerField(default=2024)
    hemisphere = models.CharField(max_length=15, choices=[('arctic', 'Arctic'), ('antarctic', 'Antarctic')])
    description = models.TextField()
    color_hex = models.CharField(max_length=10, default='#168C91')
    waypoints_geojson = models.JSONField(help_text="List of [lat, lon] coordinates")

    def __str__(self):
        return f"{self.name} ({self.year})"

class Zone(models.Model):
    ZONE_TYPES = [
        ('wildlife', 'Protected Wildlife Reserve'),
        ('ice_shelf', 'Critical Ice Shelf Zone'),
        ('marine_park', 'Marine Protected Area (MPA)'),
    ]
    name = models.CharField(max_length=180)
    zone_type = models.CharField(max_length=20, choices=ZONE_TYPES)
    description = models.TextField()
    polygon_geojson = models.JSONField(help_text="Polygon coordinates GeoJSON")
    color_hex = models.CharField(max_length=10, default='#B9E6F2')

    def __str__(self):
        return f"{self.name} ({self.get_zone_type_display()})"
