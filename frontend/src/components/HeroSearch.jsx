import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Input } from './ui/input';
import { GOVERNORATES, PROPERTY_TYPES, PURPOSES } from '../lib/constants';

export default function HeroSearch() {
  const { t, lang, localize } = useI18n();
  const nav = useNavigate();
  const [purpose, setPurpose] = React.useState('');
  const [type, setType] = React.useState('');
  const [gov, setGov] = React.useState('');
  const [q, setQ] = React.useState('');
  const [minPrice, setMinPrice] = React.useState('');
  const [maxPrice, setMaxPrice] = React.useState('');
  const [advanced, setAdvanced] = React.useState(false);

  const submit = () => {
    const params = new URLSearchParams();
    if (purpose) params.set('purpose', purpose);
    if (type) params.set('property_type', type);
    if (gov) params.set('governorate', gov);
    if (q) params.set('q', q);
    if (minPrice) params.set('min_price', minPrice);
    if (maxPrice) params.set('max_price', maxPrice);
    nav(`/properties?${params.toString()}`);
  };

  return (
    <div className="w-full max-w-5xl mx-auto" data-testid="hero-search">
      <div className="bg-card/95 backdrop-blur-xl rounded-2xl border border-border shadow-2xl p-4 sm:p-6">
        <div className="flex gap-1 mb-4">
          {PURPOSES.map(p => (
            <button key={p.id} onClick={() => setPurpose(purpose === p.id ? '' : p.id)} data-testid={`purpose-${p.id}`}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${purpose === p.id ? 'bg-gold text-white' : 'bg-secondary text-foreground hover:bg-muted'}`}>
              {localize(p)}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5">
            <Input data-testid="hero-search-input" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} placeholder={t('hero.search_placeholder')} className="h-12" />
          </div>
          <div className="md:col-span-3">
            <Select value={gov} onValueChange={setGov}>
              <SelectTrigger className="h-12" data-testid="hero-governorate"><SelectValue placeholder={t('filters.governorate')} /></SelectTrigger>
              <SelectContent>{GOVERNORATES.map(g => <SelectItem key={g.id} value={g.id}>{localize(g)}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="md:col-span-2">
            <Select value={type} onValueChange={setType}>
              <SelectTrigger className="h-12" data-testid="hero-type"><SelectValue placeholder={t('filters.type')} /></SelectTrigger>
              <SelectContent>{PROPERTY_TYPES.map(p => <SelectItem key={p.id} value={p.id}>{localize(p)}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="md:col-span-2">
            <Button onClick={submit} className="w-full h-12 bg-gold hover:bg-[hsl(var(--gold-hover))] text-white gap-2" data-testid="hero-search-submit">
              <Search className="w-4 h-4" />
              {t('hero.search_button')}
            </Button>
          </div>
        </div>
        <button onClick={() => setAdvanced(!advanced)} className="mt-3 flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground" data-testid="advanced-toggle">
          <SlidersHorizontal className="w-3.5 h-3.5" /> {t('hero.advanced')}
        </button>
        {advanced && (
          <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-3" data-testid="advanced-search">
            <Input type="number" placeholder={t('filters.price_from')} value={minPrice} onChange={(e) => setMinPrice(e.target.value)} data-testid="adv-min-price" />
            <Input type="number" placeholder={t('filters.price_to')} value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} data-testid="adv-max-price" />
          </div>
        )}
      </div>
    </div>
  );
}
