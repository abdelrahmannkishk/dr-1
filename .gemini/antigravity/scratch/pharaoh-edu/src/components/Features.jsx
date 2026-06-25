import React from 'react';
import { BookOpen, Film, Gamepad2 } from 'lucide-react';
import pyramidGold from '../assets/images/pyramid-gold.png';

export default function Features() {
  const features = [
    {
      icon: <BookOpen className="w-6 h-6 text-egypt-royalGold" />,
      title: '📜 تنظيم الدروس بالوحدات',
      desc: 'كل وحدة دراسية مقسمة لدروس منسقة ومنظمة، تحتوي على الشرح الأساسي، التطبيق، والمراجعة لتسهيل الفهم والمذاكرة التدريجية.',
    },
    {
      icon: <Film className="w-6 h-6 text-egypt-royalGold" />,
      title: '🎬 دروس بالفيديو والصور التوضيحية',
      desc: 'مقاطع فيديو عالية الجودة تم إعدادها وتصميم خرائطها وصورها التوضيحية بعناية لتجعل استيعاب الأحداث التاريخية والمواقع الجغرافية أسرع وأعمق.',
    },
    {
      icon: <Gamepad2 className="w-6 h-6 text-egypt-royalGold" />,
      title: '🎮 تطبيقات وتمارين تفاعلية',
      desc: 'نظام امتحانات يمنحك تجربة ممتعة وقريبة من الامتحان الحقيقي للوزارة، مع أسئلة اختيار من متعدد مقالية وتحليلية متدرجة الصعوبة.',
    }
  ];

  return (
    <section id="features" className="py-20 bg-egypt-darkGreen text-white relative overflow-hidden">
      {/* Moving Hieroglyphic Pattern in dark section */}
      <div className="egyptian-pattern opacity-5"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Side: Pyramid Decorative Art */}
          <div className="lg:col-span-5 flex justify-center order-last lg:order-first">
            <div className="relative">
              <div className="absolute inset-0 bg-egypt-gold/10 rounded-full blur-3xl w-[300px] h-[300px]"></div>
              <img
                src={pyramidGold}
                alt="الهرم الذهبي للتعليم"
                className="w-[280px] sm:w-[350px] object-contain drop-shadow-[0_15px_30px_rgba(255,215,0,0.25)] animate-float"
              />
            </div>
          </div>

          {/* Right Side: Features List */}
          <div className="lg:col-span-7 space-y-8">
            <div>
              <span className="text-egypt-royalGold font-cairo text-sm font-black uppercase tracking-wider block mb-2">مميزات الاشتراك</span>
              <h2 className="text-3xl sm:text-4xl font-black font-cairo text-white">
                طريقة دراسة حديثة تبسط المستحيل!
              </h2>
              <div className="w-20 h-1 bg-egypt-gold rounded-full mt-4"></div>
            </div>

            <div className="space-y-6">
              {features.map((item, idx) => (
                <div key={idx} className="flex gap-4">
                  {/* Left Column: Icon and Divider line */}
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 rounded-full bg-egypt-green flex items-center justify-center border border-egypt-gold/40 shadow-inner group">
                      {item.icon}
                    </div>
                    {idx < features.length - 1 && (
                      <div className="w-0.5 flex-1 bg-gradient-to-b from-egypt-gold/40 to-transparent my-2 min-h-[40px]"></div>
                    )}
                  </div>
                  
                  {/* Right Column: Title and Desc */}
                  <div className="pb-4">
                    <h3 className="text-lg font-bold font-cairo text-egypt-lightGold mb-1.5">
                      {item.title}
                    </h3>
                    <p className="text-gray-300 font-tajawal text-sm leading-relaxed max-w-xl">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
