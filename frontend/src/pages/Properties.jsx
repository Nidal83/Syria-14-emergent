import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useI18n } from '../lib/i18n';
import { http } from '../lib/api';
import { GOVERNORATES, PROPERTY_TYPES, PURPOSES } from '../lib/constants';
import PropertyCard from '../components/PropertyCard';
import BackButton from '../components/BackButton';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';

export default function Properties() {
  const { t, localize, lang } = useI18n();
  const [sp, setSp] = useSearchParams();
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    q: sp.get('q') || '',
    purpose: sp.get('purpose') || '',
    property_type: sp.get('property_type') || '',
    governorate: sp.get('governorate') || '',
    min_price: sp.get('min_price') || '',
    max_price: sp.get('max_price') || '',
    min_size: sp.get('min_size') || '',
    max_size: sp.get('max_size') || '',
    bedrooms: sp.get('bedrooms') || '',
    bathrooms: sp.get('bathrooms') || '',
    floor: sp.get('floor') || '',
    furnished: sp.get('furnished') || '',
    sort: sp.get('sort') || 'newest',
  });

  const fetchData = async () => {
    setLoading(true);
    const params = Object.fromEntries(Object.entries(filters).filter(([_, v]) => v !== '' && v !== null));
    const { data } = await http.get('/properties', { params });
    setItems(data.items); setTotal(data.total);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, [sp]); // eslint-disable-line

  const apply = () => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
    setSp(params);
  };

  const clear = () => {
    setFilters({ q: '', purpose: '', property_type: '', governorate: '', min_price: '', max_price: '', min_size: '', max_size: '', bedrooms: '', bathrooms: '', floor: '', furnished: '', sort: 'newest' });
    setSp(new URLSearchParams());
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8" data-testid="properties-page">
      <BackButton />
      <h1 className="text-3xl sm:text-4xl font-light mb-6">{t('nav.properties')}</h1>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <aside className="lg:col-span-1 space-y-4 bg-card border border-border rounded-xl p-5 h-fit lg:sticky lg:top-20" data-testid="filters-panel">
          <Input value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} placeholder={t('common.search')} data-testid="filter-q" />
          <Select value={filters.purpose} onValueChange={(v) => setFilters({ ...filters, purpose: v === 'all' ? '' : v })}>
            <SelectTrigger data-testid="filter-purpose"><SelectValue placeholder={t('filters.purpose')} /></SelectTrigger>
            <SelectContent><SelectItem value="all">{t('filters.any')}</SelectItem>{PURPOSES.map(p => <SelectItem key={p.id} value={p.id}>{localize(p)}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={filters.property_type} onValueChange={(v) => setFilters({ ...filters, property_type: v === 'all' ? '' : v })}>
            <SelectTrigger data-testid="filter-type"><SelectValue placeholder={t('filters.type')} /></SelectTrigger>
            <SelectContent><SelectItem value="all">{t('filters.any')}</SelectItem>{PROPERTY_TYPES.map(p => <SelectItem key={p.id} value={p.id}>{localize(p)}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={filters.governorate} onValueChange={(v) => setFilters({ ...filters, governorate: v === 'all' ? '' : v })}>
            <SelectTrigger data-testid="filter-gov"><SelectValue placeholder={t('filters.governorate')} /></SelectTrigger>
            <SelectContent><SelectItem value="all">{t('filters.any')}</SelectItem>{GOVERNORATES.map(g => <SelectItem key={g.id} value={g.id}>{localize(g)}</SelectItem>)}</SelectContent>
          </Select>
          <div className="grid grid-cols-2 gap-2">
            <Input type="number" placeholder={t('filters.price_from')} value={filters.min_price} onChange={(e) => setFilters({ ...filters, min_price: e.target.value })} data-testid="filter-min" />
            <Input type="number" placeholder={t('filters.price_to')} value={filters.max_price} onChange={(e) => setFilters({ ...filters, max_price: e.target.value })} data-testid="filter-max" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Input type="number" placeholder={t('filters.size_from')} value={filters.min_size} onChange={(e) => setFilters({ ...filters, min_size: e.target.value })} data-testid="filter-min-size" />
            <Input type="number" placeholder={t('filters.size_to')} value={filters.max_size} onChange={(e) => setFilters({ ...filters, max_size: e.target.value })} data-testid="filter-max-size" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <Input type="number" placeholder={t('filters.bedrooms')} value={filters.bedrooms} onChange={(e) => setFilters({ ...filters, bedrooms: e.target.value })} data-testid="filter-bedrooms" />
            <Input type="number" placeholder={t('filters.bathrooms')} value={filters.bathrooms} onChange={(e) => setFilters({ ...filters, bathrooms: e.target.value })} data-testid="filter-bathrooms" />
            <Input type="number" placeholder={t('property.floor')} value={filters.floor} onChange={(e) => setFilters({ ...filters, floor: e.target.value })} data-testid="filter-floor" />
          </div>
          <Select value={filters.furnished} onValueChange={(v) => setFilters({ ...filters, furnished: v === 'any' ? '' : v })}>
            <SelectTrigger data-testid="filter-furnished"><SelectValue placeholder={lang === 'ar' ? 'الفرش' : 'Furnishing'} /></SelectTrigger>
            <SelectContent>
              <SelectItem value="any">{t('filters.any')}</SelectItem>
              <SelectItem value="true">{t('property.furnished')}</SelectItem>
              <SelectItem value="false">{lang === 'ar' ? 'غير مفروش' : 'Unfurnished'}</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex gap-2">
            <Button onClick={apply} className="flex-1 bg-gold hover:bg-[hsl(var(--gold-hover))] text-white" data-testid="filter-apply">{t('filters.apply')}</Button>
            <Button onClick={clear} variant="outline" data-testid="filter-clear">{t('filters.clear')}</Button>
          </div>
        </aside>
        <div className="lg:col-span-3">
          <div className="flex justify-between items-center mb-4">
            <p className="text-sm text-muted-foreground">{total} {t('nav.properties')}</p>
            <Select value={filters.sort} onValueChange={(v) => { setFilters({ ...filters, sort: v }); const p = new URLSearchParams(sp); p.set('sort', v); setSp(p); }}>
              <SelectTrigger className="w-44" data-testid="sort-select"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">{t('common.newest')}</SelectItem>
                <SelectItem value="price_low">{t('common.price_low')}</SelectItem>
                <SelectItem value="price_high">{t('common.price_high')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {loading ? <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{Array(6).fill(0).map((_, i) => <div key={i} className="aspect-[4/3] bg-secondary animate-pulse rounded-2xl" />)}</div>
            : items.length === 0 ? <div className="text-center py-20 text-muted-foreground" data-testid="no-results">{t('property.no_results')}</div>
            : <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{items.map(p => <PropertyCard key={p.property_id} property={p} />)}</div>}
        </div>
      </div>
    </div>
  );
}
