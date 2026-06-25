import React from 'react';
import pharaohWarrior from '../assets/images/pharaoh-warrior.png';
import sphinxCharacter from '../assets/images/sphinx-character.png';
import scribeCharacter from '../assets/images/scribe-character.png';

export default function SpecialCharacters() {
  const characters = [
    {
      img: pharaohWarrior,
      title: 'المحارب الفرعوني (طالب المجموع العالي)',
      role: 'رمز القوة والعزيمة والإصرار',
      desc: 'يمثل الطالب الطموح الذي لا يرضى إلا بالمركز الأول، يقاتل في ساحة الامتحانات متسلحاً بالفهم والتدريب المكثف حتى يظفر بالدرجة النهائية كالملك المنتصر.',
      shadow: 'hover:shadow-[0_20px_45px_rgba(201,162,39,0.35)]'
    },
    {
      img: sphinxCharacter,
      title: 'أبو الهول الذكي (عبقري الجغرافيا والخرائط)',
      role: 'رمز التحليل والتفكير الجغرافي العميق',
      desc: 'يمثل الطالب الذكي الذي يفهم ما وراء الحدود والخرائط، يحلل التضاريس والموارد والجيوسياسية بعين ثاقبة هادئة لا تقبل الشك، كحارس الأسرار الأبدي.',
      shadow: 'hover:shadow-[0_20px_45px_rgba(30,111,140,0.35)]'
    },
    {
      img: scribeCharacter,
      title: 'الكاتب الحكيم (منظم التلخيصات والتواريخ)',
      role: 'رمز الحفظ المنظم والتدوين الدقيق',
      desc: 'يمثل الطالب المنظم الذي يدون كل همسة تاريخية وناتج تعلم، يلخص الدروس في أوراق بردي رقمية مرتبة، ويربط الأحداث والشخصيات كشاهد عيان على مر العصور.',
      shadow: 'hover:shadow-[0_20px_45px_rgba(45,122,95,0.35)]'
    }
  ];

  return (
    <section id="characters" className="py-20 bg-egypt-bg relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Title */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-egypt-gold font-cairo text-sm font-black uppercase tracking-wider block mb-2">شخصيات المنصة المميزة</span>
          <h2 className="text-3xl sm:text-4xl font-black font-cairo text-egypt-darkGreen mb-4 relative inline-block">
            تعرّف على رفاق رحلتك التعليمية
            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-24 h-1 bg-egypt-gold rounded-full"></span>
          </h2>
          <p className="text-gray-600 font-tajawal text-lg mt-4">
            ثلاث شخصيات فرعونية تمثل نماذج طلابنا المتفوقين. اختر شخصيتك وابدأ في نقش اسمك على جدران معبد التفوق!
          </p>
        </div>

        {/* Characters Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {characters.map((char, idx) => (
            <div
              key={idx}
              className={`bg-white rounded-[40px] border border-egypt-gold/15 p-8 flex flex-col items-center text-center transform transition-all duration-300 hover:-translate-y-3 ${char.shadow} group relative overflow-hidden`}
            >
              {/* Decorative radial halo behind character */}
              <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full bg-egypt-gold/5 blur-xl group-hover:bg-egypt-gold/10 transition-all duration-300"></div>

              {/* Character Image Container */}
              <div className="relative w-56 h-56 flex items-center justify-center mb-6">
                <img
                  src={char.img}
                  alt={char.title}
                  className="w-full h-full object-contain filter drop-shadow-[0_10px_20px_rgba(27,77,62,0.15)] group-hover:scale-110 group-hover:rotate-2 transition-all duration-300 ease-out"
                />
              </div>

              {/* Card Meta */}
              <h3 className="text-xl font-black font-cairo text-egypt-darkGreen mb-1">
                {char.title}
              </h3>
              <span className="text-xs font-bold text-egypt-gold font-tajawal mb-4">
                {char.role}
              </span>

              {/* Card Description */}
              <p className="text-gray-600 font-tajawal text-xs leading-relaxed max-w-sm">
                {char.desc}
              </p>
              
              {/* Bottom Decorative Pattern Border */}
              <div className="absolute bottom-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-egypt-gold to-transparent"></div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
