import React from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';
import { useI18n } from '../lib/i18n';

export default function Footer() {
  const { t } = useI18n();
  return (
    <footer className="border-t border-border bg-background mt-24" data-testid="footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2">
          <Logo size={48} />
          <p className="mt-4 text-sm text-muted-foreground max-w-md">
            {t('hero.subtitle')}
          </p>
        </div>
        <div>
          <h4 className="text-xs uppercase tracking-[0.2em] font-bold mb-3 text-foreground">SYRIA14</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/properties" className="hover:text-gold">{t('nav.properties')}</Link></li>
            <li><Link to="/offices" className="hover:text-gold">{t('nav.offices')}</Link></li>
            <li><Link to="/register" className="hover:text-gold">{t('nav.register_office')}</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-xs uppercase tracking-[0.2em] font-bold mb-3 text-foreground">© 2026</h4>
          <p className="text-sm text-muted-foreground">Unlock Your Perfect Stay</p>
        </div>
      </div>
    </footer>
  );
}
