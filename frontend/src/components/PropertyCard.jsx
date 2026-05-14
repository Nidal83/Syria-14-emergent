import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, BedDouble, Bath, Maximize2, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { http } from '../lib/api';
import { useAuth } from '../lib/auth';
import { PROPERTY_TYPES, GOVERNORATES } from '../lib/constants';

const FALLBACK = 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?crop=entropy&cs=srgb&fm=jpg&q=85';

export default function PropertyCard({ property, onFavoriteChange }) {
  const { t, lang, localize } = useI18n();
  const { user } = useAuth();
  const [idx, setIdx] = useState(0);
  const [fav, setFav] = useState(false);
  const imgs = (property.images && property.images.length) ? property.images : [FALLBACK];
  const typeLabel = localize(PROPERTY_TYPES.find(x => x.id === property.property_type));
  const govLabel = localize(GOVERNORATES.find(x => x.id === property.governorate));

  const toggleFav = async (e) => {
    e.preventDefault(); e.stopPropagation();
    if (!user) { window.location.href = '/login'; return; }
    if (fav) { await http.delete(`/favorites/${property.property_id}`); setFav(false); }
    else { await http.post(`/favorites/${property.property_id}`); setFav(true); }
    onFavoriteChange?.();
  };

  return (
    <Link to={`/properties/${property.property_id}`} data-testid={`property-card-${property.property_id}`}
      className="group block bg-card rounded-2xl border border-border overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
        <img src={imgs[idx]} alt={property.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        {imgs.length > 1 && (
          <>
            <button onClick={(e) => { e.preventDefault(); setIdx((idx - 1 + imgs.length) % imgs.length); }}
              className="absolute start-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
              data-testid={`card-prev-${property.property_id}`}>
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={(e) => { e.preventDefault(); setIdx((idx + 1) % imgs.length); }}
              className="absolute end-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
              data-testid={`card-next-${property.property_id}`}>
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}
        <div className="absolute top-3 start-3 flex gap-2">
          {property.featured && <span className="px-2.5 py-1 text-[10px] uppercase tracking-wider font-bold bg-gold text-white rounded-md">{t('property.featured')}</span>}
          <span className="px-2.5 py-1 text-[10px] uppercase tracking-wider font-semibold bg-black/60 text-white backdrop-blur rounded-md">
            {property.purpose === 'sale' ? t('property.sale') : t('property.rent')}
          </span>
          {property.status === 'sold' && <span className="px-2.5 py-1 text-[10px] uppercase tracking-wider font-bold bg-destructive text-white rounded-md">{t('property.sold')}</span>}
          {property.status === 'rented' && <span className="px-2.5 py-1 text-[10px] uppercase tracking-wider font-bold bg-destructive text-white rounded-md">{t('property.rented')}</span>}
        </div>
        <button onClick={toggleFav} className="absolute top-3 end-3 w-9 h-9 rounded-full bg-white/90 dark:bg-black/60 backdrop-blur flex items-center justify-center hover:scale-110 transition-transform" data-testid={`fav-btn-${property.property_id}`}>
          <Heart className={`w-4 h-4 ${fav ? 'fill-red-500 text-red-500' : 'text-foreground'}`} />
        </button>
        {property.views > 0 && (
          <div className="absolute bottom-3 end-3 flex items-center gap-1 px-2 py-1 rounded-md bg-black/50 text-white text-[10px]">
            <Eye className="w-3 h-3" /> {property.views}
          </div>
        )}
      </div>
      <div className="p-4 space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <div className="font-semibold text-lg gold-text-gradient">
            {property.price.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US')} <span className="text-xs">{property.currency}</span>
            {property.purpose === 'rent' && <span className="text-xs text-muted-foreground"> /{lang === 'ar' ? 'شهر' : 'mo'}</span>}
          </div>
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{typeLabel}</span>
        </div>
        <h3 className="font-medium text-base line-clamp-1 text-foreground">{property.title}</h3>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="w-3.5 h-3.5" /> {govLabel}{property.city ? ` · ${property.city}` : ''}
        </div>
        <div className="flex items-center gap-4 pt-2 border-t border-border text-xs text-muted-foreground">
          {property.bedrooms > 0 && <span className="flex items-center gap-1"><BedDouble className="w-3.5 h-3.5" />{property.bedrooms}</span>}
          {property.bathrooms > 0 && <span className="flex items-center gap-1"><Bath className="w-3.5 h-3.5" />{property.bathrooms}</span>}
          {property.size > 0 && <span className="flex items-center gap-1"><Maximize2 className="w-3.5 h-3.5" />{property.size} {t('property.size')}</span>}
        </div>
      </div>
    </Link>
  );
}
