import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../lib/i18n';
import { useAuth } from '../lib/auth';
import { http } from '../lib/api';
import BackButton from '../components/BackButton';
import FileUploader from '../components/FileUploader';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { GOVERNORATES } from '../lib/constants';
import { toast } from 'sonner';

export default function RegisterOffice() {
  const { t, localize, lang } = useI18n();
  const nav = useNavigate();
  const { user, refresh } = useAuth();
  const [form, setForm] = useState({ name: '', phone: '', whatsapp: '', email: '', city: '', governorate: '', address: '', description: '', logo_url: '', license_files: [] });
  const [busy, setBusy] = useState(false);

  if (!user) {
    return (
      <div className="max-w-md mx-auto py-20 text-center" data-testid="register-office-need-login">
        <p className="mb-4">{lang === 'ar' ? 'يجب تسجيل الدخول أولاً' : 'Please sign in first'}</p>
        <Button onClick={() => { const r = window.location.origin + '/auth/callback'; window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(r)}`; }} className="bg-gold hover:bg-[hsl(var(--gold-hover))] text-white">{t('auth.google_signin')}</Button>
      </div>
    );
  }

  const submit = async () => {
    if (!form.name || !form.phone) { toast.error(lang === 'ar' ? 'الاسم والهاتف مطلوبان' : 'Name & phone required'); return; }
    setBusy(true);
    try {
      await http.post('/offices/register', form);
      await refresh();
      toast.success(t('office.pending'));
      nav('/office');
    } catch (e) {
      toast.error(e?.response?.data?.detail || 'Error');
    }
    setBusy(false);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8" data-testid="register-office-page">
      <BackButton />
      <h1 className="text-3xl sm:text-4xl font-light mb-2">{t('office.register_title')}</h1>
      <p className="text-sm text-muted-foreground mb-8">{t('office.pending_sub')}</p>
      <div className="space-y-6 bg-card border border-border rounded-2xl p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="block text-xs uppercase tracking-[0.2em] font-bold mb-2 text-muted-foreground">{t('office.name')} *</label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} data-testid="off-name" /></div>
          <div><label className="block text-xs uppercase tracking-[0.2em] font-bold mb-2 text-muted-foreground">{t('office.phone')} *</label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} data-testid="off-phone" /></div>
          <div><label className="block text-xs uppercase tracking-[0.2em] font-bold mb-2 text-muted-foreground">{t('office.whatsapp')}</label><Input value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} data-testid="off-whatsapp" /></div>
          <div><label className="block text-xs uppercase tracking-[0.2em] font-bold mb-2 text-muted-foreground">{t('office.email')}</label><Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} data-testid="off-email" /></div>
          <div>
            <label className="block text-xs uppercase tracking-[0.2em] font-bold mb-2 text-muted-foreground">{t('office.governorate')}</label>
            <Select value={form.governorate} onValueChange={(v) => setForm({ ...form, governorate: v })}>
              <SelectTrigger data-testid="off-gov"><SelectValue placeholder={t('filters.any')} /></SelectTrigger>
              <SelectContent>{GOVERNORATES.map(g => <SelectItem key={g.id} value={g.id}>{localize(g)}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><label className="block text-xs uppercase tracking-[0.2em] font-bold mb-2 text-muted-foreground">{t('office.city')}</label><Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} data-testid="off-city" /></div>
          <div className="sm:col-span-2"><label className="block text-xs uppercase tracking-[0.2em] font-bold mb-2 text-muted-foreground">{t('office.address')}</label><Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} data-testid="off-address" /></div>
          <div className="sm:col-span-2"><label className="block text-xs uppercase tracking-[0.2em] font-bold mb-2 text-muted-foreground">{t('office.description')}</label><Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} data-testid="off-desc" /></div>
        </div>
        <FileUploader label={t('office.logo')} folder="office-logos" multiple={false} value={form.logo_url} onChange={(v) => setForm({ ...form, logo_url: v })} testId="off-logo-up" />
        <FileUploader label={t('office.licenses')} folder="office-docs" accept="image/*,application/pdf" value={form.license_files} onChange={(v) => setForm({ ...form, license_files: v })} testId="off-lic-up" />
        <Button className="w-full h-12 bg-gold hover:bg-[hsl(var(--gold-hover))] text-white" onClick={submit} disabled={busy} data-testid="off-submit">
          {busy ? t('common.loading') : t('office.submit')}
        </Button>
      </div>
    </div>
  );
}
