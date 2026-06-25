import React, { useState, useEffect } from 'react';
import { Trophy, ShieldAlert, Award } from 'lucide-react';

export default function Leaderboard({ quizResults }) {
  const [loading, setLoading] = useState(true);
  const [leaderboardData, setLeaderboardData] = useState([]);

  // Mock initial top students if no quiz results are submitted
  const defaultTopStudents = [
    { name: 'كريم محمود المنياوي', score: 100, level: 'الصف الثالث الثانوي', date: 'منذ ساعة' },
    { name: 'سارة عبد الرحمن فوزي', score: 98, level: 'الصف الثالث الثانوي', date: 'منذ ساعتين' },
    { name: 'محمد طارق الدسوقي', score: 97, level: 'الصف الثاني الثانوي', date: 'اليوم' },
    { name: 'دعاء حازم القاضي', score: 96, level: 'الصف الثالث الثانوي', date: 'أمس' },
    { name: 'إبراهيم يحيى السقا', score: 95, level: 'الصف الأول الثانوي', date: 'أمس' },
    { name: 'نوران حسام البدري', score: 94, level: 'الصف الثالث الثانوي', date: 'منذ يومين' },
    { name: 'سليمان عوض الله', score: 93, level: 'الصف الثاني الثانوي', date: 'منذ يومين' },
    { name: 'إيمان فتحي البشري', score: 92, level: 'الصف الأول الثانوي', date: 'منذ 3 أيام' },
    { name: 'عمر شريف الهواري', score: 91, level: 'الصف الثالث الثانوي', date: 'منذ 4 أيام' },
    { name: 'رنا أحمد الجبالي', score: 90, level: 'الصف الثاني الثانوي', date: 'منذ 5 أيام' }
  ];

  useEffect(() => {
    // Simulate majestic hieroglyphic loading state
    const timer = setTimeout(() => {
      // Merge real quiz results from db if available
      let merged = [...defaultTopStudents];
      if (quizResults && quizResults.length > 0) {
        const parsedResults = quizResults.map(r => ({
          name: r.student,
          score: r.score,
          level: r.lecTitle.includes('الصف الثالث') || r.lecTitle.includes('الحملة الفرنسية') ? 'الصف الثالث الثانوي' : 'صف دراسي آخر',
          date: 'مؤخراً'
        }));
        // Sort and combine
        merged = [...parsedResults, ...defaultTopStudents].sort((a, b) => b.score - a.score).slice(0, 10);
      }
      setLeaderboardData(merged);
      setLoading(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, [quizResults]);

  // Rank Styling
  const getRankBadgeStyle = (index) => {
    switch (index) {
      case 0:
        return { bg: 'bg-[#FFD700] text-egypt-darkGreen border-[#FFE65C]', title: 'المركز الأول 🥇' };
      case 1:
        return { bg: 'bg-[#C0C0C0] text-egypt-darkGreen border-[#D9D9D9]', title: 'المركز الثاني 🥈' };
      case 2:
        return { bg: 'bg-[#CD7F32] text-white border-[#E0995E]', title: 'المركز الثالث 🥉' };
      default:
        return { bg: 'bg-egypt-darkGreen/10 text-egypt-darkGreen border-transparent', title: `الترتيب ${index + 1}` };
    }
  };

  return (
    <section id="leaderboard" className="py-20 bg-egypt-bg relative">
      {/* Pillar Borders */}
      <div className="absolute top-0 right-0 bottom-0 w-8 bg-[linear-gradient(90deg,transparent,#c9a227_10%,transparent)] opacity-10 pointer-events-none hidden lg:block"></div>
      <div className="absolute top-0 left-0 bottom-0 w-8 bg-[linear-gradient(-90deg,transparent,#c9a227_10%,transparent)] opacity-10 pointer-events-none hidden lg:block"></div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Title */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="w-16 h-16 rounded-full bg-egypt-gold/15 flex items-center justify-center mx-auto mb-4 border border-egypt-gold/50 shadow-inner">
            <Trophy className="w-8 h-8 text-egypt-royalGold animate-bounce" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-black font-cairo text-egypt-darkGreen mb-4">
            🏆 لوحة الشرف وأوائل الامتحانات
          </h2>
          <div className="w-24 h-1 bg-egypt-gold rounded-full mx-auto"></div>
          <p className="text-gray-600 font-tajawal text-sm mt-4">
            يتم تحديث لوحة الشرف تلقائياً بناءً على نتائج الامتحانات التفاعلية التي يكملها الطلاب على المنصة.
          </p>
        </div>

        {loading ? (
          /* Loading Skeleton State */
          <div className="space-y-4 max-w-3xl mx-auto">
            <div className="text-center font-cairo font-bold text-egypt-gold text-lg animate-pulse mb-6">
              جاري فك رموز لوحة المتفوقين وتحميل البيانات... 📜
            </div>
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 w-full bg-white/60 border border-egypt-gold/10 rounded-2xl animate-pulse flex items-center justify-between px-6">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                  <div className="h-4 w-32 bg-gray-200 rounded"></div>
                </div>
                <div className="h-6 w-16 bg-gray-200 rounded"></div>
              </div>
            ))}
          </div>
        ) : (
          /* Podium + List Layout */
          <div className="space-y-12">
            
            {/* Top 3 Podium (Desktop/Tablet) */}
            <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto items-end pt-12 text-center">
              
              {/* 2nd Place (Left) */}
              {leaderboardData[1] && (
                <div className="flex flex-col items-center group">
                  <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 border-gray-300 overflow-hidden bg-egypt-bg shadow-md mb-2 group-hover:scale-105 transition-transform">
                    <div className="w-full h-full flex items-center justify-center text-3xl select-none bg-gray-100">👑</div>
                  </div>
                  <span className="block font-cairo font-bold text-sm text-gray-700 truncate max-w-full px-1">{leaderboardData[1].name.split(' ')[0]}</span>
                  <span className="block font-tajawal text-xs text-gray-400 font-bold">{leaderboardData[1].score}%</span>
                  <div className="w-full bg-gradient-to-t from-gray-300 to-gray-200 h-28 sm:h-32 rounded-t-3xl border-t border-x border-gray-400 flex flex-col justify-center items-center shadow-lg mt-2 relative">
                    <span className="text-4xl font-black text-gray-500">2</span>
                    <span className="absolute bottom-2 text-[10px] font-bold text-gray-500 font-cairo">🥈 المركز الثاني</span>
                  </div>
                </div>
              )}

              {/* 1st Place (Middle) */}
              {leaderboardData[0] && (
                <div className="flex flex-col items-center group z-10 -translate-y-4">
                  <div className="absolute -top-6 text-2xl animate-bounce">👑</div>
                  <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-egypt-royalGold overflow-hidden bg-egypt-bg shadow-lg mb-2 group-hover:scale-105 transition-transform ring-4 ring-egypt-royalGold/20">
                    <div className="w-full h-full flex items-center justify-center text-4xl select-none bg-egypt-royalGold/10">👑</div>
                  </div>
                  <span className="block font-cairo font-black text-base text-egypt-darkGreen truncate max-w-full px-1">{leaderboardData[0].name.split(' ')[0]}</span>
                  <span className="block font-tajawal text-sm text-egypt-gold font-black">{leaderboardData[0].score}%</span>
                  <div className="w-full bg-gradient-to-t from-egypt-royalGold to-egypt-gold h-36 sm:h-44 rounded-t-3xl border-t border-x border-egypt-gold flex flex-col justify-center items-center shadow-2xl mt-2 relative">
                    <span className="text-5xl font-black text-egypt-darkGreen">1</span>
                    <span className="absolute bottom-2 text-xs font-bold text-egypt-darkGreen font-cairo">🥇 بطل المنصة</span>
                  </div>
                </div>
              )}

              {/* 3rd Place (Right) */}
              {leaderboardData[2] && (
                <div className="flex flex-col items-center group">
                  <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full border-4 border-[#CD7F32] overflow-hidden bg-egypt-bg shadow-md mb-2 group-hover:scale-105 transition-transform">
                    <div className="w-full h-full flex items-center justify-center text-2.5xl select-none bg-[#CD7F32]/10">👑</div>
                  </div>
                  <span className="block font-cairo font-bold text-sm text-gray-700 truncate max-w-full px-1">{leaderboardData[2].name.split(' ')[0]}</span>
                  <span className="block font-tajawal text-xs text-gray-400 font-bold">{leaderboardData[2].score}%</span>
                  <div className="w-full bg-gradient-to-t from-[#CD7F32] to-[#B86B20] h-20 sm:h-24 rounded-t-3xl border-t border-x border-[#9E5714] flex flex-col justify-center items-center shadow-lg mt-2 relative">
                    <span className="text-3xl font-black text-white/90">3</span>
                    <span className="absolute bottom-2 text-[10px] font-bold text-white/95 font-cairo">🥉 المركز الثالث</span>
                  </div>
                </div>
              )}

            </div>

            {/* Complete Top 10 List Table */}
            <div className="max-w-3xl mx-auto bg-white border border-egypt-gold/15 rounded-[35px] shadow-md overflow-hidden">
              <div className="bg-egypt-darkGreen text-white px-6 py-4 flex justify-between items-center">
                <span className="font-cairo font-bold text-sm">قائمة شرف المتفوقين</span>
                <span className="font-tajawal text-xs text-egypt-lightGold">آخر تحديث: تلقائي</span>
              </div>
              
              <div className="divide-y divide-gray-100">
                {leaderboardData.map((student, idx) => {
                  const style = getRankBadgeStyle(idx);
                  return (
                    <div
                      key={idx}
                      className="px-6 py-4 flex items-center justify-between hover:bg-egypt-gold/5 transition-colors"
                    >
                      {/* Left: Name and level */}
                      <div className="flex items-center gap-4">
                        <span className={`w-8 h-8 rounded-full border flex items-center justify-center font-cairo font-bold text-xs shadow-sm ${style.bg}`}>
                          {idx + 1}
                        </span>
                        
                        {/* Avatar silhouette */}
                        <div className="w-10 h-10 rounded-full bg-egypt-green/5 border border-egypt-gold/20 flex items-center justify-center text-lg select-none">
                          👤
                        </div>

                        <div>
                          <span className="block font-cairo font-bold text-sm text-gray-800">
                            {student.name}
                          </span>
                          <span className="block font-tajawal text-[10px] text-gray-400">
                            {student.level}
                          </span>
                        </div>
                      </div>

                      {/* Right: Score and Badge */}
                      <div className="flex items-center gap-3">
                        <span className="font-cairo font-bold text-[10px] text-gray-400 hidden sm:inline">
                          {student.date}
                        </span>
                        <div className="bg-egypt-darkGreen/5 border border-egypt-darkGreen/10 px-4 py-1.5 rounded-full flex items-center gap-1">
                          <span className="font-cairo font-black text-sm text-egypt-darkGreen">{student.score}%</span>
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

      </div>
    </section>
  );
}
