import React from 'react';
import { Award, Landmark, BookOpen } from 'lucide-react';

export default function EducationalSystems() {
  const systems = [
    {
      icon: <Award className="w-8 h-8 text-egypt-royalGold" />,
      title: 'البكالوريا المصرية',
      subtitle: 'الشعبة الأدبية والأسئلة الحديثة',
      desc: 'شرح متكامل لخرائط الجغرافيا وتفاصيل فصول التاريخ، مع تدريب مكثف على نواتج التعلم وأسئلة الفهم والربط وحل أسئلة حصص مصر ومنصات الوزارة السابقة.',
      accent: 'border-egypt-gold'
    },
    {
      icon: <Landmark className="w-8 h-8 text-egypt-royalGold" />,
      title: 'الأزهر الشريف',
      subtitle: 'مناهج الأزهر والأسئلة المقالية',
      desc: 'شرح مخصص يتوافق مع طبيعة امتحانات الثانوية الأزهرية، مع التركيز على الأسئلة المقالية، المقارنات، والتعليلات التاريخية وحفظ خرائط القارات بشكل تقليدي ومنظم.',
      accent: 'border-egypt-sand'
    },
    {
      icon: <BookOpen className="w-8 h-8 text-egypt-royalGold" />,
      title: 'البكالورية المصرية الدولية',
      subtitle: 'نظام المدارس الدولية والتحليل الجغرافي',
      desc: 'تحليل معمق للمصادر التاريخية ومراجعات جغرافية شاملة تعزز الفهم الجيوسياسي لطلاب الأنظمة الدولية والشهادات المعادلة بمستويات تفوق عالية.',
      accent: 'border-egypt-blue'
    }
  ];

  return (
    <section id="systems" className="py-20 bg-egypt-bg relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Title */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-black font-cairo mb-4 relative inline-block">
            اختر نظامك التعليمي وابدأ تفوقك
            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-24 h-1 bg-egypt-gold rounded-full"></span>
          </h2>
          <p className="text-gray-600 font-tajawal text-lg mt-4">
            نوفر محتوى تعليمي متخصص لكل نظام دراسي بمناهج مطابقة بنسبة 100% لآخر التحديثات الوزارية.
          </p>
        </div>

        {/* System Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {systems.map((sys, idx) => (
            <div
              key={idx}
              className={`bg-white rounded-[35px] shadow-sm hover:shadow-xl border-t-8 ${sys.accent} p-8 hover:-translate-y-2 transform transition-all duration-300 relative group overflow-hidden border-x border-b border-gray-100`}
            >
              {/* Inner glow effect */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-egypt-gold/5 rounded-full blur-xl pointer-events-none group-hover:bg-egypt-gold/10 transition-all duration-300"></div>

              {/* Icon */}
              <div className="w-16 h-16 rounded-3xl bg-egypt-darkGreen/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-200">
                {sys.icon}
              </div>

              {/* Header */}
              <h3 className="text-2xl font-black font-cairo text-egypt-darkGreen mb-1">
                {sys.title}
              </h3>
              <span className="block text-xs font-bold text-egypt-gold font-tajawal mb-4">
                {sys.subtitle}
              </span>

              {/* Description */}
              <p className="text-gray-600 font-tajawal text-sm leading-relaxed mb-6">
                {sys.desc}
              </p>

              {/* Learn More Decorator */}
              <div className="flex items-center gap-1.5 text-egypt-darkGreen font-cairo text-xs font-bold opacity-75 group-hover:opacity-100 group-hover:text-egypt-gold transition-colors duration-200">
                <span>تصفح المحتوى المتاح</span>
                <span className="text-[10px] transform group-hover:-translate-x-1 transition-transform">◀</span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
