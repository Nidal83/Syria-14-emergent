import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, SlidersHorizontal, ChevronDown } from 'lucide-react';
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
  const [bedrooms, setBedrooms] = React.useState('');
  const [bathrooms, setBathrooms] = React.useState('');
  const [floor, setFloor] = React.useState('');
  const [minSize, setMinSize] = React.useState('');
  const [maxSize, setMaxSize] = React.useState('');
  const [furnished, setFurnished] = React.useState('');
  const [advanced, setAdvanced] = React.useState(false);

  const submit = () => {
    const params = new URLSearchParams();
    if (purpose) params.set('purpose', purpose);
    if (type) params.set('property_type', type);
    if (gov) params.set('governorate', gov);
    if (q) params.set('q', q);
    if (minPrice) params.set('min_price', minPrice);
    if (maxPrice) params.set('max_price', maxPrice);
    if (bedrooms) params.set('bedrooms', bedrooms);
    if (bathrooms) params.set('bathrooms', bathrooms);
    if (floor) params.set('floor', floor);
    if (minSize) params.set('min_size', minSize);
    if (maxSize) params.set('max_size', maxSize);
    if (furnished) params.set('furnished', furnished);
    nav(`/properties?${params.toString()}`);
  };

  const lbl = (k) => <label className="block text-[10px] uppercase tracking-[0.18em] font-bold mb-1.5 text-muted-foreground">{k}</label>;

  return (
    <div className="w-full max-w-5xl mx-auto" data-testid="hero-search">
      <div className="bg-card/95 backdrop-blur-xl rounded-2xl border border-border shadow-2xl p-4 sm:p-6">
        {/* PURPOSE TABS */}
        <div className="flex gap-1 mb-4">
          {PURPOSES.map(p => (
            <button key={p.id} onClick={() => setPurpose(purpose === p.id ? '' : p.id)} data-testid={`purpose-${p.id}`}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${purpose === p.id ? 'bg-gold text-white' : 'bg-secondary text-foreground hover:bg-muted'}`}>
              {localize(p)}
            </button>
          ))}
        </div>

        {/* MAIN ROW */}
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

        {/* ADVANCED TOGGLE */}
        <button onClick={() => setAdvanced(!advanced)} className="mt-3 inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-gold transition-colors" data-testid="advanced-toggle">
          <SlidersHorizontal className="w-3.5 h-3.5" /> {t('hero.advanced')}
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${advanced ? 'rotate-180' : ''}`} />
        </button>

        {/* ADVANCED FIELDS */}
        {advanced && (
          <div className="mt-4 pt-4 border-t border-border space-y-4" data-testid="advanced-search">
            {/* Furnished toggle */}
            <div>
              {lbl(lang === 'ar' ? 'الفرش' : 'Furnishing')}
              <div className="flex gap-2">
                {[
                  { id: '', ar: 'الكل', en: 'Any' },
                  { id: 'true', ar: 'مفروش', en: 'Furnished' },
                  { id: 'false', ar: 'غير مفروش', en: 'Unfurnished' },
                ].map(opt => (
                  <button key={opt.id || 'any'} onClick={() => setFurnished(opt.id)} data-testid={`furn-${opt.id || 'any'}`}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${furnished === opt.id ? 'bg-gold text-white' : 'bg-secondary text-foreground hover:bg-muted'}`}>
                    {lang === 'ar' ? opt.ar : opt.en}
                  </button>
                ))}
              </div>
            </div>

            {/* Numeric fields grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              <div>{lbl(t('filters.price_from'))}<Input type="number" placeholder="0" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} data-testid="adv-min-price" /></div>
              <div>{lbl(t('filters.price_to'))}<Input type="number" placeholder="∞" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} data-testid="adv-max-price" /></div>
              <div>{lbl(lang === 'ar' ? 'المساحة من (م²)' : 'Area from (m²)')}<Input type="number" placeholder="0" value={minSize} onChange={(e) => setMinSize(e.target.value)} data-testid="adv-min-size" /></div>
              <div>{lbl(lang === 'ar' ? 'المساحة إلى (م²)' : 'Area to (m²)')}<Input type="number" placeholder="∞" value={maxSize} onChange={(e) => setMaxSize(e.target.value)} data-testid="adv-max-size" /></div>
              <div>{lbl(t('filters.bedrooms'))}<Input type="number" min="0" placeholder="—" value={bedrooms} onChange={(e) => setBedrooms(e.target.value)} data-testid="adv-bedrooms" /></div>
              <div>{lbl(t('filters.bathrooms'))}<Input type="number" min="0" placeholder="—" value={bathrooms} onChange={(e) => setBathrooms(e.target.value)} data-testid="adv-bathrooms" /></div>
              <div className="col-span-2 sm:col-span-1">{lbl(t('property.floor'))}<Input type="number" placeholder="—" value={floor} onChange={(e) => setFloor(e.target.value)} data-testid="adv-floor" /></div>
              <div className="hidden sm:block" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
