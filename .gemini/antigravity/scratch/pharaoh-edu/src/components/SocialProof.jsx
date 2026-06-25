import React from 'react';
import { ArrowUpRight } from 'lucide-react';

export default function SocialProof() {
  const stats = [
    {
      platform: 'YouTube',
      username: 'قناة م/ محمد علي في التاريخ والجغرافيا',
      count: '150,000+',
      label: 'مشترك يستفيدون من الشروحات المجانية',
      icon: (
        <svg className="w-10 h-10 text-red-600" viewBox="0 0 24 24" fill="currentColor">
          <path d="M23.498 6.163a3.003 3.003 0 0 0-2.11-2.108C19.517 3.545 12 3.545 12 3.545s-7.516 0-9.387.51a3.003 3.003 0 0 0-2.11 2.108C0 8.033 0 12 0 12s0 3.967.502 5.837a3.003 3.003 0 0 0 2.11 2.108c1.87.51 9.387.51 9.387.51s7.517 0 9.387-.51a3.003 3.003 0 0 0 2.11-2.108C24 15.967 24 12 24 12s0-3.967-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
        </svg>
      ),
      link: 'https://youtube.com',
      buttonText: 'اشترك في القناة 📺',
      borderStyle: 'border-red-600/35 hover:border-red-600 bg-gradient-to-br from-white to-red-50/10'
    },
    {
      platform: 'Facebook',
      username: 'الصفحة الرسمية للأستاذ محمد علي',
      count: '240,000+',
      label: 'متابع للمنشورات والخرائط ونواتج التعلم اليومية',
      icon: (
        <svg className="w-10 h-10 text-blue-600" viewBox="0 0 24 24" fill="currentColor">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
        </svg>
      ),
      link: 'https://facebook.com',
      buttonText: 'تابع صفحتنا 👥',
      borderStyle: 'border-blue-600/35 hover:border-blue-600 bg-gradient-to-br from-white to-blue-50/10'
    }
  ];

  return (
    <section className="py-20 bg-egypt-bg relative overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Title */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-black font-cairo mb-4 text-egypt-darkGreen relative inline-block">
            مجتمعنا على منصات التواصل الاجتماعي
            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-20 h-1 bg-egypt-gold rounded-full"></span>
          </h2>
          <p className="text-gray-600 font-tajawal text-sm mt-4">
            انضم لأكبر تجمع لطلاب البكالوريا المصرية في مصر وتابع حصص البث المباشر المجانية وتدريبات الخرائط اليومية.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {stats.map((stat, idx) => (
            <div
              key={idx}
              className={`border-2 rounded-[40px] p-8 flex flex-col justify-between shadow-sm hover:shadow-xl hover:-translate-y-1 transform transition-all duration-300 ${stat.borderStyle}`}
            >
              {/* Card Upper Section */}
              <div>
                <div className="flex justify-between items-start mb-6">
                  {/* Icon container with gold border accent */}
                  <div className="w-16 h-16 rounded-2xl bg-white border border-egypt-gold/30 flex items-center justify-center shadow-inner">
                    {stat.icon}
                  </div>
                  <span className="text-xs font-black font-cairo bg-egypt-gold/10 text-egypt-gold px-3.5 py-1.5 rounded-full">
                    {stat.platform}
                  </span>
                </div>

                <h3 className="text-lg font-bold font-cairo text-egypt-darkGreen mb-1">
                  {stat.username}
                </h3>
                
                <div className="my-4">
                  <span className="block text-4xl sm:text-5xl font-black font-cairo text-egypt-darkGreen">
                    {stat.count}
                  </span>
                  <span className="text-sm font-tajawal text-gray-500 font-medium">
                    {stat.label}
                  </span>
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-6 pt-6 border-t border-egypt-gold/10">
                <a
                  href={stat.link}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full bg-egypt-darkGreen hover:bg-egypt-green text-white font-cairo font-bold py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2 transition duration-200"
                >
                  <span>{stat.buttonText}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
