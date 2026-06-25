import React, { useState } from 'react';
import { Calendar, User, Eye, BookOpen } from 'lucide-react';

export default function Timeline() {
  const [activeEpoch, setActiveEpoch] = useState('new');

  const epochs = [
    {
      id: 'old',
      title: 'عصر بناة الأهرام (الدولة القديمة)',
      period: 'الأسرات 3 - 6 (ق.م 2700 - 2200)',
      icon: '🏛️',
      summary: 'عصر تميز بالاستقرار والأمن التام، مما سمح للفراعنة مثل خوفو وخفرع ومنقرع ببناء الصروح الهرمية العملاقة لتخليد أسمائهم وإيمانهم بعقيدة البعث والخلود.',
      note: 'مفتاح الامتحان: تميز هذا العصر بالمركزية المطلقة للملكية وقوة الإدارة المركزية وتطور العلوم الهندسية والفلكية بشكل مذهل.',
      color: 'border-egypt-sand'
    },
    {
      id: 'middle',
      title: 'عصر الرخاء الاقتصادي (الدولة الوسطى)',
      period: 'الأسرات 11 - 12 (ق.م 2000 - 1775)',
      icon: '🌾',
      summary: 'عصر اهتم فيه الملوك مثل أمنمحات الثالث وسنوسرت الثالث بالمشروعات الاقتصادية الكبرى كقناة سيزوستريس وسد اللاهون لزيادة المساحات المزروعة وتنشيط التجارة.',
      note: 'مفتاح الامتحان: السمة الغالبة على هذا العصر هي توجيه الجهود نحو التنمية الداخلية والري والزراعة وتحقيق الرفاهية للشعب.',
      color: 'border-egypt-blue'
    },
    {
      id: 'new',
      title: 'عصر المجد الحربي (الدولة الحديثة)',
      period: 'الأسرات 18 - 20 (ق.م 1570 - 1085)',
      icon: '⚔️',
      summary: 'بعد طرد الهكسوس على يد أحمس الأول، أسس الفراعنة إمبراطورية عسكرية شاسعة امتدت للشام وبلاد النهرين، وضمت ملوكاً عظاماً مثل تحتمس الثالث، حتشبسوت، ورعمسيس الثاني.',
      note: 'مفتاح الامتحان: عصر تشكيل أول جيش نظامي قوي لمصر وتوقيع أقدم معاهدة سلام في التاريخ (معاهدة قادش) بين رعمسيس الثاني والحيثيين.',
      color: 'border-egypt-gold'
    },
    {
      id: 'modern',
      title: 'مصر الحديثة (عصر محمد علي)',
      period: 'القرن التاسع عشر (1805 - 1848م)',
      icon: '🏭',
      summary: 'تولى محمد علي حكم مصر بإرادة شعبية عازلاً خورشيد باشا. قام ببناء دولة حديثة على النسق الأوروبي، معتمداً على نظام الاحتكار الاقتصادي وبناء جيش وأسطول وطني قوي.',
      note: 'مفتاح الامتحان: يعتبر محمد علي واضع اللبنة الأولى لمفهوم السيادة المصرية وبناء الدولة التنموية الحديثة والمصانع والبعثات العلمية.',
      color: 'border-egypt-green'
    }
  ];

  const activeData = epochs.find(e => e.id === activeEpoch);

  return (
    <section id="timeline" className="py-20 bg-egypt-bg relative overflow-hidden">
      {/* Moving Hieroglyphic Pattern */}
      <div className="egyptian-pattern opacity-5"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Title */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="w-12 h-12 rounded-full bg-egypt-gold/15 flex items-center justify-center mx-auto mb-3 border border-egypt-gold/50 shadow-inner">
            <Calendar className="w-6 h-6 text-egypt-gold" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-black font-cairo mb-4 text-egypt-darkGreen">
            ⏳ الخط الزمني لأبرز عصور مصر التاريخية
          </h2>
          <div className="w-24 h-1 bg-egypt-gold rounded-full mx-auto"></div>
          <p className="text-gray-600 font-tajawal text-sm mt-4">
            اضغط على العصور التاريخية المختلفة لتتعرف على نواتج التعلم وتلخيصات الأستاذ محمد علي الهامة لكل عصر.
          </p>
        </div>

        {/* Timeline Horizontal Layout */}
        <div className="flex flex-col lg:flex-row gap-8 items-stretch max-w-6xl mx-auto">
          
          {/* Epoch Selector (Left) */}
          <div className="lg:w-2/5 flex flex-row lg:flex-col justify-between lg:justify-start gap-3 overflow-x-auto pb-4 lg:pb-0 select-none">
            {epochs.map((ep) => {
              const isSelected = activeEpoch === ep.id;
              return (
                <button
                  key={ep.id}
                  onClick={() => setActiveEpoch(ep.id)}
                  className={`w-full text-right p-5 rounded-2xl border-2 transition-all duration-200 flex items-center justify-between shrink-0 lg:shrink max-w-[280px] lg:max-w-none ${
                    isSelected
                      ? 'bg-egypt-darkGreen text-white border-egypt-gold shadow-lg scale-[1.01]'
                      : 'bg-white text-gray-700 border-gray-100 hover:border-egypt-gold/45 hover:bg-egypt-gold/5 shadow-sm'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{ep.icon}</span>
                    <div className="text-right">
                      <span className={`block font-cairo font-bold text-xs sm:text-sm ${isSelected ? 'text-egypt-royalGold' : 'text-egypt-darkGreen'}`}>
                        {ep.title.split(' (')[0]}
                      </span>
                      <span className="block font-tajawal text-[10px] text-gray-400 mt-0.5">
                        {ep.period.split(' (')[0]}
                      </span>
                    </div>
                  </div>
                  <span className={`text-[10px] ${isSelected ? 'text-egypt-royalGold' : 'text-gray-400'}`}>◀</span>
                </button>
              );
            })}
          </div>

          {/* Epoch Details Panel (Right) */}
          <div className="lg:w-3/5">
            {activeData && (
              <div className={`bg-white border-2 ${activeData.color} rounded-[40px] p-8 shadow-md h-full flex flex-col justify-between animate-pulse-slow`}>
                
                {/* Upper Section */}
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-cairo font-black text-xl sm:text-2xl text-egypt-darkGreen">
                      {activeData.title}
                    </h3>
                    <span className="bg-egypt-gold/15 text-egypt-gold font-cairo text-xs font-black px-3.5 py-1.5 rounded-full border border-egypt-gold/30">
                      {activeData.period}
                    </span>
                  </div>

                  <p className="text-gray-600 font-tajawal text-sm leading-relaxed mb-6">
                    {activeData.summary}
                  </p>
                </div>

                {/* Teacher's Note Section */}
                <div className="bg-egypt-darkGreen/5 border-r-4 border-egypt-darkGreen p-5 rounded-l-2xl">
                  <span className="block font-cairo font-black text-xs text-egypt-darkGreen mb-2 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-egypt-gold" /> تذكرة المعلم (نواتج التعلم للامتحان):
                  </span>
                  <p className="text-gray-700 font-tajawal text-xs leading-relaxed font-semibold">
                    {activeData.note}
                  </p>
                </div>

              </div>
            )}
          </div>

        </div>

      </div>
    </section>
  );
}
