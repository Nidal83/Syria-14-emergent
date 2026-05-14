import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Edit, Trash2, Eye, MessageSquare, Building2, TrendingUp } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { useAuth } from '../lib/auth';
import { http } from '../lib/api';
import BackButton from '../components/BackButton';
import OfficeAnalytics from '../components/OfficeAnalytics';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';

export default function OfficeDashboard() {
  const { t, lang } = useI18n();
  const { user, office } = useAuth();
  const nav = useNavigate();
  const [props, setProps] = useState([]);
  const [inquiries, setInquiries] = useState([]);

  useEffect(() => {
    if (office?.status === 'approved') {
      http.get('/properties', { params: { office_id: office.office_id, limit: 100 } }).then(r => setProps(r.data.items));
      http.get('/inquiries/office').then(r => setInquiries(r.data.items));
    }
  }, [office]);

  if (!user) return <div className="max-w-md mx-auto py-20 text-center">{t('auth.login_title')}</div>;
  if (!office) return (
    <div className="max-w-md mx-auto py-20 text-center" data-testid="no-office">
      <h2 className="text-2xl mb-3">{lang === 'ar' ? 'لا يوجد مكتب مسجل' : 'No office registered'}</h2>
      <Link to="/office/register"><Button className="bg-gold text-white">{t('home.cta_btn')}</Button></Link>
    </div>
  );

  if (office.status !== 'approved') return (
    <div className="max-w-2xl mx-auto py-20 px-4 text-center" data-testid="office-pending">
      <div className="w-20 h-20 rounded-full bg-gold/10 mx-auto mb-6 flex items-center justify-center"><Building2 className="w-10 h-10 text-gold" /></div>
      <h2 className="text-3xl font-light mb-3">{t('office.pending')}</h2>
      <p className="text-muted-foreground">{t('office.pending_sub')}</p>
      {office.status === 'rejected' && <p className="mt-4 text-destructive">{office.rejection_reason}</p>}
    </div>
  );

  const totalViews = props.reduce((s, p) => s + (p.views || 0), 0);
  const del = async (id) => {
    if (!window.confirm(t('common.confirm') + '?')) return;
    await http.delete(`/properties/${id}`);
    setProps(props.filter(p => p.property_id !== id));
    toast.success('Deleted');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8" data-testid="office-dashboard">
      <BackButton to="/" />
      <div className="bg-card border border-border rounded-2xl p-8 mb-8 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-5 hero-grid" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 mb-3">
            <div className="online-dot" />
            <span className="text-xs uppercase tracking-[0.3em] text-online font-semibold">{t('office.online')}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-light mb-2" data-testid="office-name-header">{office.name}</h1>
          <p className="text-sm text-muted-foreground">{t('office.welcome')}, {user.name}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { v: props.length, l: t('dashboard.total_properties'), icon: Building2 },
          { v: totalViews, l: t('dashboard.total_views'), icon: Eye },
          { v: inquiries.length, l: t('dashboard.total_inquiries'), icon: MessageSquare },
          { v: props.filter(p => p.featured).length, l: t('dashboard.featured'), icon: TrendingUp },
        ].map((s, i) => (
          <div key={i} className="bg-card border border-border rounded-xl p-5" data-testid={`office-stat-${i}`}>
            <s.icon className="w-5 h-5 text-gold mb-3" />
            <div className="text-3xl font-light">{s.v}</div>
            <div className="text-xs text-muted-foreground mt-1">{s.l}</div>
          </div>
        ))}
      </div>

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-light">{t('dashboard.properties')}</h2>
        <Button onClick={() => nav('/office/properties/new')} className="bg-gold hover:bg-[hsl(var(--gold-hover))] text-white gap-2" data-testid="add-property-btn">
          <Plus className="w-4 h-4" /> {t('dashboard.add_property')}
        </Button>
      </div>

      {props.length === 0 ? <div className="text-center py-12 text-muted-foreground bg-card border border-border rounded-2xl">{t('property.no_results')}</div> :
        <><div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-secondary text-xs uppercase tracking-wider text-muted-foreground">
                <tr><th className="text-start p-4">{t('dashboard.properties')}</th><th className="p-4">{t('filters.price')}</th><th className="p-4">{t('property.views')}</th><th className="p-4"></th></tr>
              </thead>
              <tbody>
                {props.map(p => (
                  <tr key={p.property_id} className="border-t border-border" data-testid={`row-${p.property_id}`}>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img src={p.images?.[0] || 'https://via.placeholder.com/60'} alt="" className="w-14 h-14 rounded-lg object-cover" />
                        <div>
                          <div className="font-medium line-clamp-1">{p.title}</div>
                          <div className="text-xs text-muted-foreground">{p.purpose === 'sale' ? t('property.sale') : t('property.rent')}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-center font-semibold gold-text-gradient">{p.price.toLocaleString()} {p.currency}</td>
                    <td className="p-4 text-center text-muted-foreground">{p.views || 0}</td>
                    <td className="p-4 text-end">
                      <div className="inline-flex gap-1">
                        <Button size="sm" variant="ghost" onClick={() => nav(`/office/properties/${p.property_id}`)} data-testid={`edit-${p.property_id}`}><Edit className="w-4 h-4" /></Button>
                        <Button size="sm" variant="ghost" onClick={() => del(p.property_id)} data-testid={`delete-${p.property_id}`}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <OfficeAnalytics properties={props} />
        </>}

      {inquiries.length > 0 && (
        <div className="mt-8">
          <h2 className="text-2xl font-light mb-4">{t('dashboard.inquiries')}</h2>
          <div className="space-y-3">
            {inquiries.slice(0, 10).map(i => (
              <div key={i.inquiry_id} className="bg-card border border-border rounded-xl p-4" data-testid={`inq-${i.inquiry_id}`}>
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-medium">{i.name}</div>
                    <div className="text-xs text-muted-foreground">{i.phone}</div>
                  </div>
                  <div className="text-xs text-muted-foreground">{new Date(i.created_at).toLocaleDateString()}</div>
                </div>
                <p className="text-sm mt-2 text-muted-foreground">{i.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
