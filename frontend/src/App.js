import React from 'react';
import "@/App.css";
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import { I18nProvider, useI18n } from './lib/i18n';
import { AuthProvider } from './lib/auth';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Properties from './pages/Properties';
import PropertyDetail from './pages/PropertyDetail';
import Offices from './pages/Offices';
import OfficeProfile from './pages/OfficeProfile';
import Login from './pages/Login';
import AuthCallback from './pages/AuthCallback';
import RegisterOffice from './pages/RegisterOffice';
import Register from './pages/Register';
import Favorites from './pages/Favorites';
import OfficeDashboard from './pages/OfficeDashboard';
import PropertyForm from './pages/PropertyForm';
import AdminDashboard from './pages/AdminDashboard';

function AppShell() {
  const loc = useLocation();
  const { dir } = useI18n();
  // Auth callback uses URL fragment (#session_id=...). Render it before any route.
  if (loc.hash?.includes('session_id=')) return <AuthCallback />;
  const noChrome = loc.pathname === '/login' || loc.pathname === '/auth/callback';
  return (
    <div dir={dir} className="min-h-screen flex flex-col bg-background text-foreground">
      {!noChrome && <Navbar />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/properties" element={<Properties />} />
          <Route path="/properties/:id" element={<PropertyDetail />} />
          <Route path="/offices" element={<Offices />} />
          <Route path="/offices/:id" element={<OfficeProfile />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/office/register" element={<RegisterOffice />} />
          <Route path="/office" element={<OfficeDashboard />} />
          <Route path="/office/properties/:id" element={<PropertyForm />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/syria14-admin-portal" element={<AdminDashboard />} />
        </Routes>
      </main>
      {!noChrome && <Footer />}
      <Toaster position="top-center" richColors />
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </AuthProvider>
    </I18nProvider>
  );
}
