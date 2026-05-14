import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, MapPin, Star, Users, ArrowRight } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { http } from '../lib/api';
import { HERO_BG, PROPERTY_TYPES } from '../lib/constants';
import HeroSearch from '../components/HeroSearch';
import PropertyCard from '../components/PropertyCard';
import { Button } from '../components/ui/button';

export default function Home() {
  const { t, localize } = useI18n();
  const [featured, setFeatured] = useState([]);
  const [recent, setRecent] = useState([]);
  const [stats, setStats] = useState({ properties: 0, offices: 0, cities: 14, happy_clients: 250 });

  useEffect(() => {
    http.get('/properties', { params: { featured: true, limit: 6 } }).then(r => setFeatured(r.data.items));
    http.get('/properties', { params: { sort: 'newest', limit: 8 } }).then(r => setRecent(r.data.items));
    http.get('/stats/public').then(r => setStats(r.data));
  }, []);

  return (
    <div data-testid="home-page">
      {/* HERO */}
      <section className="relative min-h-[640px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={HERO_BG} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/40 to-background" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-20 w-full">
          <div className="text-center mb-10">
            <p className="text-[11px] uppercase tracking-[0.4em] text-white/80 mb-4">SYRIA · 14</p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-light tracking-tight text-white text-balance mb-4" data-testid="hero-title">
              {t('hero.title')}
            </h1>
            <p className="text-base sm:text-lg text-white/80 max-w-2xl mx-auto text-balance">{t('hero.subtitle')}</p>
          </div>
          <HeroSearch />
        </div>
      </section>

      {/* STATS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-12 relative z-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-card rounded-2xl border border-border shadow-xl p-6">
          {[
            { v: stats.properties, l: t('home.stats_props'), icon: Building2 },
            { v: stats.offices, l: t('home.stats_offices'), icon: Star },
            { v: stats.cities, l: t('home.stats_cities'), icon: MapPin },
            { v: stats.happy_clients, l: t('home.stats_clients'), icon: Users },
          ].map((s, i) => (
            <div key={i} className="flex items-center gap-3" data-testid={`stat-${i}`}>
              <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center"><s.icon className="w-5 h-5 text-gold" /></div>
              <div>
                <div className="text-2xl font-semibold">{s.v.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground">{s.l}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-24">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.3em] text-gold mb-2">{t('property.featured')}</p>
            <h2 className="text-3xl sm:text-4xl font-light tracking-tight">{t('home.featured')}</h2>
          </div>
          <Link to="/properties?featured=true" className="text-sm text-gold hover:underline inline-flex items-center gap-1" data-testid="view-all-featured">
            {t('common.view_all')} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        {featured.length === 0 ? (
          <div className="text-center text-muted-foreground py-12">{t('property.no_results')}</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map(p => <PropertyCard key={p.property_id} property={p} />)}
          </div>
        )}
      </section>

      {/* CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <h2 className="text-3xl sm:text-4xl font-light tracking-tight mb-8">{t('home.categories')}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {PROPERTY_TYPES.slice(0, 12).map(p => (
            <Link key={p.id} to={`/properties?property_type=${p.id}`} data-testid={`cat-${p.id}`}
              className="aspect-square bg-card border border-border rounded-xl flex flex-col items-center justify-center gap-2 hover:border-gold hover:-translate-y-1 transition-all">
              <Building2 className="w-6 h-6 text-gold" />
              <span className="text-xs text-center px-2">{localize(p)}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* RECENT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-24">
        <div className="flex items-end justify-between mb-8">
          <h2 className="text-3xl sm:text-4xl font-light tracking-tight">{t('home.recent')}</h2>
          <Link to="/properties" className="text-sm text-gold hover:underline inline-flex items-center gap-1" data-testid="view-all-recent">
            {t('common.view_all')} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        {recent.length === 0 ? (
          <div className="text-center text-muted-foreground py-12">{t('property.no_results')}</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recent.map(p => <PropertyCard key={p.property_id} property={p} />)}
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="relative overflow-hidden rounded-3xl bg-[hsl(var(--charcoal))] text-white p-10 md:p-16">
          <div className="absolute inset-0 opacity-30 hero-grid" />
          <div className="relative z-10 max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.3em] text-gold mb-3">SYRIA14 · Partners</p>
            <h3 className="text-3xl sm:text-4xl font-light mb-3">{t('home.cta_title')}</h3>
            <p className="text-white/70 mb-6">{t('home.cta_sub')}</p>
            <Link to="/register">
              <Button className="bg-gold hover:bg-[hsl(var(--gold-hover))] text-white px-6 h-11" data-testid="cta-register-office">{t('home.cta_btn')}</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
