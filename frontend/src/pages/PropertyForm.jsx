import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useI18n } from '../lib/i18n';
import { http } from '../lib/api';
import { PROPERTY_TYPES, GOVERNORATES, PURPOSES, CURRENCIES } from '../lib/constants';
import BackButton from '../components/BackButton';
import FileUploader from '../components/FileUploader';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Checkbox } from '../components/ui/checkbox';
import { toast } from 'sonner';

const initial = {
  title: '', description: '', property_type: 'apartment', purpose: 'sale', price: 0, currency: 'USD',
  governorate: 'damascus', city: '', area: '', bedrooms: 0, bathrooms: 0, floor: 0, size: 0,
  furnished: false, parking: false, balcony: false, garden: false, pool: false,
  status: 'available', featured: false, map_link: '', images: [], video: '',
};

export default function PropertyForm() {
  const { id } = useParams();
  const isEdit = id && id !== 'new';
  const nav = useNavigate();
  const { t, localize, lang } = useI18n();
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isEdit) http.get(`/properties/${id}`).then(r => setForm({ ...initial, ...r.data }));
  }, [id, isEdit]);

  const set = (k, v) => setForm({ ...form, [k]: v });

  const submit = async () => {
    if (!form.title || !form.price) { toast.error(lang === 'ar' ? 'العنوان والسعر مطلوبان' : 'Title & price required'); return; }
    setBusy(true);
    try {
      const payload = { ...form, price: parseFloat(form.price), size: parseFloat(form.size) || 0, bedrooms: parseInt(form.bedrooms) || 0, bathrooms: parseInt(form.bathrooms) || 0, floor: parseInt(form.floor) || 0 };
      if (isEdit) await http.put(`/properties/${id}`, payload);
      else await http.post('/properties', payload);
      toast.success(lang === 'ar' ? 'تم الحفظ' : 'Saved');
      nav('/office');
    } catch (e) { toast.error(e?.response?.data?.detail || 'Error'); }
    setBusy(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8" data-testid="property-form-page">
      <BackButton />
      <h1 className="text-3xl font-light mb-6">{isEdit ? t('common.edit') : t('dashboard.add_property')}</h1>
      <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
        <Input placeholder={lang === 'ar' ? 'عنوان العقار' : 'Property title'} value={form.title} onChange={(e) => set('title', e.target.value)} data-testid="pf-title" />
        <Textarea placeholder={lang === 'ar' ? 'الوصف' : 'Description'} rows={4} value={form.description} onChange={(e) => set('description', e.target.value)} data-testid="pf-desc" />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <Select value={form.property_type} onValueChange={(v) => set('property_type', v)}>
            <SelectTrigger data-testid="pf-type"><SelectValue /></SelectTrigger>
            <SelectContent>{PROPERTY_TYPES.map(p => <SelectItem key={p.id} value={p.id}>{localize(p)}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={form.purpose} onValueChange={(v) => set('purpose', v)}>
            <SelectTrigger data-testid="pf-purpose"><SelectValue /></SelectTrigger>
            <SelectContent>{PURPOSES.map(p => <SelectItem key={p.id} value={p.id}>{localize(p)}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={form.governorate} onValueChange={(v) => set('governorate', v)}>
            <SelectTrigger data-testid="pf-gov"><SelectValue /></SelectTrigger>
            <SelectContent>{GOVERNORATES.map(g => <SelectItem key={g.id} value={g.id}>{localize(g)}</SelectItem>)}</SelectContent>
          </Select>
          <Input placeholder={t('filters.city')} value={form.city} onChange={(e) => set('city', e.target.value)} data-testid="pf-city" />
          <Input placeholder={t('filters.area')} value={form.area} onChange={(e) => set('area', e.target.value)} data-testid="pf-area" />
          <div className="flex gap-2">
            <Input type="number" placeholder={t('filters.price')} value={form.price} onChange={(e) => set('price', e.target.value)} className="flex-1" data-testid="pf-price" />
            <Select value={form.currency} onValueChange={(v) => set('currency', v)}>
              <SelectTrigger className="w-24" data-testid="pf-currency"><SelectValue /></SelectTrigger>
              <SelectContent>{CURRENCIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <Input type="number" placeholder={t('property.bedrooms')} value={form.bedrooms} onChange={(e) => set('bedrooms', e.target.value)} data-testid="pf-beds" />
          <Input type="number" placeholder={t('property.bathrooms')} value={form.bathrooms} onChange={(e) => set('bathrooms', e.target.value)} data-testid="pf-baths" />
          <Input type="number" placeholder={`${t('property.size')} m²`} value={form.size} onChange={(e) => set('size', e.target.value)} data-testid="pf-size" />
          <Input type="number" placeholder={t('property.floor')} value={form.floor} onChange={(e) => set('floor', e.target.value)} data-testid="pf-floor" />
          <Input placeholder="Google Maps link" value={form.map_link} onChange={(e) => set('map_link', e.target.value)} className="sm:col-span-2" data-testid="pf-map" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {['furnished', 'parking', 'balcony', 'garden', 'pool', 'featured'].map(f => (
            <label key={f} className="flex items-center gap-2 cursor-pointer text-sm">
              <Checkbox checked={form[f]} onCheckedChange={(v) => set(f, !!v)} data-testid={`pf-${f}`} />
              <span>{t(`property.${f}`) !== `property.${f}` ? t(`property.${f}`) : f}</span>
            </label>
          ))}
        </div>
        <Select value={form.status} onValueChange={(v) => set('status', v)}>
          <SelectTrigger data-testid="pf-status"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="available">{lang === 'ar' ? 'متاح' : 'Available'}</SelectItem>
            <SelectItem value="sold">{t('property.sold')}</SelectItem>
            <SelectItem value="rented">{t('property.rented')}</SelectItem>
          </SelectContent>
        </Select>
        <FileUploader label={lang === 'ar' ? 'صور العقار' : 'Property images'} folder="properties" value={form.images} onChange={(v) => set('images', v)} testId="pf-images" />
        <Button onClick={submit} disabled={busy} className="w-full h-12 bg-gold hover:bg-[hsl(var(--gold-hover))] text-white" data-testid="pf-submit">
          {busy ? t('common.loading') : t('common.save')}
        </Button>
      </div>
    </div>
  );
}
