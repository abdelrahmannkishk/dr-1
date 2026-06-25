import React from 'react';
import { Crown, Sparkles } from 'lucide-react';
import pyramidGold from '../assets/images/pyramid-gold.png';

export default function SubscriptionPlans({ onOpenPortal }) {
  const plans = [
    {
      id: 'ch-1',
      title: 'فرعوني الصغير',
      levelText: 'الصف الأول الثانوي',
      price: '50 ج.م',
      badge: 'البكالوريا المصرية',
      scale: 'w-20 h-20',
      popular: false,
      features: [
        'منهج التاريخ والغرافيا بالكامل',
        'مذكرات ملخصة PDF قابلة للتحميل',
        'امتحانات تفاعلية بعد كل درس',
        'متابعة مستمرة مع ولي الأمر عبر الواتساب'
      ]
    },
    {
      id: 'ch-2',
      title: 'فرعوني المتوسط',
      levelText: 'الصف الثاني الثانوي',
      price: '75 ج.م',
      badge: 'البكالوريا المصرية',
      scale: 'w-24 h-24',
      popular: false,
      features: [
        'منهج التاريخ والغرافيا بالكامل',
        'مذكرات ملخصة PDF وخرائط عالية الجودة',
        'بنك أسئلة يحتوي على أكثر من 1000 سؤال',
        'امتحانات شاملة وتصحيح تلقائي فوري',
        'منتدى تفاعلي لطرح الأسئلة والإجابة عليها'
      ]
    },
    {
      id: 'ch-3',
      title: 'فرعوني الكبير',
      levelText: 'الصف الثالث الثانوي / البكالوريا المصرية',
      price: '120 ج.م',
      badge: 'الأزهر / البكالوريا المصرية',
      scale: 'w-28 h-28',
      popular: true,
      features: [
        'المنهج الكامل للتاريخ والجغرافيا للبكالوريا المصرية',
        'أقوى مراجعات الخرائط ونواتج التعلم المتوقعة',
        'امتحانات تحاكي نظام البابل شيت والامتحان الوزاري',
        'إمكانية المشاركة في لوحة الشرف وأوائل الامتحانات',
        'مجموعات مناقشة خاصة مباشرة مع م/ محمد علي',
        'دعم فني وحل مشكلات 24/7'
      ]
    }
  ];

  return (
    <section id="plans" className="py-20 bg-egypt-bg relative overflow-hidden">
      {/* Moving Hieroglyphic Pattern */}
      <div className="egyptian-pattern opacity-5"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Title */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-egypt-gold font-cairo text-sm font-black uppercase tracking-wider block mb-2">اشتراكات فرعونية</span>
          <h2 className="text-3xl sm:text-4xl font-black font-cairo mb-4 relative inline-block text-egypt-darkGreen">
            اختر باقتك الدراسية وانطلق للقمة
            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-24 h-1 bg-egypt-gold rounded-full"></span>
          </h2>
          <p className="text-gray-600 font-tajawal text-lg mt-4">
            تتيح لك الاشتراكات الاطلاع على شروحات حصرية وفيديوهات توضيحية بالإضافة إلى بنوك أسئلة كاملة لكل وحدة.
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`bg-[#FCF9F3] border-2 rounded-[40px] p-8 shadow-md hover:shadow-2xl hover:scale-[1.03] transition-all duration-300 flex flex-col relative ${
                plan.popular ? 'border-egypt-gold ring-4 ring-egypt-gold/15' : 'border-egypt-gold/30'
              }`}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-egypt-gold to-egypt-royalGold text-egypt-darkGreen text-xs font-black font-cairo py-2 px-6 rounded-full shadow-md flex items-center gap-1">
                  <Crown className="w-3.5 h-3.5 fill-egypt-darkGreen" />
                  <span>الباقة الأقوى والأكثر طلباً</span>
                </div>
              )}

              {/* Upper Section */}
              <div className="text-center pb-6 border-b border-egypt-gold/20 flex-grow-0">
                <span className="inline-block bg-egypt-darkGreen/10 text-egypt-darkGreen text-xs font-bold font-cairo px-3 py-1 rounded-full mb-4">
                  {plan.badge}
                </span>
                
                {/* Pyramid illustration sized by tier */}
                <div className="flex justify-center mb-4">
                  <img
                    src={pyramidGold}
                    alt={plan.title}
                    className={`${plan.scale} object-contain filter drop-shadow-[0_8px_15px_rgba(201,162,39,0.2)] hover:rotate-6 transition-transform duration-300`}
                  />
                </div>

                <h3 className="text-2xl font-black font-cairo text-egypt-darkGreen mb-1">
                  {plan.title}
                </h3>
                <p className="text-sm font-bold text-egypt-gold font-tajawal mb-4">
                  {plan.levelText}
                </p>
                <div className="text-4xl font-black text-egypt-darkGreen font-cairo">
                  {plan.price}
                  <span className="text-xs text-gray-500 font-tajawal font-medium mr-1">/ شهرياً</span>
                </div>
              </div>

              {/* Features List */}
              <div className="py-6 flex-grow">
                <p className="text-xs text-gray-500 font-tajawal mb-4 text-center leading-relaxed">
                  يتيح الاشتراك الاطلاع على دروس وشروحات حصرية في التاريخ والجغرافيا
                </p>
                <ul className="space-y-3">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-gray-600 font-tajawal">
                      <Sparkles className="w-4 h-4 text-egypt-gold mt-0.5 shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* CTA Action */}
              <div className="pt-6 border-t border-egypt-gold/20 flex-grow-0">
                <button
                  onClick={onOpenPortal}
                  className={`w-full font-cairo font-black py-4 rounded-2xl text-center shadow-md hover:shadow-lg hover:scale-[1.02] transform transition ${
                    plan.popular
                      ? 'shimmer-btn bg-gradient-to-r from-egypt-gold to-egypt-royalGold text-egypt-darkGreen border border-egypt-lightGold'
                      : 'bg-egypt-darkGreen text-white hover:bg-egypt-green'
                  }`}
                >
                  سجل واشترك الآن 🚀
                </button>
              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
