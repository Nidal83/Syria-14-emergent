import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import { http } from '../lib/api';
import { useI18n } from '../lib/i18n';
import BackButton from '../components/BackButton';

export default function Offices() {
  const { t } = useI18n();
  const [items, setItems] = useState([]);
  useEffect(() => { http.get('/offices').then(r => setItems(r.data.items)); }, []);
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8" data-testid="offices-page">
      <BackButton />
      <h1 className="text-3xl sm:text-4xl font-light mb-8">{t('nav.offices')}</h1>
      {items.length === 0 ? <div className="text-center py-12 text-muted-foreground">{t('common.empty')}</div> :
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map(o => (
            <Link to={`/offices/${o.office_id}`} key={o.office_id} data-testid={`office-card-${o.office_id}`}
              className="bg-card border border-border rounded-2xl p-6 hover:-translate-y-1 hover:shadow-xl transition-all">
              <div className="w-16 h-16 rounded-xl bg-gold/10 mb-4 flex items-center justify-center overflow-hidden">
                {o.logo_url ? <img src={o.logo_url} alt="" className="w-full h-full object-cover" /> : <Building2 className="w-7 h-7 text-gold" />}
              </div>
              <h3 className="font-semibold text-lg mb-1">{o.name}</h3>
              <p className="text-xs text-muted-foreground mb-2">{o.city || o.governorate}</p>
              <p className="text-sm text-muted-foreground line-clamp-2">{o.description}</p>
            </Link>
          ))}
        </div>}
    </div>
  );
}
