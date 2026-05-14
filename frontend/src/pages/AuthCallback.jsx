import React, { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { http } from '../lib/api';
import { useAuth } from '../lib/auth';

export default function AuthCallback() {
  const loc = useLocation();
  const nav = useNavigate();
  const { refresh } = useAuth();
  const processed = useRef(false);

  useEffect(() => {
    if (processed.current) return;
    processed.current = true;
    const params = new URLSearchParams(loc.hash.replace('#', ''));
    const sid = params.get('session_id');
    if (!sid) { nav('/'); return; }
    (async () => {
      try {
        const { data } = await http.post('/auth/session', { session_id: sid });
        if (data.session_token) localStorage.setItem('session_token', data.session_token);
        await refresh();
        const intent = sessionStorage.getItem('post_login_redirect');
        if (intent) {
          sessionStorage.removeItem('post_login_redirect');
          nav(intent, { replace: true });
          return;
        }
        if (data.user?.role === 'admin') nav('/syria14-admin-portal', { replace: true });
        else if (data.user?.role === 'office') nav('/office', { replace: true });
        else nav('/', { replace: true });
      } catch {
        nav('/login', { replace: true });
      }
    })();
  }, []); // eslint-disable-line

  return (
    <div className="min-h-screen flex items-center justify-center" data-testid="auth-callback">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-muted-foreground">Signing you in...</p>
      </div>
    </div>
  );
}
