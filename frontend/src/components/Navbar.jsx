import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Globe, Sun, Moon, User, LogOut, Heart, LayoutDashboard, Menu, X, UserPlus } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { useAuth } from '../lib/auth';
import Logo from './Logo';
import { Button } from './ui/button';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel } from './ui/dropdown-menu';
import NotificationsBell from './NotificationsBell';

export default function Navbar() {
  const { t, lang, setLang } = useI18n();
  const { user, office, logout } = useAuth();
  const nav = useNavigate();
  const [dark, setDark] = React.useState(() => document.documentElement.classList.contains('dark'));
  const [open, setOpen] = React.useState(false);

  const toggleTheme = () => {
    const isDark = !dark;
    setDark(isDark);
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('syria14_theme', isDark ? 'dark' : 'light');
  };

  React.useEffect(() => {
    const saved = localStorage.getItem('syria14_theme') || 'light';
    document.documentElement.classList.toggle('dark', saved === 'dark');
    setDark(saved === 'dark');
  }, []);

  const handleLogin = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin + '/auth/callback';
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  const links = [
    { to: '/', label: t('nav.home') },
    { to: '/properties', label: t('nav.properties') },
    { to: '/offices', label: t('nav.offices') },
  ];

  return (
    <header className="sticky top-0 z-50 glass border-b border-border" data-testid="navbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link to="/" data-testid="navbar-logo-link"><Logo /></Link>
          <nav className="hidden md:flex items-center gap-1">
            {links.map(l => (
              <NavLink key={l.to} to={l.to} end={l.to === '/'} data-testid={`nav-${l.to.replace('/', '') || 'home'}`}
                className={({ isActive }) => `px-3 py-2 text-sm rounded-md transition-colors ${isActive ? 'text-foreground bg-secondary' : 'text-muted-foreground hover:text-foreground'}`}>
                {l.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <Button variant="ghost" size="sm" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} data-testid="lang-switcher" className="gap-1.5">
            <Globe className="w-4 h-4" />
            <span className="text-xs font-semibold tracking-wider">{lang === 'ar' ? 'EN' : 'AR'}</span>
          </Button>
          <Button variant="ghost" size="icon" onClick={toggleTheme} data-testid="theme-toggle" aria-label="Theme">
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>

          {user ? (
            <>
              <NotificationsBell />
              <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" data-testid="user-menu" className="gap-2">
                  {user.picture ? <img src={user.picture} alt="" className="w-7 h-7 rounded-full" /> : <User className="w-4 h-4" />}
                  <span className="hidden sm:inline text-sm max-w-[100px] truncate">{user.name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="text-xs text-muted-foreground">{user.email}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => nav('/favorites')} data-testid="menu-favorites"><Heart className="w-4 h-4 me-2" />{t('nav.favorites')}</DropdownMenuItem>
                {user.role === 'office' && (
                  <DropdownMenuItem onClick={() => nav('/office')} data-testid="menu-dashboard"><LayoutDashboard className="w-4 h-4 me-2" />{t('nav.dashboard')}</DropdownMenuItem>
                )}
                {user.role === 'user' && (
                  <DropdownMenuItem onClick={() => nav('/register')} data-testid="menu-register-office">{t('nav.register_office')}</DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => { logout(); nav('/'); }} data-testid="menu-logout"><LogOut className="w-4 h-4 me-2" />{t('nav.logout')}</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            </>
          ) : (
            <>
              <Button onClick={() => nav('/register')} size="sm" variant="outline" className="hidden sm:inline-flex gap-1.5 border-gold/40 text-foreground hover:bg-gold/10" data-testid="register-button">
                <UserPlus className="w-4 h-4" /> {lang === 'ar' ? 'تسجيل' : 'Register'}
              </Button>
              <Button onClick={handleLogin} size="sm" className="bg-gold hover:bg-[hsl(var(--gold-hover))] text-white" data-testid="login-button">
                {t('nav.login')}
              </Button>
            </>
          )}

          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setOpen(!open)} data-testid="mobile-menu-toggle">
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>
      </div>
      {open && (
        <div className="md:hidden border-t border-border bg-background">
          <div className="px-4 py-3 flex flex-col gap-1">
            {links.map(l => (
              <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="px-3 py-2 text-sm rounded-md hover:bg-secondary" data-testid={`mnav-${l.to.replace('/', '') || 'home'}`}>{l.label}</Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
