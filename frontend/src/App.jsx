import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/layout/Layout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ResearchHub from './pages/ResearchHub';
import ResearchDetail from './pages/ResearchDetail';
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
          <Route element={<Layout />}>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<Dashboard />} />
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
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
