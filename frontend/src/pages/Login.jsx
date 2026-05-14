import React from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../lib/i18n';
import Logo from '../components/Logo';
import { Button } from '../components/ui/button';
import { LOGOS } from '../lib/constants';

export default function Login() {
  const { t } = useI18n();
  const handleLogin = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin + '/auth/callback';
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2" data-testid="login-page">
      <div className="hidden lg:block relative bg-[hsl(var(--charcoal))] overflow-hidden">
        <div className="absolute inset-0 opacity-30 hero-grid" />
        <div className="relative z-10 h-full flex flex-col justify-between p-12 text-white">
          <Logo size={42} />
          <div>
            <p className="text-[11px] uppercase tracking-[0.4em] text-gold mb-4">SYRIA · 14</p>
            <h2 className="text-4xl font-light mb-3">{t('hero.title')}</h2>
            <p className="text-white/70 max-w-md">{t('hero.subtitle')}</p>
          </div>
          <div className="text-xs text-white/40">© 2026 SYRIA14</div>
        </div>
      </div>
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8"><Logo size={48} /></div>
          <h1 className="text-3xl font-light mb-2">{t('auth.login_title')}</h1>
          <p className="text-sm text-muted-foreground mb-8">{t('auth.login_sub')}</p>
          <Button onClick={handleLogin} className="w-full h-12 bg-gold hover:bg-[hsl(var(--gold-hover))] text-white gap-3" data-testid="google-signin-btn">
            <svg width="18" height="18" viewBox="0 0 24 24"><path fill="currentColor" d="M21.35 11.1H12v3.8h5.4c-.5 2.3-2.4 3.4-5.4 3.4-3.2 0-5.8-2.6-5.8-5.8s2.6-5.8 5.8-5.8c1.4 0 2.7.5 3.7 1.4l2.9-2.9C16.7 3.6 14.5 2.7 12 2.7 6.9 2.7 2.7 6.9 2.7 12s4.2 9.3 9.3 9.3c4.8 0 9-3.4 9-9.3 0-.6 0-1.2-.1-1.9z" /></svg>
            {t('auth.google_signin')}
          </Button>
          <div className="my-6 flex items-center gap-3"><div className="flex-1 h-px bg-border" /><span className="text-xs text-muted-foreground uppercase tracking-wider">{t('auth.or')}</span><div className="flex-1 h-px bg-border" /></div>
          <Link to="/register" className="block text-center text-sm text-gold hover:underline" data-testid="register-office-link">{t('auth.new_office')}</Link>
        </div>
      </div>
    </div>
  );
}
