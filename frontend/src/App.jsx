import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/layout/Layout';
import AdminRoute from './components/auth/AdminRoute';
import AdminLayout from './admin/AdminLayout';
import AdminLogin from './admin/pages/AdminLogin';
import AdminDashboard from './admin/pages/AdminDashboard';
import AdminResearch from './admin/pages/AdminResearch';
import AdminResearchLibrary from './admin/pages/AdminResearchLibrary';
import AdminClimateDatasets from './admin/pages/AdminClimateDatasets';
import AdminCommunities from './admin/pages/AdminCommunities';
import AdminEvents from './admin/pages/AdminEvents';
import AdminUsers from './admin/pages/AdminUsers';
import AdminContent from './admin/pages/AdminContent';
import AdminAnalytics from './admin/pages/AdminAnalytics';
import AdminHealth from './admin/pages/AdminHealth';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ResearchHub from './pages/ResearchHub';
import ResearchDetail from './pages/ResearchDetail';
import ResearchLibrary from './pages/ResearchLibrary';
import ClimateDataLibrary from './pages/ClimateDataLibrary';
import ClimateDataLab from './pages/ClimateDataLab';
import CountryClimateOutlook from './pages/CountryClimateOutlook';
import ClimateDashboard from './pages/ClimateDashboard';
import Observatory from './pages/Observatory';
import Events from './pages/Events';
import EventDetail from './pages/EventDetail';
import Community from './pages/Community';
import MediaCenter from './pages/MediaCenter';
import LearningHub from './pages/LearningHub';
import TopicDetail from './pages/TopicDetail';
import Profile from './pages/Profile';
import './index.css';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Separate Public Website */}
          <Route element={<Layout />}>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/research-library" element={<ResearchLibrary />} />
            <Route path="/climate-data-library" element={<ClimateDataLibrary />} />
            <Route path="/climate-data-lab" element={<ClimateDataLab />} />
            <Route path="/country-climate-outlook" element={<CountryClimateOutlook />} />
            <Route path="/research" element={<ResearchHub />} />
            <Route path="/research/:id" element={<ResearchDetail />} />
            <Route path="/climate" element={<ClimateDashboard />} />
            <Route path="/observatory" element={<Observatory />} />
            <Route path="/events" element={<Events />} />
            <Route path="/events/:id" element={<EventDetail />} />
            <Route path="/community" element={<Community />} />
            <Route path="/media" element={<MediaCenter />} />
            <Route path="/learning" element={<LearningHub />} />
            <Route path="/learning/:id" element={<TopicDetail />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>

          {/* Separate Admin Control Center */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="research-library" element={<AdminResearchLibrary />} />
            <Route path="climate-datasets" element={<AdminClimateDatasets />} />
            <Route path="research" element={<AdminResearch />} />
            <Route path="communities" element={<AdminCommunities />} />
            <Route path="events" element={<AdminEvents />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="content" element={<AdminContent />} />
            <Route path="analytics" element={<AdminAnalytics />} />
            <Route path="health" element={<AdminHealth />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
