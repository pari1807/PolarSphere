from django.contrib import admin
from django.urls import path, re_path
from django.conf import settings
from django.conf.urls.static import static
from django.views.static import serve

# Template views (kept for Django admin / fallback)
from core import views as core_views
from accounts import views as account_views
from research import views as research_views
from climate import views as climate_views
from observatory import views as observatory_views
from events import views as event_views
from community import views as community_views
from media_center import views as media_views
from learning import views as learning_views

# REST API views
from core import admin_api_views as core_admin_api
from accounts import api_views as accounts_api
from research import api_views as research_api
from climate import api_views as climate_api
from climate import lab_outlook_api as lab_api
from observatory import api_views as observatory_api
from events import api_views as events_api
from community import api_views as community_api
from media_center import api_views as media_api
from learning import api_views as learning_api
from accounts import admin_api

urlpatterns = [
    # ── React Admin SPA Routes (must precede Django Admin) ──
    re_path(r'^admin/(dashboard|research|research-library|climate-datasets|communities|events|users|content|analytics|health|login)(/.*)?$', core_views.react_app_view, name='react_admin_spa'),

    # ── Django Native Admin ──────────────────────────────
    path('admin/', admin.site.urls),

    # ── React Static Assets ──────────────────────────────
    re_path(r'^assets/(?P<path>.*)$', serve, {'document_root': settings.FRONTEND_DIST_DIR / 'assets'}),

    # ── REST API ─────────────────────────────────────────
    path('api/health/', core_views.api_health_ping, name='api_health_ping'),
    path('api/public/landing/', core_views.api_public_landing, name='api_public_landing'),
    # Auth
    path('api/admin/<str:section>/', admin_api.admin_api, name='admin_api'),
    path('api/admin/<str:section>/<int:item_id>/', admin_api.admin_api, name='admin_api_item'),
    path('api/auth/csrf/', accounts_api.api_csrf, name='api_csrf'),
    path('api/auth/register/', accounts_api.api_register, name='api_register'),
    path('api/auth/login/', accounts_api.api_login, name='api_login'),
    path('api/auth/logout/', accounts_api.api_logout, name='api_logout'),
    path('api/auth/me/', accounts_api.api_me, name='api_me'),
    path('api/auth/profile/', accounts_api.api_update_profile, name='api_update_profile'),
    path('api/auth/dashboard/', accounts_api.api_user_dashboard, name='api_user_dashboard'),

    # Research
    path('api/research/categories/', research_api.api_categories, name='api_categories'),
    path('api/research/papers/', research_api.api_papers, name='api_papers'),
    path('api/research/papers/<int:paper_id>/', research_api.api_paper_detail, name='api_paper_detail'),
    path('api/research/papers/<int:paper_id>/bookmark/', research_api.api_toggle_bookmark, name='api_toggle_bookmark'),
    path('api/research-resources/', research_api.api_research_resources, name='api_research_resources'),
    path('api/research-resources/categories/', research_api.api_research_resource_categories, name='api_research_resource_categories'),
    path('api/research-resources/<int:resource_id>/', research_api.api_research_resource_detail, name='api_research_resource_detail'),

    # Climate & Scientific Libraries / Labs / Country Outlook
    path('api/climate/overview/', climate_api.api_climate_overview, name='api_climate_overview'),
    path('api/climate/refresh/', climate_api.api_climate_refresh, name='api_climate_refresh'),
    path('api/climate/sea-ice/', climate_api.api_sea_ice, name='api_sea_ice'),
    path('api/climate/temperature/', climate_api.api_temperature, name='api_temperature'),
    path('api/climate/sources/', climate_api.api_data_sources, name='api_data_sources'),

    path('api/climate-datasets/', lab_api.api_climate_datasets, name='api_climate_datasets'),
    path('api/climate-datasets/<int:dataset_id>/', lab_api.api_climate_dataset_detail, name='api_climate_dataset_detail'),

    path('api/climate-lab/upload/', lab_api.api_lab_upload, name='api_lab_upload'),
    path('api/climate-lab/load-sample/', lab_api.api_lab_load_sample, name='api_lab_load_sample'),
    path('api/climate-lab/datasets/', lab_api.api_lab_datasets, name='api_lab_datasets'),
    path('api/climate-lab/datasets/<int:upload_id>/', lab_api.api_lab_dataset_detail, name='api_lab_dataset_detail'),
    path('api/climate-lab/datasets/<int:upload_id>/analyze/', lab_api.api_lab_analyze, name='api_lab_analyze'),
    path('api/climate-lab/analyses/', lab_api.api_lab_analyses, name='api_lab_analyses'),

    path('api/climate-outlook/countries/', lab_api.api_outlook_countries, name='api_outlook_countries'),
    path('api/climate-outlook/<str:country_code>/historical/', lab_api.api_outlook_historical, name='api_outlook_historical'),
    path('api/climate-outlook/<str:country_code>/seasonal/', lab_api.api_outlook_seasonal, name='api_outlook_seasonal'),
    path('api/climate-outlook/<str:country_code>/projections/', lab_api.api_outlook_projections, name='api_outlook_projections'),
    path('api/climate-outlook/<str:country_code>/polar-connections/', lab_api.api_outlook_polar_connections, name='api_outlook_polar_connections'),
    path('api/climate-outlook/<str:country_code>/report/', lab_api.api_outlook_report, name='api_outlook_report'),

    # Observatory
    path('api/observatory/stations/geojson/', observatory_api.api_stations_geojson, name='api_stations_geojson'),
    path('api/observatory/stations/', observatory_api.api_stations_list, name='api_stations_list'),
    path('api/observatory/routes/', observatory_api.api_routes, name='api_routes'),
    path('api/observatory/zones/', observatory_api.api_zones, name='api_zones'),

    # Events
    path('api/events/', events_api.api_events, name='api_events'),
    path('api/events/<int:event_id>/', events_api.api_event_detail, name='api_event_detail'),
    path('api/events/<int:event_id>/register/', events_api.api_register_event, name='api_register_event'),

    # Community
    path('api/community/communities/', community_api.api_communities, name='api_communities'),
    path('api/community/communities/<int:community_id>/join/', community_api.api_join_community, name='api_join_community'),
    path('api/community/threads/', community_api.api_threads, name='api_threads'),
    path('api/community/threads/<int:thread_id>/', community_api.api_thread_detail, name='api_thread_detail'),
    path('api/community/threads/create/', community_api.api_create_thread, name='api_create_thread'),
    path('api/community/threads/<int:thread_id>/comment/', community_api.api_create_comment, name='api_create_comment'),
    path('api/community/questions/', community_api.api_questions, name='api_questions'),
    path('api/community/questions/ask/', community_api.api_ask_question, name='api_ask_question'),
    path('api/community/polls/', community_api.api_polls, name='api_polls'),
    path('api/community/polls/<int:poll_id>/vote/', community_api.api_vote_poll, name='api_vote_poll'),

    # Public News & Announcements
    path('api/news/', core_views.api_public_news, name='api_public_news'),

    # ── Admin Control Center REST API (Strictly Protected) ──
    path('api/admin-panel/overview/', core_admin_api.admin_overview, name='admin_api_overview'),
    path('api/admin-panel/papers/', core_admin_api.admin_papers_list_create, name='admin_api_papers'),
    path('api/admin-panel/papers/<int:paper_id>/', core_admin_api.admin_paper_detail, name='admin_api_paper_detail'),
    path('api/admin-panel/communities/', core_admin_api.admin_communities_list_create, name='admin_api_communities'),
    path('api/admin-panel/communities/<int:community_id>/', core_admin_api.admin_community_detail, name='admin_api_community_detail'),
    path('api/admin-panel/communities/<int:community_id>/members/', core_admin_api.admin_community_members, name='admin_api_community_members'),
    path('api/admin-panel/memberships/<int:membership_id>/', core_admin_api.admin_membership_update, name='admin_api_membership_update'),
    path('api/admin-panel/moderation/', core_admin_api.admin_moderation_queue, name='admin_api_moderation'),
    path('api/admin-panel/reports/<int:report_id>/', core_admin_api.admin_report_update, name='admin_api_report_update'),
    path('api/admin-panel/questions/<int:question_id>/', core_admin_api.admin_question_update, name='admin_api_question_update'),
    path('api/admin-panel/events/', core_admin_api.admin_events_list_create, name='admin_api_events'),
    path('api/admin-panel/events/<int:event_id>/', core_admin_api.admin_event_detail, name='admin_api_event_detail'),
    path('api/admin-panel/events/<int:event_id>/registrations/', core_admin_api.admin_event_registrations, name='admin_api_event_registrations'),
    path('api/admin-panel/users/', core_admin_api.admin_users_list, name='admin_api_users'),
    path('api/admin-panel/users/<int:user_id>/', core_admin_api.admin_user_update, name='admin_api_user_update'),
    path('api/admin-panel/content/<str:content_type>/', core_admin_api.admin_content_manage, name='admin_api_content'),
    path('api/admin-panel/content/<str:content_type>/<int:item_id>/', core_admin_api.admin_content_item, name='admin_api_content_item'),
    path('api/admin-panel/analytics/', core_admin_api.admin_analytics, name='admin_api_analytics'),
    path('api/admin-panel/health/', core_admin_api.admin_system_health, name='admin_api_health'),
    path('api/admin-panel/research-resources/', core_admin_api.admin_research_resources, name='admin_api_research_resources'),
    path('api/admin-panel/research-resources/<int:resource_id>/', core_admin_api.admin_research_resource_detail, name='admin_api_research_resource_detail'),
    path('api/admin-panel/research-resources/<int:resource_id>/verify/', core_admin_api.admin_research_resource_verify, name='admin_api_research_resource_verify'),
    path('api/admin-panel/climate-datasets/', core_admin_api.admin_climate_datasets, name='admin_api_climate_datasets'),
    path('api/admin-panel/climate-datasets/<int:dataset_id>/', core_admin_api.admin_climate_dataset_detail, name='admin_api_climate_dataset_detail'),

    # Media Center
    path('api/media/photos/', media_api.api_photos, name='api_photos'),
    path('api/media/videos/', media_api.api_videos, name='api_videos'),
    path('api/media/stories/', media_api.api_stories, name='api_stories'),
    path('api/media/stories/<int:story_id>/', media_api.api_story_detail, name='api_story_detail'),

    # Learning
    path('api/learning/topics/', learning_api.api_topics, name='api_topics'),
    path('api/learning/topics/<int:topic_id>/', learning_api.api_topic_detail, name='api_topic_detail'),
    path('api/learning/topics/<int:topic_id>/quiz/', learning_api.api_quiz_questions, name='api_quiz'),
    path('api/learning/topics/<int:topic_id>/quiz/submit/', learning_api.api_submit_quiz, name='api_submit_quiz'),

    # ── Legacy Template Views ────────────────────────────
    path('legacy/', core_views.landing_view, name='landing'),
    path('legacy/explore/', core_views.explore_view, name='explore'),
    path('legacy/about/', core_views.about_view, name='about'),
    path('legacy/accounts/login/', account_views.login_view, name='login'),
    path('legacy/accounts/register/', account_views.register_view, name='register'),
    path('legacy/accounts/logout/', account_views.logout_view, name='logout'),
    path('legacy/dashboard/', account_views.dashboard_view, name='user_dashboard'),
    path('legacy/profile/', account_views.profile_view, name='profile'),
    path('legacy/research/', research_views.research_hub_view, name='research_hub'),
    path('legacy/research/<int:paper_id>/', research_views.paper_detail_view, name='paper_detail'),
    path('legacy/research/<int:paper_id>/bookmark/', research_views.toggle_bookmark_view, name='toggle_bookmark'),
    path('legacy/research/<int:paper_id>/download/', research_views.download_paper_pdf, name='download_paper_pdf'),
    path('legacy/climate/', climate_views.climate_dashboard_view, name='climate_dashboard'),
    path('legacy/observatory/', observatory_views.observatory_map_view, name='observatory_map'),
    path('legacy/events/', event_views.events_list_view, name='events_list'),
    path('legacy/community/', community_views.community_hub_view, name='community_hub'),
    path('legacy/media-center/', media_views.media_center_view, name='media_center'),
    path('legacy/learning/', learning_views.learning_hub_view, name='learning_hub'),

    # ── Protected Private Media (Climate Data Lab uploads) ──
    re_path(r'^media/climate_lab/(?P<path>.*)$', core_views.serve_protected_lab_media, name='protected_lab_media'),

    # ── Primary Modern React SPA Routes ──────────────────
    # All primary user-facing URLs serve the React.js application
    path('', core_views.react_app_view, name='react_root'),
    re_path(r'^(?!api/|admin/(?!dashboard(?:/|$))|legacy/|media/|assets/|static/).*$', core_views.react_app_view, name='react_spa'),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
