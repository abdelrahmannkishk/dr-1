import React from 'react';
import { Clock, Tv, GraduationCap } from 'lucide-react';

export default function WhyJoin() {
  const cards = [
    {
      icon: <Clock className="w-8 h-8 text-egypt-royalGold" />,
      title: 'وفر وقتك وروق مزاجك',
      desc: 'مش محتاج تنزل وتضيع وقتك في المواصلات. حصتك معاك في أي مكان ووقت، تقدر تذاكر بمزاج رايق وتحت التكييف.',
      bgPattern: '👑'
    },
    {
      icon: <Tv className="w-8 h-8 text-egypt-royalGold" />,
      title: 'أتفرج كتير زي ما تحب',
      desc: 'الفيديو تقدر تعيده وتزيده 100 مرة لغاية ما الفكرة تثبت في دماغك، من غير ملل ولا حرج مع شروح تفاعلية ممتازة.',
      bgPattern: '👁️'
    },
    {
      icon: <GraduationCap className="w-8 h-8 text-egypt-royalGold" />,
      title: 'إمتحانات بشكل مستمر',
      desc: 'تقييم دوري بعد كل حصة واختبارات شهرية شاملة بتصلح تلقائياً وبتديك تقرير بمستوى أدائك وأخطائك.',
      bgPattern: '📜'
    }
  ];

  return (
    <section id="why-join" className="py-20 bg-egypt-bg relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-black font-cairo mb-4 relative inline-block">
            ليه تشترك معانا في المنصة؟
            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-24 h-1 bg-egypt-gold rounded-full"></span>
          </h2>
          <p className="text-gray-600 font-tajawal text-lg mt-4">
            بنقدملك تجربة تعليمية متكاملة تدمج بين هيبة التاريخ وعظمة الجغرافيا مع أحدث التكنولوجيات التعليمية.
          </p>
        </div>

        {/* Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {cards.map((card, idx) => (
            <div
              key={idx}
              className="glass-card bg-white p-8 rounded-[30px] shadow-md hover:shadow-xl border border-egypt-gold/25 hover:border-egypt-gold hover:-translate-y-2 transform transition-all duration-300 relative overflow-hidden group"
            >
              {/* Background Egyptian glyph watermark */}
              <div className="absolute -bottom-8 -left-8 text-7xl opacity-[0.03] select-none group-hover:scale-125 transition-transform duration-300">
                {card.bgPattern}
              </div>

              {/* Icon Container */}
              <div className="w-16 h-16 rounded-2xl bg-egypt-darkGreen/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-200 border-2 border-egypt-gold/20">
                {card.icon}
              </div>

              <h3 className="text-xl font-bold font-cairo text-egypt-darkGreen mb-4">
                {card.title}
              </h3>
              
              <p className="text-gray-600 font-tajawal leading-relaxed text-sm">
                {card.desc}
              </p>
              
              {/* Bottom Gold Accent Bar */}
              <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-gradient-to-r from-egypt-gold to-egypt-royalGold scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-right"></div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
