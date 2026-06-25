import React, { useState } from 'react';
import { MapPin, Info, Compass, HelpCircle } from 'lucide-react';

export default function InteractiveMap() {
  const [selectedPin, setSelectedPin] = useState(null);

  const locations = [
    {
      id: 'giza',
      name: 'هضبة الجيزة والفيوم',
      coords: { x: '58%', y: '30%' },
      title: 'أهرامات الجيزة ومدرج الفيوم الجغرافي',
      description: 'هنا تلاقت الطبيعة الجغرافية الممتازة لهضبة الجيزة مع العبقرية الهندسية للفراعنة لبناء الأهرامات. كما تعتبر منخفضات الفيوم طبيعياً من أهم المناطق الزراعية.',
      fact: 'هل تعلم؟ منخفض الفيوم يروى بماء النيل عبر بحر يوسف على الرغم من وقوعه في الصحراء الغربية.',
      question: 'لماذا يعتبر منخفض الفيوم متميزاً عن باقي منخفضات الصحراء الغربية؟',
      answer: 'لأنه يتصل بنهر النيل عن طريق بحر يوسف وتربته طينية فيضية تشبه تربة وادي النيل.'
    },
    {
      id: 'alex',
      name: 'منارة الإسكندرية ومصب النيل',
      coords: { x: '45%', y: '12%' },
      title: 'عروس البحر الأبيض المتوسط ومصبات النيل',
      description: 'الميناء الأقدم في التجارة الخارجية المصرية، وموقع لالتقاء الملاحة البحرية بالنهرية. فرع رشيد يصب على مقربة منها.',
      fact: 'الإسكندرية أسسها الإسكندر الأكبر لتكون نافذة مصر الثقافية والتجارية على العالم الإغريقي.',
      question: 'أي من فروع النيل يصب بالقرب من محافظة البحيرة والإسكندرية؟',
      answer: 'فرع رشيد وهو المصب الغربي لفرع دلتا النيل.'
    },
    {
      id: 'suez',
      name: 'قناة السويس وشبه جزيرة سيناء',
      coords: { x: '70%', y: '22%' },
      title: 'الشريان الملاحي العالمي وقناة السويس',
      description: 'الموقع الجغرافي العبقري لمصر تكلل بربط البحرين الأحمر والمتوسط، مما جعلها تتحكم في أكثر من 12% من حركة التجارة العالمية.',
      fact: 'حفر القناة بأيدي فلاحين مصريين يمثل تجسيداً لكفاح شعب وأهمية موقع مصر الاستراتيجي.',
      question: 'ما هي الأهمية الاستراتيجية لقناة السويس جغرافياً واقتصادياً لمصر؟',
      answer: 'تختصر المسافة بين الشرق والغرب، وتعتبر مصدراً رئيسياً للعملة الصعبة والدخل القومي المصري.'
    },
    {
      id: 'luxor',
      name: 'الأقصر ووادي الملوك',
      coords: { x: '68%', y: '68%' },
      title: 'عاصمة طيبة القديمة ووادي الملوك',
      description: 'في جنوب مصر، حيث تشكل النيل عبر خوانق الصخور الرملية، قامت عاصمة الإمبراطورية الفرعونية العظمى وضمت ثلثي آثار العالم.',
      fact: 'معابد الكرنك والأقصر بنيت شرق النيل كمقر للمعيشة، بينما بنيت المقابر ووديان الملوك غرب النيل كمقر للخلود.',
      question: 'لماذا بنى الفراعنة مقابرهم في البر الغربي لنهر النيل بالأقصر؟',
      answer: 'لارتباط الغرب بالغروب والموت، والشرق بالشروق والحياة في العقيدة المصرية القديمة.'
    },
    {
      id: 'aswan',
      name: 'أسوان والسد العالي',
      coords: { x: '67%', y: '88%' },
      title: 'بوابة مصر الجنوبية وخزان السد العالي',
      description: 'منطقة الجنادل النيلية، ومكان بناء السد العالي الذي حمى مصر من أخطار الفيضانات والجفاف وحول أراضيها لري دائم.',
      fact: 'تعتبر أسوان تاريخياً نقطة الدفاع الأولى عن أمن مصر القومي والحدود الجنوبية.',
      question: 'ما النتيجة الجغرافية المترتبة على بناء السد العالي في أسوان؟',
      answer: 'تكون بحيرة ناصر الصناعية خلف السد، وضمان الأمن المائي والكهربائي لمصر.'
    }
  ];

  return (
    <section id="interactive-map" className="py-20 bg-egypt-bg relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Title */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="w-12 h-12 rounded-full bg-egypt-blue/10 flex items-center justify-center mx-auto mb-3 border border-egypt-blue/40 shadow-inner">
            <Compass className="w-6 h-6 text-egypt-blue" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-black font-cairo mb-4 text-egypt-darkGreen">
            🗺️ الخريطة التفاعلية لجغرافيا مصر
          </h2>
          <div className="w-24 h-1 bg-egypt-gold rounded-full mx-auto"></div>
          <p className="text-gray-600 font-tajawal text-sm mt-4">
            اضغط على النقاط المضيئة بالخريطة لاستكشاف نواتج تعلم جغرافية سريعة ومعلومات استراتيجية هامة.
          </p>
        </div>

        {/* Map Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Side: Dynamic Info Board */}
          <div className="lg:col-span-5 space-y-6 order-last lg:order-first">
            {selectedPin ? (
              <div className="bg-white border-2 border-egypt-blue/35 p-6 rounded-[35px] shadow-lg animate-pulse-slow">
                <div className="flex items-center gap-2 mb-3">
                  <MapPin className="w-6 h-6 text-egypt-blue" />
                  <h3 className="font-cairo font-black text-xl text-egypt-darkGreen">
                    {selectedPin.title}
                  </h3>
                </div>
                
                <p className="text-gray-600 font-tajawal text-sm leading-relaxed mb-4">
                  {selectedPin.description}
                </p>

                <div className="bg-egypt-blue/5 border-l-4 border-egypt-blue p-4 rounded-r-xl mb-4">
                  <span className="block font-cairo font-bold text-xs text-egypt-blue mb-1 flex items-center gap-1">
                    <Info className="w-3.5 h-3.5" /> حقيقة استراتيجية:
                  </span>
                  <p className="text-gray-700 font-tajawal text-xs leading-relaxed">
                    {selectedPin.fact}
                  </p>
                </div>

                <div className="bg-egypt-gold/10 border-l-4 border-egypt-gold p-4 rounded-r-xl">
                  <span className="block font-cairo font-bold text-xs text-egypt-gold mb-1 flex items-center gap-1">
                    <HelpCircle className="w-3.5 h-3.5" /> سؤال نواتج تعلم:
                  </span>
                  <p className="text-gray-700 font-cairo font-bold text-xs mb-2 leading-relaxed">
                    {selectedPin.question}
                  </p>
                  <details className="cursor-pointer group">
                    <summary className="text-[10px] font-black text-egypt-darkGreen font-cairo select-none focus:outline-none">
                      اضغط لعرض الإجابة النموذجية
                    </summary>
                    <p className="text-gray-600 font-tajawal text-xs mt-2 bg-white/60 p-2.5 rounded-lg border border-egypt-gold/20 leading-relaxed">
                      {selectedPin.answer}
                    </p>
                  </details>
                </div>
              </div>
            ) : (
              <div className="bg-white/60 border border-egypt-gold/25 p-8 rounded-[35px] text-center shadow-inner py-16 flex flex-col items-center justify-center space-y-4">
                <div className="text-5xl">🧭</div>
                <h3 className="font-cairo font-black text-lg text-egypt-darkGreen">
                  ابتدئ رحلة الاستكشاف!
                </h3>
                <p className="text-gray-500 font-tajawal text-xs max-w-xs leading-relaxed">
                  اضغط على أي دبوس مضيء على الخريطة لعرض معلومات الجغرافيا ونواتج الفهم الخاصة بكل منطقة.
                </p>
              </div>
            )}
          </div>

          {/* Right Side: Map Canvas */}
          <div className="lg:col-span-7 flex justify-center">
            <div className="relative w-full max-w-[500px] aspect-[4/5] bg-gradient-to-br from-egypt-darkGreen/10 to-egypt-sand/20 rounded-[40px] border-2 border-egypt-gold/30 shadow-md p-4 overflow-hidden group">
              
              {/* Grid overlay */}
              <div className="absolute inset-0 opacity-10 bg-[linear-gradient(rgba(27,77,62,0.15)_1px,transparent_0),linear-gradient(90deg,rgba(27,77,62,0.15)_1px,transparent_0)] bg-[size:30px_30px]"></div>

              {/* Styled SVG Map of Egypt outline */}
              <svg className="w-full h-full fill-none stroke-egypt-darkGreen/20 stroke-2" viewBox="0 0 100 100">
                {/* River Nile */}
                <path
                  d="M 68 100 C 67 92, 65 85, 67 80 C 69 75, 71 70, 68 65 C 65 60, 60 55, 60 48 C 60 42, 63 36, 61 30 C 59 24, 54 20, 50 16"
                  stroke="#1E6F8C"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  className="animate-pulse"
                />
                {/* Nile Delta left branch */}
                <path d="M 50 16 Q 42 10, 40 0" stroke="#1E6F8C" strokeWidth="1.5" strokeLinecap="round" />
                {/* Nile Delta right branch */}
                <path d="M 50 16 Q 58 10, 60 0" stroke="#1E6F8C" strokeWidth="1.5" strokeLinecap="round" />
                
                {/* Mediterranean Sea outline (North) */}
                <path d="M 0 0 Q 30 5, 50 2 T 100 0" stroke="#1B4D3E" strokeWidth="0.5" />
                
                {/* Red Sea (East) */}
                <path
                  d="M 100 40 L 85 55 C 80 65, 78 72, 85 85 L 98 100"
                  stroke="#1E6F8C"
                  strokeWidth="1.2"
                  strokeDasharray="2 2"
                />
              </svg>

              {/* Glowing interactable pins */}
              {locations.map((loc) => {
                const isSelected = selectedPin?.id === loc.id;
                return (
                  <button
                    key={loc.id}
                    onClick={() => setSelectedPin(loc)}
                    style={{ left: loc.coords.x, top: loc.coords.y }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none group/pin z-20"
                  >
                    {/* Ring glow */}
                    <span className={`absolute -inset-4 rounded-full transition-all duration-300 ${
                      isSelected 
                        ? 'bg-egypt-gold/35 animate-ping'
                        : 'bg-egypt-blue/20 group-hover/pin:bg-egypt-gold/25 group-hover/pin:animate-pulse'
                    }`}></span>
                    
                    {/* Pin button */}
                    <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center shadow-md transform transition duration-200 group-hover/pin:scale-110 ${
                      isSelected 
                        ? 'bg-egypt-gold text-egypt-darkGreen border-white scale-110'
                        : 'bg-egypt-darkGreen text-egypt-royalGold border-egypt-gold'
                    }`}>
                      <span className="text-xs font-black">📍</span>
                    </div>

                    {/* Pin Tooltip */}
                    <span className="absolute top-10 left-1/2 -translate-x-1/2 bg-egypt-darkGreen text-white text-[10px] font-bold font-cairo px-2.5 py-1 rounded-lg border border-egypt-gold/30 shadow-md opacity-0 group-hover/pin:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-30">
                      {loc.name}
                    </span>
                  </button>
                );
              })}

              {/* Map Legend */}
              <div className="absolute bottom-4 right-4 bg-white/90 border border-egypt-gold/30 p-3 rounded-2xl shadow-sm text-[9px] font-bold font-cairo flex flex-col gap-1 z-10 backdrop-blur-md">
                <span className="text-egypt-darkGreen border-b border-egypt-gold/20 pb-1 mb-1">دليل الخريطة</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-egypt-blue rounded-full"></span> المجرى المائي لنهر النيل</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-egypt-gold rounded-full"></span> نقاط نواتج التعلم التفاعلية</span>
              </div>

            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
