import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Building2, ArrowRight, ShieldCheck, FileCheck2, Heart } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { useAuth } from '../lib/auth';
import Logo from '../components/Logo';
import BackButton from '../components/BackButton';

export default function Register() {
  const { t, lang, dir } = useI18n();
  const { user } = useAuth();
  const nav = useNavigate();
  const Arrow = ArrowRight;

  const startGoogle = (intent) => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    if (intent) sessionStorage.setItem('post_login_redirect', intent);
    const redirectUrl = window.location.origin + '/auth/callback';
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  const goOffice = () => {
    if (user) nav('/office/register');
    else startGoogle('/office/register');
  };

  const goUser = () => {
    if (user) nav('/');
    else startGoogle('/');
  };

  const userBenefits = lang === 'ar'
    ? ['تصفّح آلاف العقارات', 'احفظ مفضلاتك', 'تواصل مباشر مع المكاتب']
    : ['Browse thousands of listings', 'Save your favorites', 'Direct contact with offices'];
  const officeBenefits = lang === 'ar'
    ? ['اعرض عقاراتك أمام آلاف الباحثين', 'لوحة تحكم احترافية', 'إدارة الطلبات والتواصل']
    : ['Showcase to thousands of buyers', 'Professional dashboard', 'Manage inquiries & contacts'];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background" dir={dir} data-testid="register-page">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <BackButton to="/" />
        <div className="text-center mb-12">
          <div className="inline-block mb-6"><Logo size={56} /></div>
          <p className="text-[11px] uppercase tracking-[0.4em] text-gold mb-3">SYRIA · 14</p>
          <h1 className="text-4xl sm:text-5xl font-light tracking-tight mb-3">
            {lang === 'ar' ? 'انضم إلى منصّتنا' : 'Join the platform'}
          </h1>
          <p className="text-base text-muted-foreground max-w-xl mx-auto">
            {lang === 'ar' ? 'اختر نوع الحساب المناسب لك للبدء' : 'Choose the type of account that fits you'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* USER CARD */}
          <button
            onClick={goUser}
            data-testid="register-as-user"
            className="group relative bg-card border border-border rounded-3xl p-8 sm:p-10 text-start hover:border-gold hover:-translate-y-1 hover:shadow-2xl transition-all overflow-hidden"
          >
            <div className="absolute -top-12 -end-12 w-48 h-48 rounded-full bg-gold/5 group-hover:bg-gold/10 transition-colors" />
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-gold/10 flex items-center justify-center mb-6">
                <User className="w-7 h-7 text-gold" />
              </div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mb-2">
                {lang === 'ar' ? 'الخيار الأول' : 'Option one'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-light mb-2">
                {lang === 'ar' ? 'مستخدم عادي' : 'Regular user'}
              </h2>
              <p className="text-sm text-muted-foreground mb-6">
                {lang === 'ar' ? 'للباحثين عن عقار للشراء أو الإيجار' : 'For people looking to buy or rent a property'}
              </p>
              <ul className="space-y-2 mb-8">
                {userBenefits.map((b, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-foreground">
                    <Heart className="w-4 h-4 text-gold" /> {b}
                  </li>
                ))}
              </ul>
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-gold group-hover:gap-3 transition-all">
                {lang === 'ar' ? 'تسجيل عبر جوجل' : 'Continue with Google'}
                <Arrow className="w-4 h-4 rtl:rotate-180" />
              </div>
            </div>
          </button>

          {/* OFFICE CARD */}
          <button
            onClick={goOffice}
            data-testid="register-as-office"
            className="group relative bg-[hsl(var(--charcoal))] text-white rounded-3xl p-8 sm:p-10 text-start hover:-translate-y-1 hover:shadow-2xl transition-all overflow-hidden"
          >
            <div className="absolute inset-0 opacity-20 hero-grid" />
            <div className="absolute -bottom-12 -start-12 w-48 h-48 rounded-full bg-gold/20 group-hover:bg-gold/30 transition-colors" />
            <div className="relative">
              <div className="flex items-center justify-between mb-6">
                <div className="w-16 h-16 rounded-2xl bg-gold flex items-center justify-center">
                  <Building2 className="w-7 h-7 text-[hsl(var(--charcoal))]" />
                </div>
                <span className="text-[10px] uppercase tracking-[0.3em] bg-gold/20 text-gold px-3 py-1.5 rounded-full">
                  {lang === 'ar' ? 'يتطلب موافقة' : 'Approval required'}
                </span>
              </div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-gold mb-2">
                {lang === 'ar' ? 'الخيار الثاني' : 'Option two'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-light mb-2">
                {lang === 'ar' ? 'مكتب عقاري' : 'Real estate office'}
              </h2>
              <p className="text-sm text-white/70 mb-6">
                {lang === 'ar' ? 'لأصحاب المكاتب العقارية الراغبين بعرض عقاراتهم' : 'For real estate offices listing their properties'}
              </p>
              <ul className="space-y-2 mb-8">
                {officeBenefits.map((b, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <FileCheck2 className="w-4 h-4 text-gold" /> {b}
                  </li>
                ))}
              </ul>
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-gold group-hover:gap-3 transition-all">
                {lang === 'ar' ? 'ابدأ تسجيل المكتب' : 'Start office registration'}
                <Arrow className="w-4 h-4 rtl:rotate-180" />
              </div>
            </div>
          </button>
        </div>

        <div className="mt-10 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="w-4 h-4 text-gold" />
          {lang === 'ar' ? 'تسجيل آمن عبر جوجل · بياناتك محمية' : 'Secure Google sign-in · Your data is protected'}
        </div>
      </div>
    </div>
  );
}
