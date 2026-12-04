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
        # Must reject unauthenticated requests
        anon_res = self.client.get(reverse('api_stations_geojson'))
        self.assertEqual(anon_res.status_code, 403)

        # Authenticated user receives GeoJSON
        self.client.login(username='test_scientist', password='TestPassword2026!')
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

    def test_public_endpoints_accessible_anonymously(self):
        self.assertEqual(self.client.get('/api/health/').status_code, 200)
        self.assertEqual(self.client.get('/api/public/landing/').status_code, 200)
        self.assertEqual(self.client.get('/api/auth/csrf/').status_code, 200)
        me_res = self.client.get('/api/auth/me/')
        self.assertEqual(me_res.status_code, 200)
        self.assertFalse(me_res.json()['authenticated'])

    def test_protected_apis_reject_anonymous_visitors(self):
        protected_urls = [
            '/api/research-resources/',
            '/api/research/papers/',
            '/api/climate-datasets/',
            '/api/climate-lab/datasets/',
            '/api/climate-outlook/countries/',
            '/api/climate/sea-ice/',
            '/api/observatory/stations/',
            '/api/events/',
            '/api/community/communities/',
            '/api/media/photos/',
            '/api/learning/topics/',
            '/api/auth/dashboard/',
        ]
        for url in protected_urls:
            res = self.client.get(url)
            self.assertEqual(res.status_code, 403, f'Expected 403 for {url}, got {res.status_code}')

    def test_api_register_authenticated_access_and_logout(self):
        reg_res = self.client.post(
            '/api/auth/register/',
            {
                'username': 'polar_student_99',
                'email': 'student99@polarsphere.org',
                'password': 'StrongPolarPass2026!',
                'role': 'student',
                'institution': 'UiT',
                'country': 'Norway',
            },
            content_type='application/json',
        )
        self.assertEqual(reg_res.status_code, 201)
        self.assertEqual(self.client.get('/api/research-resources/').status_code, 200)
        self.assertEqual(self.client.get('/api/climate-datasets/').status_code, 200)
        self.assertEqual(self.client.get('/api/climate-outlook/countries/').status_code, 200)

        # Normal user blocked from admin APIs
        self.assertEqual(self.client.get('/api/admin-panel/overview/').status_code, 403)
        self.assertEqual(self.client.get('/api/admin-panel/users/').status_code, 403)

        # Logout revokes protected access
        self.assertEqual(self.client.post('/api/auth/logout/').status_code, 200)
        self.assertEqual(self.client.get('/api/research-resources/').status_code, 403)

    def test_staff_admin_can_access_admin_panel_api(self):
        User.objects.create_user(
            username='staff_tester',
            email='staff@polarsphere.org',
            password='StaffPassword2026!',
            is_staff=True,
        )
        self.assertTrue(self.client.login(username='staff_tester', password='StaffPassword2026!'))
        ov = self.client.get('/api/admin-panel/overview/')
        self.assertEqual(ov.status_code, 200)
        self.assertIn('logged_in_24h', ov.json()['stats'])
        self.assertIn('active_sessions', ov.json()['stats'])

        an = self.client.get('/api/admin-panel/analytics/?days=30')
        self.assertEqual(an.status_code, 200)
        an_data = an.json()
        self.assertIn('users_summary', an_data)
        self.assertGreaterEqual(an_data['users_summary']['logged_in_24h'], 1)
        self.assertIn('login_activity', an_data)
        self.assertIn('recent_logins', an_data)

    def test_private_lab_media_protected(self):
        res_anon = self.client.get('/media/climate_lab/2026/12/sample.csv')
        self.assertEqual(res_anon.status_code, 401)
        self.client.login(username='test_scientist', password='TestPassword2026!')
        res_non_owner = self.client.get('/media/climate_lab/2026/12/sample.csv')
        self.assertEqual(res_non_owner.status_code, 403)

    def test_bearer_token_persists_session_without_cookies(self):
        login_res = self.client.post(
            '/api/auth/login/',
            {'username': 'test_scientist', 'password': 'TestPassword2026!'},
            content_type='application/json',
        )
        self.assertEqual(login_res.status_code, 200)
        token = login_res.json().get('token')
        self.assertTrue(token)
        self.assertEqual(len(token.split('.')), 3)
        from accounts.authentication import verify_jwt_claims
        claims = verify_jwt_claims(token)
        self.assertIsNotNone(claims)
        self.assertEqual(claims['username'], 'test_scientist')

        # Simulate browser blocking third-party cookies across domains on refresh
        cookieless_client = Client()
        me_res = cookieless_client.get('/api/auth/me/', HTTP_AUTHORIZATION=f'Bearer {token}')
        self.assertEqual(me_res.status_code, 200)
        self.assertTrue(me_res.json()['authenticated'])
        self.assertEqual(me_res.json()['user']['username'], 'test_scientist')
        self.assertEqual(
            cookieless_client.get('/api/research-resources/', HTTP_AUTHORIZATION=f'Bearer {token}').status_code,
            200,
        )
        # Normal user token still blocked from admin endpoints
        self.assertEqual(
            cookieless_client.get('/api/admin-panel/overview/', HTTP_AUTHORIZATION=f'Bearer {token}').status_code,
            403,
        )

        # Invalid/tampered token gracefully fails auth without crashing public endpoints
        bad_me = cookieless_client.get('/api/auth/me/', HTTP_AUTHORIZATION='Bearer invalid.tampered')
        self.assertEqual(bad_me.status_code, 200)
        self.assertFalse(bad_me.json()['authenticated'])
        self.assertEqual(
            cookieless_client.get('/api/research-resources/', HTTP_AUTHORIZATION='Bearer invalid.tampered').status_code,
            403,
        )
