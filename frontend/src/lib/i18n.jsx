import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

const dict = {
  ar: {
    app_name: 'سيريا 14',
    tagline: 'افتح باب إقامتك المثالية',
    nav: { home: 'الرئيسية', properties: 'العقارات', offices: 'المكاتب', favorites: 'المفضلة', dashboard: 'لوحة التحكم', admin: 'الإدارة', login: 'تسجيل الدخول', logout: 'تسجيل الخروج', profile: 'حسابي', register_office: 'سجّل مكتبك' },
    hero: { title: 'افتح باب إقامتك المثالية', subtitle: 'منصة العقارات الذكية في سوريا — مكاتب موثقة، عقارات متميزة، تجربة فاخرة', search_placeholder: 'ابحث عن مدينة، حي، أو نوع العقار...', search_button: 'بحث', advanced: 'بحث متقدم' },
    filters: { type: 'نوع العقار', purpose: 'الغرض', governorate: 'المحافظة', city: 'المدينة', area: 'المنطقة', price: 'السعر', price_from: 'السعر من', price_to: 'السعر إلى', size_from: 'المساحة من', size_to: 'المساحة إلى', bedrooms: 'غرف النوم', bathrooms: 'الحمامات', featured_only: 'العقارات المميزة فقط', any: 'أي', clear: 'مسح', apply: 'تطبيق' },
    property: { sale: 'للبيع', rent: 'للإيجار', featured: 'مميّز', new: 'جديد', sold: 'مُباع', rented: 'مؤجّر', bedrooms: 'غرف', bathrooms: 'حمام', size: 'م²', floor: 'الطابق', furnished: 'مفروش', parking: 'موقف', balcony: 'بلكون', garden: 'حديقة', pool: 'مسبح', view_details: 'عرض التفاصيل', contact: 'اتصل', whatsapp: 'واتساب', share: 'مشاركة', save: 'حفظ', saved: 'محفوظ', similar: 'عقارات مشابهة', no_results: 'لا توجد نتائج', views: 'مشاهدة' },
    home: { featured: 'العقارات المميزة', recent: 'أحدث العقارات', categories: 'تصفّح حسب النوع', offices_premium: 'مكاتب موثوقة', stats_props: 'عقار', stats_offices: 'مكتب', stats_cities: 'محافظة', stats_clients: 'عميل سعيد', cta_title: 'هل أنت مكتب عقاري؟', cta_sub: 'انضمّ إلى منصتنا واعرض عقاراتك أمام آلاف الباحثين', cta_btn: 'سجّل مكتبك الآن', testimonials: 'آراء عملائنا' },
    auth: { login_title: 'تسجيل الدخول إلى SYRIA14', login_sub: 'سجّل دخولك بحساب جوجل للوصول إلى المفضلة، إدارة العقارات والمزيد', google_signin: 'متابعة عبر جوجل', or: 'أو', new_office: 'مكتب عقاري؟ سجّل هنا' },
    office: { register_title: 'تسجيل مكتب عقاري', name: 'اسم المكتب', phone: 'الهاتف', whatsapp: 'واتساب', email: 'البريد', city: 'المدينة', governorate: 'المحافظة', address: 'العنوان', description: 'وصف المكتب', logo: 'شعار المكتب', licenses: 'وثائق التراخيص', upload: 'رفع', submit: 'إرسال للمراجعة', pending: 'مكتبك قيد المراجعة', pending_sub: 'سيتمكّن مكتبك من نشر العقارات بمجرد موافقة الإدارة', online: 'متصل الآن', welcome: 'مرحباً بك' },
    dashboard: { overview: 'نظرة عامة', properties: 'العقارات', add_property: 'إضافة عقار', analytics: 'الإحصائيات', messages: 'الرسائل', inquiries: 'طلبات التواصل', notifications: 'الإشعارات', favorites: 'المفضلة', profile: 'الملف الشخصي', settings: 'الإعدادات', total_properties: 'إجمالي العقارات', total_views: 'إجمالي المشاهدات', total_inquiries: 'إجمالي الطلبات', featured: 'مميّز' },
    admin: { title: 'لوحة الإدارة', pending_offices: 'مكاتب قيد المراجعة', all_offices: 'كل المكاتب', users: 'المستخدمون', stats: 'إحصائيات المنصة', approve: 'موافقة', reject: 'رفض', suspend: 'تعليق', ban: 'حظر', total_users: 'المستخدمون', total_offices: 'المكاتب', total_properties: 'العقارات', total_inquiries: 'الطلبات' },
    common: { back: 'رجوع', loading: 'جارٍ التحميل...', empty: 'لا يوجد بيانات', save: 'حفظ', cancel: 'إلغاء', edit: 'تعديل', delete: 'حذف', confirm: 'تأكيد', search: 'بحث', view_all: 'عرض الكل', share: 'مشاركة', sort: 'ترتيب', newest: 'الأحدث', price_low: 'الأرخص', price_high: 'الأغلى', drag_drop: 'اسحب الملفات هنا أو اختر' },
  },
  en: {
    app_name: 'SYRIA14',
    tagline: 'Unlock Your Perfect Stay',
    nav: { home: 'Home', properties: 'Properties', offices: 'Offices', favorites: 'Favorites', dashboard: 'Dashboard', admin: 'Admin', login: 'Sign in', logout: 'Sign out', profile: 'Profile', register_office: 'List Your Office' },
    hero: { title: 'Unlock Your Perfect Stay', subtitle: 'Syria\'s smart real estate platform — verified offices, premium listings, a luxury experience', search_placeholder: 'Search by city, neighborhood, or type...', search_button: 'Search', advanced: 'Advanced search' },
    filters: { type: 'Property type', purpose: 'Purpose', governorate: 'Governorate', city: 'City', area: 'Area', price: 'Price', price_from: 'Min price', price_to: 'Max price', size_from: 'Min size', size_to: 'Max size', bedrooms: 'Bedrooms', bathrooms: 'Bathrooms', featured_only: 'Featured only', any: 'Any', clear: 'Clear', apply: 'Apply' },
    property: { sale: 'For sale', rent: 'For rent', featured: 'Featured', new: 'New', sold: 'Sold', rented: 'Rented', bedrooms: 'Beds', bathrooms: 'Baths', size: 'm²', floor: 'Floor', furnished: 'Furnished', parking: 'Parking', balcony: 'Balcony', garden: 'Garden', pool: 'Pool', view_details: 'View details', contact: 'Contact', whatsapp: 'WhatsApp', share: 'Share', save: 'Save', saved: 'Saved', similar: 'Similar properties', no_results: 'No results found', views: 'views' },
    home: { featured: 'Featured properties', recent: 'Recently added', categories: 'Browse by type', offices_premium: 'Trusted offices', stats_props: 'Properties', stats_offices: 'Offices', stats_cities: 'Governorates', stats_clients: 'Happy clients', cta_title: 'Are you a real estate office?', cta_sub: 'Join our platform and showcase your listings to thousands of buyers', cta_btn: 'Register your office', testimonials: 'What our clients say' },
    auth: { login_title: 'Sign in to SYRIA14', login_sub: 'Sign in with Google to access favorites, manage listings, and more', google_signin: 'Continue with Google', or: 'or', new_office: 'Real estate office? Register here' },
    office: { register_title: 'Register Real Estate Office', name: 'Office name', phone: 'Phone', whatsapp: 'WhatsApp', email: 'Email', city: 'City', governorate: 'Governorate', address: 'Address', description: 'Description', logo: 'Office logo', licenses: 'License documents', upload: 'Upload', submit: 'Submit for review', pending: 'Your office is under review', pending_sub: 'You\'ll be able to publish listings once approved', online: 'Online now', welcome: 'Welcome' },
    dashboard: { overview: 'Overview', properties: 'Properties', add_property: 'Add property', analytics: 'Analytics', messages: 'Messages', inquiries: 'Inquiries', notifications: 'Notifications', favorites: 'Favorites', profile: 'Profile', settings: 'Settings', total_properties: 'Total properties', total_views: 'Total views', total_inquiries: 'Total inquiries', featured: 'Featured' },
    admin: { title: 'Admin Dashboard', pending_offices: 'Pending offices', all_offices: 'All offices', users: 'Users', stats: 'Platform stats', approve: 'Approve', reject: 'Reject', suspend: 'Suspend', ban: 'Ban', total_users: 'Users', total_offices: 'Offices', total_properties: 'Properties', total_inquiries: 'Inquiries' },
    common: { back: 'Back', loading: 'Loading...', empty: 'No data', save: 'Save', cancel: 'Cancel', edit: 'Edit', delete: 'Delete', confirm: 'Confirm', search: 'Search', view_all: 'View all', share: 'Share', sort: 'Sort', newest: 'Newest', price_low: 'Lowest price', price_high: 'Highest price', drag_drop: 'Drag files here or click to upload' },
  },
};

const I18nCtx = createContext({ lang: 'ar', setLang: () => {}, t: (k) => k, dir: 'rtl' });

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(() => localStorage.getItem('syria14_lang') || 'ar');
  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  const setLang = useCallback((l) => {
    setLangState(l);
    localStorage.setItem('syria14_lang', l);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  const t = useCallback((path) => {
    const parts = path.split('.');
    let cur = dict[lang];
    for (const p of parts) {
      if (cur && p in cur) cur = cur[p];
      else return path;
    }
    return cur;
  }, [lang]);

  const localize = useCallback((item) => item ? item[lang] || item.en || item.ar : '', [lang]);

  return <I18nCtx.Provider value={{ lang, setLang, t, dir, localize }}>{children}</I18nCtx.Provider>;
}

export const useI18n = () => useContext(I18nCtx);
