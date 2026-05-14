import React, { useEffect, useState } from 'react';
import { useI18n } from '../lib/i18n';
import { useAuth } from '../lib/auth';
import { http } from '../lib/api';
import BackButton from '../components/BackButton';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Building2, Users, Home as HomeIcon, MessageSquare, CheckCircle2, XCircle, Ban } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminDashboard() {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const [stats, setStats] = useState({});
  const [offices, setOffices] = useState([]);
  const [users, setUsers] = useState([]);
  const [tab, setTab] = useState('pending');

  const loadAll = async () => {
    const [s, o, u] = await Promise.all([
      http.get('/admin/stats'),
      http.get('/admin/offices'),
      http.get('/admin/users'),
    ]);
    setStats(s.data); setOffices(o.data.items); setUsers(u.data.items);
  };

  useEffect(() => { if (user?.role === 'admin') loadAll(); }, [user]);

  if (!user) return <div className="max-w-md mx-auto py-20 text-center">{t('auth.login_title')}</div>;
  if (user.role !== 'admin') return <div className="max-w-md mx-auto py-20 text-center">{lang === 'ar' ? 'غير مصرّح' : 'Unauthorized'}</div>;

  const act = async (kind, id, extra) => {
    try {
      if (kind === 'approve') await http.post(`/admin/offices/${id}/approve`);
      if (kind === 'reject') await http.post(`/admin/offices/${id}/reject`, { reason: extra });
      if (kind === 'suspend') await http.post(`/admin/offices/${id}/suspend`);
      if (kind === 'ban') await http.post(`/admin/users/${id}/ban`);
      toast.success(t('common.confirm'));
      loadAll();
    } catch { toast.error('Error'); }
  };

  const pending = offices.filter(o => o.status === 'pending');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8" data-testid="admin-dashboard">
      <BackButton to="/" />
      <h1 className="text-3xl sm:text-4xl font-light mb-2">{t('admin.title')}</h1>
      <p className="text-sm text-muted-foreground mb-8">{user.email}</p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { v: stats.users, l: t('admin.total_users'), icon: Users },
          { v: stats.offices_approved, l: t('admin.total_offices'), icon: Building2 },
          { v: stats.properties, l: t('admin.total_properties'), icon: HomeIcon },
          { v: stats.inquiries, l: t('admin.total_inquiries'), icon: MessageSquare },
        ].map((s, i) => (
          <div key={i} className="bg-card border border-border rounded-xl p-5" data-testid={`admin-stat-${i}`}>
            <s.icon className="w-5 h-5 text-gold mb-3" />
            <div className="text-3xl font-light">{s.v || 0}</div>
            <div className="text-xs text-muted-foreground mt-1">{s.l}</div>
          </div>
        ))}
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList data-testid="admin-tabs">
          <TabsTrigger value="pending" data-testid="tab-pending">{t('admin.pending_offices')} ({pending.length})</TabsTrigger>
          <TabsTrigger value="offices" data-testid="tab-offices">{t('admin.all_offices')}</TabsTrigger>
          <TabsTrigger value="users" data-testid="tab-users">{t('admin.users')}</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="mt-4 space-y-3">
          {pending.length === 0 ? <p className="text-muted-foreground text-center py-8">{t('common.empty')}</p> :
            pending.map(o => (
              <div key={o.office_id} className="bg-card border border-border rounded-xl p-5" data-testid={`pending-${o.office_id}`}>
                <div className="flex justify-between items-start gap-4 flex-wrap">
                  <div className="flex gap-3">
                    <div className="w-14 h-14 rounded-xl bg-gold/10 flex items-center justify-center overflow-hidden">
                      {o.logo_url ? <img src={o.logo_url} alt="" className="w-full h-full object-cover" /> : <Building2 className="w-6 h-6 text-gold" />}
                    </div>
                    <div>
                      <h3 className="font-semibold">{o.name}</h3>
                      <p className="text-xs text-muted-foreground">{o.phone} · {o.city || o.governorate}</p>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2 max-w-xl">{o.description}</p>
                      {o.license_files?.length > 0 && <div className="mt-2 flex gap-2 flex-wrap">
                        {o.license_files.map((f, i) => <a key={i} href={f} target="_blank" rel="noreferrer" className="text-xs text-gold underline">Doc {i + 1}</a>)}
                      </div>}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => act('approve', o.office_id)} className="bg-online text-white" data-testid={`approve-${o.office_id}`}><CheckCircle2 className="w-4 h-4 me-1" />{t('admin.approve')}</Button>
                    <Button size="sm" variant="outline" onClick={() => { const r = prompt('Reason?'); if (r) act('reject', o.office_id, r); }} data-testid={`reject-${o.office_id}`}><XCircle className="w-4 h-4 me-1" />{t('admin.reject')}</Button>
                  </div>
                </div>
              </div>
            ))}
        </TabsContent>

        <TabsContent value="offices" className="mt-4 space-y-2">
          {offices.map(o => (
            <div key={o.office_id} className="bg-card border border-border rounded-xl p-4 flex justify-between items-center" data-testid={`office-row-${o.office_id}`}>
              <div>
                <div className="font-medium">{o.name}</div>
                <div className="text-xs text-muted-foreground">{o.status} · {o.city || o.governorate}</div>
              </div>
              {o.status === 'approved' && <Button size="sm" variant="outline" onClick={() => act('suspend', o.office_id)} data-testid={`suspend-${o.office_id}`}>{t('admin.suspend')}</Button>}
            </div>
          ))}
        </TabsContent>

        <TabsContent value="users" className="mt-4 space-y-2">
          {users.map(u => (
            <div key={u.user_id} className="bg-card border border-border rounded-xl p-4 flex justify-between items-center" data-testid={`user-row-${u.user_id}`}>
              <div>
                <div className="font-medium">{u.name}</div>
                <div className="text-xs text-muted-foreground">{u.email} · {u.role} · {u.status}</div>
              </div>
              {u.status !== 'banned' && u.role !== 'admin' && <Button size="sm" variant="outline" onClick={() => act('ban', u.user_id)} data-testid={`ban-${u.user_id}`}><Ban className="w-4 h-4 me-1" />{t('admin.ban')}</Button>}
            </div>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
