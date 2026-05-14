import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, BedDouble, Bath, Maximize2, Phone, MessageCircle, Heart, Share2, Eye, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { http } from '../lib/api';
import { PROPERTY_TYPES, GOVERNORATES } from '../lib/constants';
import BackButton from '../components/BackButton';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { toast } from 'sonner';

export default function PropertyDetail() {
  const { id } = useParams();
  const { t, localize, lang } = useI18n();
  const [p, setP] = useState(null);
  const [idx, setIdx] = useState(0);
  const [form, setForm] = useState({ name: '', phone: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    http.get(`/properties/${id}`).then(r => setP(r.data));
  }, [id]);

  if (!p) return <div className="max-w-7xl mx-auto px-4 py-12">{t('common.loading')}</div>;

  const imgs = p.images?.length ? p.images : ['https://images.unsplash.com/photo-1613490493576-7fde63acd811?q=85'];
  const type = localize(PROPERTY_TYPES.find(x => x.id === p.property_type));
  const gov = localize(GOVERNORATES.find(x => x.id === p.governorate));

  const submitInquiry = async () => {
    setSubmitting(true);
    try {
      await http.post('/inquiries', { ...form, property_id: p.property_id, office_id: p.office_id });
      toast.success(lang === 'ar' ? 'تم إرسال طلبك' : 'Inquiry sent');
      setForm({ name: '', phone: '', message: '' });
    } catch { toast.error(lang === 'ar' ? 'حدث خطأ' : 'Error'); }
    setSubmitting(false);
  };

  const share = async () => {
    try { await navigator.share({ title: p.title, url: window.location.href }); }
    catch { navigator.clipboard.writeText(window.location.href); toast.success(lang === 'ar' ? 'تم النسخ' : 'Link copied'); }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8" data-testid="property-detail-page">
      <BackButton />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="relative aspect-[16/10] bg-secondary rounded-2xl overflow-hidden group">
            <img src={imgs[idx]} alt={p.title} className="w-full h-full object-cover" data-testid="main-image" />
            {imgs.length > 1 && <>
              <button onClick={() => setIdx((idx - 1 + imgs.length) % imgs.length)} className="absolute start-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center" data-testid="img-prev"><ChevronLeft /></button>
              <button onClick={() => setIdx((idx + 1) % imgs.length)} className="absolute end-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center" data-testid="img-next"><ChevronRight /></button>
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/60 text-white text-xs">{idx + 1}/{imgs.length}</div>
            </>}
          </div>
          {imgs.length > 1 && (
            <div className="grid grid-cols-6 gap-2">
              {imgs.map((u, i) => <button key={i} onClick={() => setIdx(i)} className={`aspect-square rounded-md overflow-hidden border-2 ${i === idx ? 'border-gold' : 'border-transparent'}`}>
                <img src={u} alt="" className="w-full h-full object-cover" />
              </button>)}
            </div>
          )}
          <div className="bg-card border border-border rounded-2xl p-6">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="px-2.5 py-1 text-[10px] uppercase tracking-wider font-semibold bg-gold/10 text-gold rounded-md">{p.purpose === 'sale' ? t('property.sale') : t('property.rent')}</span>
              <span className="px-2.5 py-1 text-[10px] uppercase tracking-wider bg-secondary rounded-md">{type}</span>
              {p.featured && <span className="px-2.5 py-1 text-[10px] uppercase tracking-wider font-bold bg-gold text-white rounded-md">{t('property.featured')}</span>}
            </div>
            <h1 className="text-3xl sm:text-4xl font-light mb-2">{p.title}</h1>
            <div className="flex items-center gap-2 text-muted-foreground text-sm mb-4">
              <MapPin className="w-4 h-4" /> {gov}{p.city ? ` · ${p.city}` : ''}{p.area ? ` · ${p.area}` : ''}
            </div>
            <div className="text-4xl font-semibold gold-text-gradient mb-6">
              {p.price.toLocaleString()} <span className="text-base">{p.currency}</span>
              {p.purpose === 'rent' && <span className="text-base text-muted-foreground"> /{lang === 'ar' ? 'شهر' : 'mo'}</span>}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-border">
              {p.bedrooms > 0 && <div className="flex items-center gap-2"><BedDouble className="w-5 h-5 text-gold" /><div><div className="text-xs text-muted-foreground">{t('property.bedrooms')}</div><div className="font-semibold">{p.bedrooms}</div></div></div>}
              {p.bathrooms > 0 && <div className="flex items-center gap-2"><Bath className="w-5 h-5 text-gold" /><div><div className="text-xs text-muted-foreground">{t('property.bathrooms')}</div><div className="font-semibold">{p.bathrooms}</div></div></div>}
              {p.size > 0 && <div className="flex items-center gap-2"><Maximize2 className="w-5 h-5 text-gold" /><div><div className="text-xs text-muted-foreground">{t('property.size')}</div><div className="font-semibold">{p.size} m²</div></div></div>}
              <div className="flex items-center gap-2"><Eye className="w-5 h-5 text-gold" /><div><div className="text-xs text-muted-foreground">{t('property.views')}</div><div className="font-semibold">{p.views || 0}</div></div></div>
            </div>
            <div className="flex flex-wrap gap-2 mt-4">
              {p.furnished && <span className="px-3 py-1 bg-secondary rounded-full text-xs">{t('property.furnished')}</span>}
              {p.parking && <span className="px-3 py-1 bg-secondary rounded-full text-xs">{t('property.parking')}</span>}
              {p.balcony && <span className="px-3 py-1 bg-secondary rounded-full text-xs">{t('property.balcony')}</span>}
              {p.garden && <span className="px-3 py-1 bg-secondary rounded-full text-xs">{t('property.garden')}</span>}
              {p.pool && <span className="px-3 py-1 bg-secondary rounded-full text-xs">{t('property.pool')}</span>}
            </div>
            <p className="mt-6 text-muted-foreground whitespace-pre-line leading-relaxed">{p.description}</p>
            {p.map_link && <a href={p.map_link} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-gold hover:underline text-sm"><MapPin className="w-4 h-4" /> View on Google Maps</a>}
            <div className="flex gap-2 mt-6">
              <Button variant="outline" onClick={share} data-testid="share-btn"><Share2 className="w-4 h-4 me-2" />{t('common.share')}</Button>
            </div>
          </div>
        </div>
        <aside className="space-y-4">
          {p.office && (
            <div className="bg-card border border-border rounded-2xl p-6">
              <Link to={`/offices/${p.office.office_id}`} className="flex items-center gap-3 mb-4">
                <div className="w-14 h-14 rounded-xl bg-gold/10 overflow-hidden flex items-center justify-center">
                  {p.office.logo_url ? <img src={p.office.logo_url} alt="" className="w-full h-full object-cover" /> : <span className="text-gold font-bold">{p.office.name?.[0]}</span>}
                </div>
                <div>
                  <div className="font-semibold">{p.office.name}</div>
                  <div className="text-xs text-muted-foreground">{p.office.city || p.office.governorate}</div>
                </div>
              </Link>
              {p.office.phone && <a href={`tel:${p.office.phone}`} className="w-full mb-2 inline-flex items-center justify-center gap-2 h-11 rounded-md border border-border hover:bg-secondary text-sm" data-testid="call-office"><Phone className="w-4 h-4" /> {p.office.phone}</a>}
              {p.office.whatsapp && <a href={`https://wa.me/${p.office.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="w-full inline-flex items-center justify-center gap-2 h-11 rounded-md bg-online text-white text-sm" data-testid="whatsapp-office"><MessageCircle className="w-4 h-4" /> {t('property.whatsapp')}</a>}
            </div>
          )}
          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-semibold mb-4">{t('property.contact')}</h3>
            <div className="space-y-3">
              <Input placeholder={lang === 'ar' ? 'الاسم' : 'Name'} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} data-testid="inq-name" />
              <Input placeholder={lang === 'ar' ? 'رقم الهاتف' : 'Phone'} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} data-testid="inq-phone" />
              <Textarea placeholder={lang === 'ar' ? 'رسالتك' : 'Message'} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={4} data-testid="inq-message" />
              <Button className="w-full bg-gold hover:bg-[hsl(var(--gold-hover))] text-white" onClick={submitInquiry} disabled={submitting || !form.name || !form.phone} data-testid="inq-submit">
                {submitting ? t('common.loading') : t('property.contact')}
              </Button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
