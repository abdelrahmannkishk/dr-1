import React from 'react';

export default function Footer() {
  return (
    <footer className="bg-egypt-darkGreen text-white border-t-4 border-egypt-gold relative pt-16 pb-8 overflow-hidden">
      {/* Egyptian Pattern Background */}
      <div className="egyptian-pattern opacity-5"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12 text-right">
          
          {/* Logo & Branding */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full border-2 border-egypt-gold flex items-center justify-center bg-egypt-green text-egypt-royalGold text-2xl font-bold shadow-lg">
                🏛️
              </div>
              <div>
                <span className="block font-cairo text-lg font-black text-egypt-royalGold">منصة الأستاذ محمد علي</span>
                <span className="block font-tajawal text-xs text-egypt-lightGold">بوابتك للتفوق والدرجة النهائية</span>
              </div>
            </div>
            <p className="text-gray-300 font-tajawal text-xs leading-relaxed max-w-sm">
              نسعى لتقديم أفضل تجربة تعليمية لطلابنا في مادة التاريخ والجغرافيا للثانوية العامة والأزهر باستخدام أحدث وسائل التكنولوجيا التفاعلية والخرائط الذهنية.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-cairo font-bold text-sm text-egypt-royalGold mb-4">روابط سريعة</h4>
            <ul className="space-y-2 text-xs font-tajawal">
              <li><a href="#hero" className="text-gray-300 hover:text-white">الرئيسية</a></li>
              <li><a href="#why-join" className="text-gray-300 hover:text-white">ليه تشترك معانا؟</a></li>
              <li><a href="#plans" className="text-gray-300 hover:text-white">خطط الاشتراك</a></li>
              <li><a href="#leaderboard" className="text-gray-300 hover:text-white">لوحة الشرف</a></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-cairo font-bold text-sm text-egypt-royalGold mb-4">الدعم الفني</h4>
            <ul className="space-y-2 text-xs font-tajawal">
              <li className="text-gray-300">الواتساب: 201550908118+</li>
              <li className="text-gray-300">ساعات العمل: 9 ص - 9 م</li>
              <li><a href="https://wa.me/201550908118" target="_blank" rel="noreferrer" className="text-egypt-lightGold hover:underline">تواصل فوري الآن 💬</a></li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="border-t border-egypt-green/50 pt-8 flex flex-col sm:flex-row justify-between items-center text-center sm:text-right gap-4">
          <p className="text-xs text-gray-400 font-tajawal">
            © 2026 منصة م/ محمد علي. جميع الحقوق محفوظة. تم التطوير بأيادي فرعونية ذهبية 👑
          </p>

          {/* Social Icons row */}
          <div className="flex items-center gap-3">
            {/* YouTube */}
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noreferrer"
              className="w-9 h-9 rounded-full bg-egypt-green hover:bg-egypt-gold text-egypt-royalGold hover:text-egypt-darkGreen flex items-center justify-center border border-egypt-gold/30 transition-all shadow fill-current"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M23.498 6.163a3.003 3.003 0 0 0-2.11-2.108C19.517 3.545 12 3.545 12 3.545s-7.516 0-9.387.51a3.003 3.003 0 0 0-2.11 2.108C0 8.033 0 12 0 12s0 3.967.502 5.837a3.003 3.003 0 0 0 2.11 2.108c1.87.51 9.387.51 9.387.51s7.517 0 9.387-.51a3.003 3.003 0 0 0 2.11-2.108C24 15.967 24 12 24 12s0-3.967-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
              </svg>
            </a>
            {/* Facebook */}
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              className="w-9 h-9 rounded-full bg-egypt-green hover:bg-egypt-gold text-egypt-royalGold hover:text-egypt-darkGreen flex items-center justify-center border border-egypt-gold/30 transition-all shadow fill-current"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            </a>
            {/* Instagram */}
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="w-9 h-9 rounded-full bg-egypt-green hover:bg-egypt-gold text-egypt-royalGold hover:text-egypt-darkGreen flex items-center justify-center border border-egypt-gold/30 transition-all shadow fill-current"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
              </svg>
            </a>
          </div>
        </div>

      </div>
    </footer>
  );
}
