import React, { useEffect, useState } from 'react';
import { useI18n } from '../lib/i18n';
import { useAuth } from '../lib/auth';
import { http } from '../lib/api';
import PropertyCard from '../components/PropertyCard';
import BackButton from '../components/BackButton';

export default function Favorites() {
  const { t } = useI18n();
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  useEffect(() => { if (user) http.get('/favorites').then(r => setItems(r.data.items)); }, [user]);
  if (!user) return <div className="max-w-md mx-auto py-20 text-center">{t('auth.login_title')}</div>;
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8" data-testid="favorites-page">
      <BackButton />
      <h1 className="text-3xl sm:text-4xl font-light mb-8">{t('nav.favorites')}</h1>
      {items.length === 0 ? <div className="text-center py-12 text-muted-foreground">{t('common.empty')}</div> :
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">{items.map(p => <PropertyCard key={p.property_id} property={p} />)}</div>}
    </div>
  );
}
