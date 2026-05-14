import React, { useEffect, useState, useCallback } from 'react';
import { Bell, CheckCircle2 } from 'lucide-react';
import { http } from '../lib/api';
import { useI18n } from '../lib/i18n';
import { useAuth } from '../lib/auth';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Button } from './ui/button';

export default function NotificationsBell() {
  const { lang, t } = useI18n();
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);

  const fetchNotifs = useCallback(async () => {
    try {
      const { data } = await http.get('/notifications');
      setItems(data.items || []);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    if (!user) return;
    fetchNotifs();
    const id = setInterval(fetchNotifs, 30000); // poll every 30s
    return () => clearInterval(id);
  }, [user, fetchNotifs]);

  const unread = items.filter(n => !n.read).length;

  const markAll = async () => {
    await Promise.all(items.filter(n => !n.read).map(n => http.post(`/notifications/${n.notification_id}/read`).catch(() => {})));
    fetchNotifs();
  };

  const fmtDate = (d) => {
    if (!d) return '';
    try { return new Date(d).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }); }
    catch { return ''; }
  };

  if (!user) return null;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" data-testid="notifications-bell" aria-label="Notifications">
          <Bell className="w-4 h-4" />
          {unread > 0 && (
            <span className="absolute top-1 end-1 min-w-[16px] h-4 px-1 rounded-full bg-gold text-white text-[10px] font-bold flex items-center justify-center" data-testid="notif-count">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 sm:w-96 p-0" data-testid="notif-panel">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h3 className="font-semibold text-sm">{t('dashboard.notifications')}</h3>
          {unread > 0 && (
            <button onClick={markAll} className="text-xs text-gold hover:underline" data-testid="mark-all-read">
              {lang === 'ar' ? 'تعليم الكل كمقروء' : 'Mark all read'}
            </button>
          )}
        </div>
        <div className="max-h-96 overflow-y-auto">
          {items.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground" data-testid="notif-empty">
              <Bell className="w-8 h-8 mx-auto mb-2 opacity-40" />
              {lang === 'ar' ? 'لا توجد إشعارات' : 'No notifications yet'}
            </div>
          ) : items.map(n => (
            <div key={n.notification_id} data-testid={`notif-${n.notification_id}`}
              className={`px-4 py-3 border-b border-border last:border-b-0 ${!n.read ? 'bg-gold/5' : ''}`}>
              <div className="flex items-start gap-2">
                <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${!n.read ? 'bg-gold' : 'bg-transparent'}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground">{n.message}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">{fmtDate(n.created_at)}</p>
                </div>
                {n.read && <CheckCircle2 className="w-3.5 h-3.5 text-muted-foreground mt-1" />}
              </div>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
