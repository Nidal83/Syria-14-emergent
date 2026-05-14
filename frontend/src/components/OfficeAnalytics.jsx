import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, CartesianGrid, Legend } from 'recharts';
import { PROPERTY_TYPES, PURPOSES } from '../lib/constants';
import { useI18n } from '../lib/i18n';

const COLORS = ['#C5A059', '#D4AF37', '#2D2D2D', '#10B981', '#8B7355', '#A3A3A3', '#525252', '#E5C870'];

export default function OfficeAnalytics({ properties = [] }) {
  const { t, lang, localize } = useI18n();

  const byType = useMemo(() => {
    const m = {};
    properties.forEach(p => { m[p.property_type] = (m[p.property_type] || 0) + 1; });
    return Object.entries(m).map(([k, v]) => {
      const def = PROPERTY_TYPES.find(t => t.id === k);
      return { name: def ? localize(def) : k, value: v };
    });
  }, [properties, localize]);

  const byPurpose = useMemo(() => {
    const m = {};
    properties.forEach(p => { m[p.purpose] = (m[p.purpose] || 0) + 1; });
    return Object.entries(m).map(([k, v]) => {
      const def = PURPOSES.find(t => t.id === k);
      return { name: def ? localize(def) : k, value: v };
    });
  }, [properties, localize]);

  const topViewed = useMemo(() => {
    return [...properties].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 5)
      .map(p => ({ name: p.title.length > 18 ? p.title.slice(0, 18) + '…' : p.title, views: p.views || 0 }));
  }, [properties]);

  if (properties.length === 0) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-8" data-testid="office-analytics">
      <div className="bg-card border border-border rounded-2xl p-5" data-testid="chart-by-type">
        <h3 className="font-semibold text-sm mb-1">{lang === 'ar' ? 'العقارات حسب النوع' : 'Properties by type'}</h3>
        <p className="text-xs text-muted-foreground mb-4">{lang === 'ar' ? 'توزيع محفظتك' : 'Portfolio breakdown'}</p>
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <Pie data={byType} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={48} paddingAngle={2}>
              {byType.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-card border border-border rounded-2xl p-5" data-testid="chart-by-purpose">
        <h3 className="font-semibold text-sm mb-1">{lang === 'ar' ? 'بيع مقابل إيجار' : 'Sale vs rent'}</h3>
        <p className="text-xs text-muted-foreground mb-4">{lang === 'ar' ? 'حسب الغرض' : 'By purpose'}</p>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={byPurpose}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
            <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} allowDecimals={false} />
            <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }} />
            <Bar dataKey="value" fill="hsl(var(--gold))" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {topViewed.length > 0 && (
        <div className="bg-card border border-border rounded-2xl p-5 lg:col-span-2" data-testid="chart-top-viewed">
          <h3 className="font-semibold text-sm mb-1">{lang === 'ar' ? 'الأكثر مشاهدة' : 'Most viewed properties'}</h3>
          <p className="text-xs text-muted-foreground mb-4">{lang === 'ar' ? 'أعلى 5 عقارات' : 'Top 5 listings'}</p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={topViewed} layout="vertical" margin={{ left: 100 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis type="number" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} allowDecimals={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} width={100} />
              <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }} />
              <Bar dataKey="views" fill="hsl(var(--gold))" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
