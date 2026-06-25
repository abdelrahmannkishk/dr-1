import React from 'react';
import teacherPhoto from '../assets/images/teacher-photo.png';

export default function Hero({ onOpenPortal }) {
  return (
    <section id="hero" className="relative overflow-hidden bg-[#f5f7f2]" dir="rtl">

      {/* Decorative background shapes */}
      <div className="absolute top-[-100px] right-[-100px] w-[500px] h-[500px] bg-[#536a40] opacity-[0.06] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-60px] left-[8%] w-[320px] h-[320px] bg-[#536a40] opacity-[0.08] rounded-[30%] rotate-45 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-24">
        <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24">

          {/* ===== LEFT: Content ===== */}
          <div className="flex-[1.3] flex flex-col items-start text-right w-full order-2 lg:order-1">

            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-[#536a40]/10 border border-[#536a40]/25 text-[#536a40] px-5 py-2 rounded-full text-sm font-bold font-cairo mb-7">
              🏛️ رحلتك من عصر الفراعنة إلى العالم الحديث
            </div>

            {/* Title */}
            <h1 className="text-4xl sm:text-5xl lg:text-[58px] font-black text-[#1e2617] font-cairo leading-tight mb-7">
              جاهز تكمّل تفوّقك في{' '}
              <br />
              <span className="text-[#536a40]">التاريخ والجغرافيا؟</span>
            </h1>

            {/* Description */}
            <p className="text-[#6b7280] text-lg leading-relaxed max-w-2xl mb-10 font-tajawal">
              انضم لمنصة <strong className="text-[#384929]">الأستاذ محمد علي</strong> وابدأ رحلة تعليمية استثنائية تؤهلك للحصول على الدرجة النهائية في الثانوية العامة والأزهر بأساليب شيقة وخرائط تفاعلية مبهرة.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mb-12 w-full sm:w-auto">
              <button
                onClick={onOpenPortal}
                className="bg-[#536a40] hover:bg-[#384929] text-white font-cairo font-black text-lg px-10 py-4 rounded-2xl transform hover:-translate-y-1 transition-all duration-300 shadow-xl shadow-[#536a40]/30 border border-[#536a40]"
              >
                سجل معانا الآن 🚀
              </button>
              <a
                href="#plans"
                className="bg-white hover:bg-[#f5f7f2] text-[#536a40] border-2 border-[#536a40]/30 font-cairo font-bold text-lg px-10 py-4 rounded-2xl transition duration-200 text-center"
              >
                خطط الاشتراك
              </a>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-6 bg-white border border-[#536a40]/10 rounded-3xl p-6 shadow-lg w-full max-w-lg">
              <div className="text-center">
                <span className="block text-3xl font-black text-[#536a40] font-cairo">+10k</span>
                <span className="text-xs text-[#6b7280] font-tajawal font-bold">طالب متفوق</span>
              </div>
              <div className="text-center border-x border-[#536a40]/15">
                <span className="block text-3xl font-black text-[#536a40] font-cairo">99.4%</span>
                <span className="text-xs text-[#6b7280] font-tajawal font-bold">نسبة النجاح</span>
              </div>
              <div className="text-center">
                <span className="block text-3xl font-black text-[#536a40] font-cairo">+15</span>
                <span className="text-xs text-[#6b7280] font-tajawal font-bold">عام خبرة</span>
              </div>
            </div>
          </div>

          {/* ===== RIGHT: Teacher Photo ===== */}
          <div className="flex-1 flex justify-center items-center order-1 lg:order-2">
            <div className="relative w-full max-w-[430px]">

              {/* Green backdrop */}
              <div className="absolute top-5 right-[-20px] w-full h-full bg-[#536a40] rounded-[40px] z-0" />

              {/* Teacher image card */}
              <div className="relative z-10 bg-white rounded-[40px] border-[8px] border-white shadow-2xl overflow-hidden animate-[float_6s_ease-in-out_infinite]">
                <img
                  src={teacherPhoto}
                  alt="الأستاذ محمد علي - مدرس التاريخ والجغرافيا"
                  className="w-full h-auto object-cover block"
                  style={{ minHeight: '380px', objectPosition: 'center top' }}
                />
              </div>

              {/* Floating stats card (bottom left) */}
              <div className="absolute bottom-[-20px] left-[-20px] z-20 bg-white rounded-2xl shadow-xl border border-[#536a40]/10 px-5 py-3 flex items-center gap-3">
                <div className="w-10 h-10 bg-[#536a40]/10 rounded-xl flex items-center justify-center text-xl">
                  🏆
                </div>
                <div>
                  <span className="block text-xs text-[#6b7280] font-bold">أعلى نسبة نجاح</span>
                  <span className="block text-lg font-black text-[#536a40] font-cairo">99.4%</span>
                </div>
              </div>

              {/* Floating badge (top left) */}
              <div className="absolute top-[-15px] left-[-15px] z-20 bg-[#536a40] text-white rounded-2xl shadow-lg px-4 py-2 text-center">
                <span className="block text-xs font-bold opacity-80">منذ</span>
                <span className="block text-xl font-black font-cairo">+15 سنة</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Scroll Down */}
      <div className="flex justify-center pb-8">
        <a href="#why-join" className="flex flex-col items-center gap-1 text-[#536a40]/60 hover:text-[#536a40] transition animate-bounce">
          <span className="text-xs font-cairo font-semibold">اسحب للأسفل</span>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </a>
      </div>

      <style>{`
        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-12px); }
          100% { transform: translateY(0px); }
        }
      `}</style>
    </section>
  );
}
