import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Building2, Phone, MessageCircle, MapPin, Mail } from 'lucide-react';
import { http } from '../lib/api';
import { useI18n } from '../lib/i18n';
import BackButton from '../components/BackButton';
import PropertyCard from '../components/PropertyCard';

export default function OfficeProfile() {
  const { id } = useParams();
  const { t } = useI18n();
  const [o, setO] = useState(null);
  const [props, setProps] = useState([]);
  useEffect(() => {
    http.get(`/offices/${id}`).then(r => setO(r.data));
    http.get('/properties', { params: { office_id: id, limit: 24 } }).then(r => setProps(r.data.items));
  }, [id]);
  if (!o) return <div className="max-w-7xl mx-auto px-4 py-12">{t('common.loading')}</div>;
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8" data-testid="office-profile">
      <BackButton />
      <div className="bg-card border border-border rounded-2xl p-8 mb-8">
        <div className="flex flex-col sm:flex-row gap-6 items-start">
          <div className="w-24 h-24 rounded-2xl bg-gold/10 flex items-center justify-center overflow-hidden">
            {o.logo_url ? <img src={o.logo_url} alt="" className="w-full h-full object-cover" /> : <Building2 className="w-10 h-10 text-gold" />}
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-light mb-2">{o.name}</h1>
            <p className="text-sm text-muted-foreground mb-4">{o.description}</p>
            <div className="flex flex-wrap gap-3 text-sm">
              {o.city && <span className="inline-flex items-center gap-1.5 text-muted-foreground"><MapPin className="w-4 h-4" />{o.city}</span>}
              {o.phone && <a href={`tel:${o.phone}`} className="inline-flex items-center gap-1.5 text-gold"><Phone className="w-4 h-4" />{o.phone}</a>}
              {o.whatsapp && <a href={`https://wa.me/${o.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-online"><MessageCircle className="w-4 h-4" />WhatsApp</a>}
              {o.email && <a href={`mailto:${o.email}`} className="inline-flex items-center gap-1.5 text-muted-foreground"><Mail className="w-4 h-4" />{o.email}</a>}
            </div>
          </div>
        </div>
      </div>
      <h2 className="text-2xl font-light mb-6">{t('nav.properties')}</h2>
      {props.length === 0 ? <div className="text-center py-12 text-muted-foreground">{t('property.no_results')}</div> :
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {props.map(p => <PropertyCard key={p.property_id} property={p} />)}
        </div>}
    </div>
  );
}
