from django.test import TestCase, Client
from django.urls import reverse
from accounts.models import User
from research.models import Category, Paper
from events.models import Event
from climate.models import SeaIceReading
from observatory.models import Station

class PolarSpherePortalTests(TestCase):
    def setUp(self):
        self.client = Client()
        self.user = User.objects.create_user(
            username='test_scientist',
            email='test@polarsphere.org',
            password='TestPassword2026!',
            role='researcher'
        )
        self.category = Category.objects.create(name='Glaciology', slug='glaciology')
        self.paper = Paper.objects.create(
            title='Test Glaciology Paper',
            slug='test-glaciology-paper',
            category=self.category,
            authors='Dr. Test',
            year=2026,
            abstract='Academic abstract testing...',
            plain_summary='Simple summary testing...',
            reading_level='intermediate',
            keywords='Test, Glaciology'
        )

    def test_landing_page_loads(self):
        response = self.client.get(reverse('landing'))
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'Discover the Future of Polar Science')
        self.assertContains(response, 'POLAR')

    def test_research_hub_loads(self):
        response = self.client.get(reverse('research_hub'))
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'Test Glaciology Paper')

    def test_paper_detail_loads(self):
        response = self.client.get(reverse('paper_detail', args=[self.paper.id]))
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'Plain-Language Summary')
        self.assertContains(response, 'Test Glaciology Paper')

    def test_climate_dashboard_loads(self):
        response = self.client.get(reverse('climate_dashboard'))
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'Polar Climate Intelligence Platform')

    def test_observatory_map_loads(self):
        response = self.client.get(reverse('observatory_map'))
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'Global Polar Stations')

    def test_stations_geojson_api(self):
        Station.objects.create(
            name='Test Station',
            station_type='research',
            hemisphere='arctic',
            operator_country='Norway',
            latitude=78.0,
            longitude=15.0,
            scientific_focus='Atmosphere',
            description='Test station desc'
        )
        response = self.client.get(reverse('api_stations_geojson'))
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data['type'], 'FeatureCollection')
        self.assertGreater(len(data['features']), 0)

    def test_user_authentication_flow(self):
        # Test login
        login_success = self.client.login(username='test_scientist', password='TestPassword2026!')
        self.assertTrue(login_success)

        # Test dashboard access
        dashboard_response = self.client.get(reverse('user_dashboard'))
        self.assertEqual(dashboard_response.status_code, 200)
        self.assertContains(dashboard_response, 'test_scientist')

        # Test bookmarking paper
        bookmark_response = self.client.get(reverse('toggle_bookmark', args=[self.paper.id]))
        self.assertEqual(bookmark_response.status_code, 302)

        # Verify bookmark in dashboard
        dashboard_again = self.client.get(reverse('user_dashboard'))
        self.assertContains(dashboard_again, 'Test Glaciology Paper')
