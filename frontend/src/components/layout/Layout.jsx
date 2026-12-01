import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

export default function Layout() {
  const location = useLocation();
  const immersiveMap = location.pathname === '/observatory';
  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-background)]">
      <Navbar />
      <main className={`flex-1 ${immersiveMap ? 'map-page-main' : ''}`}>
        <Outlet />
      </main>
      {!immersiveMap && <Footer />}
    </div>
  );
}
