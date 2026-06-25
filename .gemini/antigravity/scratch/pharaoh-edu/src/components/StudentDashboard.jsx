import React, { useState, useEffect, useRef } from 'react';
import { db } from '../database/db.js';
import { 
  Home, Trophy, MessageSquare, User, Wallet, Play, 
  HelpCircle, Send, Key, ShieldAlert, Award, FileText, Check, AlertCircle, 
  RefreshCw, Bell, Moon, Sun, Printer, BookOpen, Star, Camera, CheckCircle, 
  ChevronDown, ChevronUp, FileSpreadsheet, Percent, Calendar, Heart, LogOut
} from 'lucide-react';

// Character Images
import pharaohMascot from '../assets/images/pharaoh-mascot.png';
import pharaohWarrior from '../assets/images/pharaoh-warrior.png';
import scribeCharacter from '../assets/images/scribe-character.png';
import sphinxCharacter from '../assets/images/sphinx-character.png';
import LectureChatBot from './LectureChatBot.jsx';

export default function StudentDashboard({ user, onLogout, onRefreshUser }) {
  // Tabs: profile, my_courses, all_courses, views_details, invoices, results, level_indicator, my_points, favorites, top_10
  const [activeTab, setActiveTab] = useState('profile'); 
  const [courses, setCourses] = useState({});
  const [lectures, setLectures] = useState({});
  const [questions, setQuestions] = useState({});
  const [chats, setChats] = useState([]);
  const [quizResults, setQuizResults] = useState([]);
  const [students, setStudents] = useState({});
  const [forumPosts, setForumPosts] = useState([]);
  const [newPostContent, setNewPostContent] = useState('');
  const [newCommentContents, setNewCommentContents] = useState({});
  
  // Custom theme state
  const [isDark, setIsDark] = useState(false);

  // Active course view state (inside "my_courses")
  const [selectedCourse, setSelectedCourse] = useState(null);
  
  // Video Player state
  const [playingVideoUrl, setPlayingVideoUrl] = useState(null);
  
  // Active lecture and PDF playing states
  const [activeLecture, setActiveLecture] = useState(null);
  const [playingPdfUrl, setPlayingPdfUrl] = useState(null);
  
  // Quiz Engine state
  const [activeQuizLec, setActiveQuizLec] = useState(null);
  const [selectedAnswers, setSelectedAnswers] = useState({}); // { qId: optionIndex }
  const [quizTimer, setQuizTimer] = useState(0);
  const [isQuizSubmitted, setIsQuizSubmitted] = useState(false);
  const [quizReviewQuestions, setQuizReviewQuestions] = useState([]);
  const [quizScore, setQuizScore] = useState(0);
  const timerIntervalRef = useRef(null);

  // Form states
  const [voucherCode, setVoucherCode] = useState('');
  const [rechargeAmount, setRechargeAmount] = useState('');
  const [chatMsg, setChatMsg] = useState('');
  const chatEndRef = useRef(null);

  const [showChangePass, setShowChangePass] = useState(false);
  const [currentPassInput, setCurrentPassInput] = useState('');
  const [newPassInput, setNewPassInput] = useState('');

  // Filter ranks
  const [rankFilterLec, setRankFilterLec] = useState('');

  // Favorites state (loaded from localStorage)
  const [favorites, setFavorites] = useState({});

  // Watched lectures tracker (loaded from localStorage)
  const [watchedLectures, setWatchedLectures] = useState({});

  // Accordion state for lectures/weeks: { [weekId]: boolean }
  const [expandedWeeks, setExpandedWeeks] = useState({ 'week-1': true });

  // Load and sync database
  const syncDB = () => {
    const data = db.getData();
    setCourses(data.chapters || {});
    setLectures(data.lectures || {});
    setQuestions(data.questions || {});
    setChats(db.getChats() || []);
    setQuizResults(db.getQuizResults() || []);
    setStudents(data.students || {});
    if (db.getForumPosts) setForumPosts(db.getForumPosts());

    // Sync favorites
    const favs = localStorage.getItem(`favs_${user.phone}`);
    if (favs) setFavorites(JSON.parse(favs));

    // Sync watched lectures
    const watched = localStorage.getItem(`watched_${user.phone}`);
    if (watched) setWatchedLectures(JSON.parse(watched));
  };

  useEffect(() => {
    syncDB();
  }, []);

  useEffect(() => {
    if (activeTab === 'forum') {
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  }, [activeTab]);

  // Handle Bookmarks/Favorites
  const toggleFavorite = (lecId) => {
    const updated = { ...favorites, [lecId]: !favorites[lecId] };
    setFavorites(updated);
    localStorage.setItem(`favs_${user.phone}`, JSON.stringify(updated));
  };

  // Toggle Watched status and track duration
  const trackVideoPlay = (lecId) => {
    const updated = {
      ...watchedLectures,
      [lecId]: {
        firstWatch: watchedLectures[lecId]?.firstWatch || new Date().toLocaleString('ar-EG'),
        lastWatch: new Date().toLocaleString('ar-EG'),
        count: (watchedLectures[lecId]?.count || 0) + 1,
        duration: '100.18 دقيقة' // simulated
      }
    };
    setWatchedLectures(updated);
    localStorage.setItem(`watched_${user.phone}`, JSON.stringify(updated));
  };

  // Handle Buy Course
  const handleBuyCourse = (chId, price) => {
    if (user.balance < price) {
      alert(`رصيدك غير كافٍ للاشتراك. تحتاج إلى شحن ${price - user.balance} ج.م إضافية!`);
      setActiveTab('wallet');
      return;
    }
    
    if (window.confirm(`هل أنت متأكد من رغبتك في شراء هذا الكورس بقيمة ${price} ج.م؟`)) {
      const res = db.buyCourse(user.phone, chId);
      if (res.success) {
        alert('تم الاشتراك في الكورس بنجاح! بالتوفيق يا بطل 🚀');
        onRefreshUser();
        syncDB();
      } else {
        alert(res.message);
      }
    }
  };

  // Handle Voucher Redeem
  const handleRedeemVoucher = (e) => {
    e.preventDefault();
    if (!voucherCode.trim()) return;
    
    const res = db.redeemVoucher(user.phone, voucherCode.trim().toUpperCase());
    if (res.success) {
      alert(`مبروك! تم شحن محفظتك بنجاح بقيمة ${res.amount} ج.م 💰`);
      setVoucherCode('');
      onRefreshUser();
      syncDB();
    } else {
      alert(res.message);
    }
  };


  const handleAddForumPost = (e) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;
    db.addForumPost(user.phone, user.name, user.role, newPostContent.trim());
    setNewPostContent('');
    syncDB();
  };

  const handleAddComment = (e, postId) => {
    e.preventDefault();
    const comment = newCommentContents[postId];
    if (!comment?.trim()) return;
    db.addPostComment(postId, user.phone, user.name, user.role, comment.trim());
    setNewCommentContents(prev => ({...prev, [postId]: ''}));
    syncDB();
  };

  const handleToggleLike = (postId) => {
    db.togglePostLike(postId, user.phone);
    syncDB();
  };
  

  // Handle Recharge Request
  const handleRequestRecharge = (e) => {
    e.preventDefault();
    const amount = Number(rechargeAmount);
    if (!amount || amount <= 0) {
      alert('الرجاء إدخال مبلغ صحيح للشحن!');
      return;
    }

    db.requestRecharge(user.phone, user.name, amount);
    alert(`تم إرسال طلب الشحن بقيمة ${amount} ج.م بنجاح! بانتظار موافقة الإدارة.`);
    setRechargeAmount('');
    syncDB();
  };

  // Handle Send Chat Msg
  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatMsg.trim()) return;

    db.sendChatMessage(user.name, user.phone, user.role, chatMsg.trim());
    setChatMsg('');
    syncDB();
    setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (currentPassInput !== user.pass) {
      alert('كلمة المرور الحالية غير صحيحة!');
      return;
    }
    if (newPassInput.length < 4) {
      alert('كلمة المرور الجديدة يجب أن تكون من 4 خانات على الأقل!');
      return;
    }
    const res = await db.changeStudentPassword(user.phone, newPassInput);
    if (res.success) {
      alert('تم تغيير كلمة المرور بنجاح! 🎉');
      setCurrentPassInput('');
      setNewPassInput('');
      setShowChangePass(false);
      onRefreshUser();
    } else {
      alert(res.message);
    }
  };

  // Play Video
  const handlePlayVideo = (lecOrId, optionalUrl) => {
    let lec;
    if (typeof lecOrId === 'string') {
      lec = lectures[lecOrId] || { id: lecOrId, url: optionalUrl, title: 'محاضرة فيديو' };
    } else {
      lec = lecOrId;
    }
    
    trackVideoPlay(lec.id);
    setActiveLecture(lec);
    setPlayingPdfUrl(null); // close PDF
    
    const url = lec.url || optionalUrl || '';
    let videoId = '';
    if (url.includes('embed/')) videoId = url.split('embed/')[1].split('?')[0];
    else if (url.includes('v=')) videoId = url.split('v=')[1].split('&')[0];
    else if (url.includes('youtu.be/')) videoId = url.split('youtu.be/')[1].split('?')[0];
    else videoId = url.trim();

    setPlayingVideoUrl(`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`);
  };

  // Play PDF
  const handlePlayPdf = (lec) => {
    trackVideoPlay(lec.id);
    setActiveLecture(lec);
    setPlayingVideoUrl(null); // close video
    setPlayingPdfUrl(lec.pdfUrl);
  };

  // Start Quiz
  const handleStartQuiz = (lecId) => {
    const lecQuestions = Object.values(questions).filter(q => q.lecId === lecId);
    if (lecQuestions.length === 0) {
      alert('لا توجد أسئلة مخصصة لهذا الامتحان حالياً.');
      return;
    }

    // Check oneTime restriction
    const isOneTime = lecQuestions.some(q => q.oneTime);
    if (isOneTime) {
      const alreadyTaken = quizResults.find(r => r.phone === user.phone && r.lecId === lecId);
      if (alreadyTaken) {
        alert(`هذا الامتحان مسموح بمحاولته مرة واحدة فقط. نتيجتك السابقة: ${alreadyTaken.score}%`);
        return;
      }
    }

    setActiveQuizLec(lecId);
    setSelectedAnswers({});
    setIsQuizSubmitted(false);

    const maxTimer = Math.max(...lecQuestions.map(q => q.timer || 0));
    if (maxTimer > 0) {
      setQuizTimer(maxTimer * 60);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = setInterval(() => {
        setQuizTimer(prev => {
          if (prev <= 1) {
            clearInterval(timerIntervalRef.current);
            handleAutoSubmitQuiz(lecId, lecQuestions);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      setQuizTimer(0);
    }
  };

  // Quiz Option Click
  const handleSelectAnswer = (qId, optionIdx) => {
    if (isQuizSubmitted) return;
    setSelectedAnswers(prev => ({ ...prev, [qId]: optionIdx }));
  };

  // Auto Submit Quiz
  const handleAutoSubmitQuiz = (lecId, lecQuestions) => {
    alert('انتهى وقت الامتحان! سيتم حفظ إجاباتك وعرض نتيجتك الآن.');
    submitQuizLogic(lecId, lecQuestions);
  };

  // Submit Quiz Manual
  const handleSubmitQuiz = (lecId) => {
    const lecQuestions = Object.values(questions).filter(q => q.lecId === lecId);
    const totalQuestions = lecQuestions.length;
    const answeredCount = Object.keys(selectedAnswers).length;

    if (answeredCount < totalQuestions) {
      if (!window.confirm(`أنت لم تجب على ${totalQuestions - answeredCount} أسئلة بعد. هل تريد الإرسال على أية حال؟`)) {
        return;
      }
    }

    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
    }
    submitQuizLogic(lecId, lecQuestions);
  };

  // Quiz Submission Math & DB Save
  const submitQuizLogic = (lecId, lecQuestions) => {
    let scoreCount = 0;
    const reviewData = lecQuestions.map(q => {
      const userAns = selectedAnswers[q.id];
      const isCorrect = userAns !== undefined && userAns === q.correct;
      if (isCorrect) scoreCount++;
      return {
        ...q,
        userAns,
        isCorrect
      };
    });

    const pctScore = Math.round((scoreCount / lecQuestions.length) * 100);
    setQuizScore(pctScore);
    setQuizReviewQuestions(reviewData);
    setIsQuizSubmitted(true);

    // Save to Database
    const lecTitle = lectures[lecId]?.title || 'امتحان درس';
    db.saveQuizResult(user.phone, user.name, lecId, lecTitle, pctScore);
    
    // Automatically send score via WhatsApp if enabled
    db.sendWhatsAppScore(user.name, pctScore, lecTitle, user.parentPhone)
      .then(res => {
        if (res.success) {
          console.log("WhatsApp message sent to parent successfully!");
        }
      });

    // Update local states
    syncDB();
  };

  // Format Timer View
  const formatTimer = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Get Rank List filtered
  const filteredRankList = () => {
    let results = [...quizResults];
    if (rankFilterLec) {
      results = results.filter(r => r.lecId === rankFilterLec);
    }
    return results.sort((a, b) => b.score - a.score || b.time - a.time);
  };

  // Get Avatar based on level
  const getStudentAvatar = () => {
    if (user.role === 'admin') return pharaohWarrior;
    if (user.level === '1') return sphinxCharacter;
    if (user.level === '2') return scribeCharacter;
    return pharaohMascot;
  };

  // Stats Calculations
  const myResults = quizResults.filter(r => r.phone === user.phone);
  const myExamsCount = myResults.length;
  
  const myLevelLectures = Object.values(lectures).filter(
    l => user.role === 'admin' || l.chId.includes(user.level)
  );
  
  const totalLevelExams = myLevelLectures.filter(
    l => Object.values(questions).some(q => q.lecId === l.id)
  ).length;

  const totalLevelVideos = myLevelLectures.length;
  const watchedCount = Object.keys(watchedLectures).filter(id => lectures[id]).length;

  const examProgressPct = totalLevelExams > 0 ? Math.round((myExamsCount / totalLevelExams) * 100) : 0;
  const videoProgressPct = totalLevelVideos > 0 ? Math.round((watchedCount / totalLevelVideos) * 100) : 0;
  const averageGrade = myExamsCount > 0 ? Math.round(myResults.reduce((acc, curr) => acc + curr.score, 0) / myExamsCount) : 0;

  // Toggle Accordion Week
  const toggleWeek = (weekId) => {
    setExpandedWeeks(prev => ({ ...prev, [weekId]: !prev[weekId] }));
  };

  // Handle Print Action
  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className={`${isDark ? 'bg-slate-900 text-white' : 'bg-gray-50 text-slate-800'} min-h-screen pb-12 transition-colors duration-300 font-tajawal`}>
      
      {/* Printable Area - Hidden on screen */}
      <div id="printable-report" className="hidden p-8 font-tajawal text-right bg-white text-black leading-relaxed" dir="rtl">
        <div className="text-center border-b-2 border-slate-300 pb-4 mb-6">
          <h1 className="text-2xl font-bold font-cairo">منصة الأستاذ محمد علي للتاريخ والجغرافيا</h1>
          <p className="text-sm text-slate-500 mt-1">التقرير الأكاديمي الشهري لمتابعة أداء الطالب</p>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mb-6 text-sm border border-slate-200 p-4 rounded-xl">
          <p><strong>اسم الطالب:</strong> {user.name}</p>
          <p><strong>رقم الهاتف:</strong> {user.phone}</p>
          <p><strong>الصف الدراسي:</strong> {user.level === '1' ? 'الصف الأول الثانوي' : user.level === '2' ? 'الصف الثاني الثانوي' : 'الصف الثالث الثانوي'}</p>
          <p><strong>رقم ولي الأمر:</strong> {user.parentPhone || 'غير مسجل'}</p>
          <p><strong>المحافظة:</strong> {user.governorate || 'البحيرة'}</p>
          <p><strong>نوع التعليم:</strong> {user.track || 'عام'}</p>
        </div>

        <h3 className="text-lg font-bold border-r-4 border-slate-700 pr-2 mb-4 font-cairo">إحصائيات التحصيل الدراسي</h3>
        <div className="grid grid-cols-3 gap-4 mb-6 text-center">
          <div className="border border-slate-200 p-3 rounded-xl">
            <span className="block text-xs text-slate-500">نسبة حضور الامتحانات</span>
            <span className="text-xl font-bold">{examProgressPct}%</span>
            <p className="text-[10px] text-slate-400 mt-1">{myExamsCount} من أصل {totalLevelExams}</p>
          </div>
          <div className="border border-slate-200 p-3 rounded-xl">
            <span className="block text-xs text-slate-500">نسبة مشاهدة الشروحات</span>
            <span className="text-xl font-bold">{videoProgressPct}%</span>
            <p className="text-[10px] text-slate-400 mt-1">{watchedCount} من أصل {totalLevelVideos}</p>
          </div>
          <div className="border border-slate-200 p-3 rounded-xl">
            <span className="block text-xs text-slate-500">متوسط الدرجات</span>
            <span className="text-xl font-bold">{averageGrade}%</span>
          </div>
        </div>

        <h3 className="text-lg font-bold border-r-4 border-slate-700 pr-2 mb-4 font-cairo">سجل نتائج الاختبارات تفصيلياً</h3>
        <table className="w-full border-collapse border border-slate-200 text-sm">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-200 p-2 text-right">التسلسل</th>
              <th className="border border-slate-200 p-2 text-right">اسم الدرس / المحاضرة</th>
              <th className="border border-slate-200 p-2 text-center">الدرجة الحاصل عليها</th>
              <th className="border border-slate-200 p-2 text-center">التاريخ</th>
            </tr>
          </thead>
          <tbody>
            {myResults.length === 0 ? (
              <tr>
                <td colSpan="4" className="border border-slate-200 p-4 text-center text-slate-400">لا توجد اختبارات مسجلة</td>
              </tr>
            ) : (
              myResults.map((res, index) => (
                <tr key={res.id}>
                  <td className="border border-slate-200 p-2 text-right">{index + 1}</td>
                  <td className="border border-slate-200 p-2 text-right">{res.lecTitle}</td>
                  <td className="border border-slate-200 p-2 text-center font-bold">{res.score}%</td>
                  <td className="border border-slate-200 p-2 text-center">{new Date(res.time).toLocaleDateString('ar-EG')}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <div className="mt-12 flex justify-between items-center text-sm border-t border-slate-200 pt-6">
          <div className="text-center">
            <p className="font-bold">توقيع ولي الأمر</p>
            <div className="w-32 h-12 border-b border-dashed border-slate-400 mx-auto mt-2"></div>
          </div>
          <div className="text-center">
            <p className="font-bold">توقيع الإدارة (م/ محمد علي)</p>
            <div className="w-32 h-12 border-b border-dashed border-slate-400 mx-auto mt-2"></div>
          </div>
        </div>
      </div>

      {/* Screen Layout Wrapper */}
      <div className="print:hidden">
        
        {/* Modern Header */}
        <header className={`${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} border-b sticky top-0 z-50 transition-colors duration-300 shadow-sm`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex justify-between items-center">
            
            {/* Logo area */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-egypt-darkGreen text-egypt-royalGold rounded-xl flex items-center justify-center font-bold text-lg shadow-md">
                👑
              </div>
              <div>
                <span className={`block font-cairo text-sm sm:text-base font-black ${isDark ? 'text-egypt-royalGold' : 'text-egypt-darkGreen'}`}>The King 👑</span>
                <span className={`block font-tajawal text-[9px] ${isDark ? 'text-slate-400' : 'text-gray-400'}`}>منصة الأستاذ محمد علي التعليمية</span>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-3 sm:gap-4">
              
              {/* Notification icon */}
              <button className={`w-10 h-10 rounded-xl ${isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-300' : 'bg-gray-100 hover:bg-orange-50 text-gray-500'} hover:text-orange-500 flex items-center justify-center transition relative`}>
                <Bell className="w-4 h-4" />
                <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-orange-500 rounded-full"></span>
              </button>

              {/* Refresh DB icon */}
              <button 
                onClick={syncDB}
                className={`w-10 h-10 rounded-xl ${isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-500'} hover:text-egypt-darkGreen flex items-center justify-center transition`}
                title="تحديث البيانات"
              >
                <RefreshCw className="w-4 h-4" />
              </button>

              {/* Theme Switcher */}
              <button
                onClick={() => setIsDark(!isDark)}
                className={`w-10 h-10 rounded-xl ${isDark ? 'bg-slate-800 hover:bg-slate-700 text-yellow-400' : 'bg-gray-100 hover:bg-gray-200 text-gray-500'} flex items-center justify-center transition`}
              >
                {isDark ? <Sun className="w-4 h-4 text-yellow-400" /> : <Moon className="w-4 h-4" />}
              </button>

              {/* Logout Button */}
              <button
                onClick={onLogout}
                className={`${isDark ? 'border-egypt-green/60 text-egypt-royalGold hover:bg-green-950/25' : 'border-egypt-green/40 text-egypt-green hover:bg-green-50'} bg-transparent border font-cairo text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 transition`}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">تسجيل الخروج</span>
              </button>
            </div>

          </div>
        </header>

        {/* Scrollable Horizontal 10 Tabs Navigation Bar */}
        <div className={`${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} border-b transition-colors duration-300 shadow-sm sticky top-20 z-40`}>
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center gap-2 py-3 overflow-x-auto whitespace-nowrap scrollbar-thin">
              
              {[
                { id: 'profile', name: 'ملف الطالب', icon: <User className="w-4 h-4" /> },
                { id: 'my_courses', name: 'كورساتي', icon: <BookOpen className="w-4 h-4" /> },
                { id: 'all_courses', name: 'جميع الكورسات', icon: <Award className="w-4 h-4" /> },
                { id: 'views_details', name: 'تفاصيل المشاهدات', icon: <Camera className="w-4 h-4" /> },
                { id: 'invoices', name: 'الفواتير', icon: <Wallet className="w-4 h-4" /> },
                { id: 'results', name: 'نتائجك', icon: <FileText className="w-4 h-4" /> },
                { id: 'level_indicator', name: 'مؤشر المستوى', icon: <Percent className="w-4 h-4" /> },
                { id: 'my_points', name: 'نقاطي', icon: <Trophy className="w-4 h-4" /> },
                { id: 'favorites', name: 'المفضلة', icon: <Star className="w-4 h-4" /> },
                { id: 'top_10', name: 'أعلى 10', icon: <Trophy className="w-4 h-4" /> },
                { id: 'forum', name: 'المنتدى الطلابي', icon: <MessageSquare className="w-4 h-4" /> },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSelectedCourse(null);
                    setPlayingVideoUrl(null);
                    setActiveQuizLec(null);
                  }}
                  className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-cairo text-xs font-bold transition duration-200 select-none ${
                    activeTab === tab.id
                      ? 'bg-egypt-darkGreen text-white shadow-md'
                      : isDark
                        ? 'text-slate-400 hover:text-slate-200 bg-slate-800 hover:bg-slate-700'
                        : 'text-slate-500 hover:text-slate-700 bg-gray-100 hover:bg-gray-200'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.name}</span>
                </button>
              ))}

            </div>
          </div>
        </div>

        {/* Main Workspace */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          
          
            {/* ----------------- المنتدى الطلابي ----------------- */}
            {activeTab === 'forum' && (
              <div id="forum-tab" className="space-y-6 max-w-3xl mx-auto">
                {/* Create Post Form */}
                <div className={`p-4 rounded-2xl border ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} shadow-sm`}>
                  <div className="flex gap-3">
                    <div className="w-10 h-10 rounded-full bg-egypt-darkGreen text-white flex items-center justify-center font-bold font-cairo shrink-0">
                      {user.name.charAt(0)}
                    </div>
                    <form onSubmit={handleAddForumPost} className="flex-1">
                      <textarea
                        value={newPostContent}
                        onChange={(e) => setNewPostContent(e.target.value)}
                        placeholder="شارك زملائك سؤالك أو استفسارك هنا..."
                        className={`w-full bg-transparent border-none focus:ring-0 resize-none p-2 font-tajawal ${isDark ? 'text-gray-200 placeholder-slate-500' : 'text-gray-800 placeholder-gray-400'}`}
                        rows="3"
                      />
                      <div className="flex justify-end mt-2">
                        <button 
                          type="submit"
                          disabled={!newPostContent.trim()}
                          className="bg-egypt-green hover:bg-egypt-darkGreen text-white px-5 py-2 rounded-xl text-sm font-bold font-cairo flex items-center gap-2 transition disabled:opacity-50"
                        >
                          <Send className="w-4 h-4" />
                          نشر
                        </button>
                      </div>
                    </form>
                  </div>
                </div>

                {/* Posts Feed */}
                <div className="space-y-6">
                  {forumPosts.map(post => {
                    const isLikedByMe = post.likes && post.likes[user.phone];
                    const likesCount = post.likes ? Object.keys(post.likes).length : 0;
                    const commentsArray = post.comments ? Object.values(post.comments).sort((a,b)=>a.timestamp - b.timestamp) : [];

                    return (
                      <div key={post.id} className={`rounded-2xl border overflow-hidden ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} shadow-sm`}>
                        {/* Post Header */}
                        <div className="p-4 flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold shrink-0 ${post.role === 'admin' ? 'bg-egypt-royalGold text-black text-xl' : 'bg-slate-200 text-slate-800 text-sm'}`}>
                              {post.role === 'admin' ? '👑' : post.name.charAt(0)}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className={`font-cairo font-bold ${isDark ? 'text-gray-100' : 'text-gray-800'}`}>{post.name}</span>
                                {post.role === 'admin' && <span className="bg-egypt-royalGold/20 text-egypt-royalGold text-[10px] px-2 py-0.5 rounded-full font-bold">الإدارة</span>}
                              </div>
                              <span className={`text-xs font-tajawal ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                                {new Date(post.timestamp).toLocaleString('ar-EG', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          </div>
                          {user.role === 'admin' && (
                            <button onClick={() => { if(window.confirm('حذف المنشور؟')) { db.deleteForumPost(post.id); syncDB(); } }} className="text-red-500 hover:bg-red-50 p-2 rounded-xl transition">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        {/* Post Content */}
                        <div className={`px-4 pb-4 font-tajawal whitespace-pre-wrap ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                          {post.content}
                        </div>

                        {/* Post Actions */}
                        <div className={`px-4 py-2 border-t border-b flex items-center gap-4 ${isDark ? 'border-slate-700/50' : 'border-slate-100'}`}>
                          <button 
                            onClick={() => handleToggleLike(post.id)}
                            className={`flex items-center gap-1.5 text-sm font-bold font-cairo transition ${isLikedByMe ? 'text-red-500' : isDark ? 'text-slate-400 hover:text-red-400' : 'text-slate-500 hover:text-red-500'}`}
                          >
                            <Heart className={`w-4 h-4 ${isLikedByMe ? 'fill-current' : ''}`} />
                            {likesCount > 0 && <span>{likesCount}</span>}
                            <span className="hidden sm:inline">إعجاب</span>
                          </button>
                          <div className={`flex items-center gap-1.5 text-sm font-bold font-cairo ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                            <MessageCircle className="w-4 h-4" />
                            {commentsArray.length > 0 && <span>{commentsArray.length}</span>}
                            <span className="hidden sm:inline">تعليق</span>
                          </div>
                        </div>

                        {/* Comments Section */}
                        <div className={`bg-slate-50/50 ${isDark ? 'bg-slate-900/50' : ''}`}>
                          {commentsArray.length > 0 && (
                            <div className="px-4 py-3 space-y-3">
                              {commentsArray.map(comment => (
                                <div key={comment.id} className="flex gap-3">
                                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${comment.role === 'admin' ? 'bg-egypt-royalGold text-black text-sm' : 'bg-slate-200 text-slate-800'}`}>
                                    {comment.role === 'admin' ? '👑' : comment.name.charAt(0)}
                                  </div>
                                  <div className={`flex-1 rounded-2xl rounded-tr-none p-3 ${isDark ? 'bg-slate-800' : 'bg-white'} border ${isDark ? 'border-slate-700' : 'border-slate-100'} shadow-sm`}>
                                    <div className="flex items-center gap-2 mb-1">
                                      <span className={`font-cairo font-bold text-xs ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>{comment.name}</span>
                                      {comment.role === 'admin' && <span className="bg-egypt-royalGold/20 text-egypt-royalGold text-[9px] px-1.5 py-0.5 rounded-full font-bold">الإدارة</span>}
                                      <span className={`text-[10px] font-tajawal ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                                        {new Date(comment.timestamp).toLocaleString('ar-EG', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                      </span>
                                    </div>
                                    <p className={`text-sm font-tajawal whitespace-pre-wrap ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{comment.content}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Add Comment Input */}
                          <div className="p-4 pt-2">
                            <form onSubmit={(e) => handleAddComment(e, post.id)} className="flex gap-2">
                              <input
                                type="text"
                                value={newCommentContents[post.id] || ''}
                                onChange={(e) => setNewCommentContents({...newCommentContents, [post.id]: e.target.value})}
                                placeholder="اكتب تعليقاً..."
                                className={`flex-1 rounded-full px-4 py-2 text-sm border focus:ring-1 focus:ring-egypt-green outline-none font-tajawal ${isDark ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-500' : 'bg-white border-slate-200 text-gray-800 placeholder-gray-400'}`}
                              />
                              <button 
                                type="submit"
                                disabled={!newCommentContents[post.id]?.trim()}
                                className="w-10 h-10 rounded-full bg-egypt-green hover:bg-egypt-darkGreen text-white flex items-center justify-center transition disabled:opacity-50 shrink-0"
                              >
                                <Send className="w-4 h-4" />
                              </button>
                            </form>
                          </div>
                        </div>

                      </div>
                    );
                  })}

                  {forumPosts.length === 0 && (
                    <div className="text-center py-12">
                      <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-4xl">💭</div>
                      <p className="text-lg font-bold text-gray-400 font-cairo">لا توجد منشورات حتى الآن</p>
                      <p className="text-sm text-gray-500 font-tajawal mt-1">كن أول من يشارك فكرة أو سؤال في المنتدى الطلابي!</p>
                    </div>
                  )}
                </div>
              </div>
            )}
            {/* ---------------------------------------------------- */}

          {/* Tab Banner Header */}
          <div className="text-center mb-8">
            <h1 className={`text-xl sm:text-2xl font-black font-cairo ${isDark ? 'text-egypt-royalGold' : 'text-egypt-darkGreen'} inline-flex items-center gap-2 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} border py-3.5 px-8 rounded-full shadow-sm`}>
              <span>🍏</span>
              <span>
                {activeTab === 'profile' && 'ملف الطالب'}
                {activeTab === 'my_courses' && 'كورساتي'}
                {activeTab === 'all_courses' && 'جميع الكورسات'}
                {activeTab === 'views_details' && 'تفاصيل المشاهدات'}
                {activeTab === 'invoices' && 'الفواتير'}
                {activeTab === 'results' && 'نتائجك'}
                {activeTab === 'level_indicator' && 'مؤشر المستوى'}
                {activeTab === 'my_points' && 'نقاطي'}
                {activeTab === 'favorites' && 'المفضلة'}
                {activeTab === 'top_10' && 'أعلى 10'}
                {activeTab === 'forum' && 'المنتدى الطلابي'}
              </span>
              <span>🍏</span>
            </h1>
            
            {/* Refund Policy Button */}
            <div className="mt-4">
              <button 
                onClick={() => alert('سياسة الاسترجاع: يمكن استرداد قيمة الكورس بالكامل خلال 48 ساعة من الاشتراك بشرط عدم تشغيل أكثر من محاضرة واحدة.')}
                className="bg-egypt-green hover:bg-egypt-darkGreen text-white font-cairo text-xs font-bold px-6 py-2.5 rounded-full transition shadow-sm"
              >
                سياسة الاسترجاع
              </button>
            </div>
          </div>

          {/* TAB 1: STUDENT PROFILE */}
          {activeTab === 'profile' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Stats Column (Left) */}
              <div className="lg:col-span-4 space-y-4">
                <div className={`${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} border p-6 rounded-3xl transition-colors shadow-sm space-y-4`}>
                  <h3 className={`font-cairo font-bold text-sm text-slate-400 pb-2 border-b ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>إحصائياتك</h3>
                  
                  {/* Exams Stats (Oval style) */}
                  <div className={`flex items-center gap-4 ${isDark ? 'bg-gradient-to-r from-red-950/20 to-red-900/5 border-red-900/20' : 'bg-gradient-to-r from-red-50 to-red-100/30 border-red-100'} p-4 rounded-[40px] border hover:scale-[1.02] transition duration-200`}>
                    <div className="w-14 h-14 bg-red-500 text-white rounded-full flex items-center justify-center text-xl shrink-0 shadow-md">
                      📝
                    </div>
                    <div>
                      <span className={`block text-[10px] ${isDark ? 'text-gray-500' : 'text-gray-400'} font-bold`}>نسبة الاختبارات</span>
                      <span className={`block font-cairo font-black text-lg ${isDark ? 'text-red-400' : 'text-red-600'}`}>{examProgressPct}%</span>
                      <span className="block text-[9px] text-gray-500 font-medium">{myExamsCount} امتحان من {totalLevelExams}</span>
                    </div>
                  </div>

                  {/* Videos Stats (Oval style) */}
                  <div className={`flex items-center gap-4 ${isDark ? 'bg-gradient-to-r from-green-950/20 to-green-900/5 border-green-900/20' : 'bg-gradient-to-r from-green-50 to-green-100/30 border-green-100'} p-4 rounded-[40px] border hover:scale-[1.02] transition duration-200`}>
                    <div className="w-14 h-14 bg-green-550 text-white rounded-full flex items-center justify-center text-xl shrink-0 shadow-md">
                      📹
                    </div>
                    <div>
                      <span className={`block text-[10px] ${isDark ? 'text-gray-500' : 'text-gray-400'} font-bold`}>نسبة المشاهدة</span>
                      <span className={`block font-cairo font-black text-lg ${isDark ? 'text-green-400' : 'text-green-600'}`}>{videoProgressPct}%</span>
                      <span className="block text-[9px] text-gray-500 font-medium">{watchedCount} فيديو من {totalLevelVideos}</span>
                    </div>
                  </div>

                  {/* Grades Stats (Oval style) */}
                  <div className={`flex items-center gap-4 ${isDark ? 'bg-gradient-to-r from-blue-950/20 to-blue-900/5 border-blue-900/20' : 'bg-gradient-to-r from-blue-50 to-blue-100/30 border-blue-100'} p-4 rounded-[40px] border hover:scale-[1.02] transition duration-200`}>
                    <div className="w-14 h-14 bg-blue-500 text-white rounded-full flex items-center justify-center text-xl shrink-0 shadow-md">
                      ✅
                    </div>
                    <div>
                      <span className={`block text-[10px] ${isDark ? 'text-gray-500' : 'text-gray-400'} font-bold`}>نسبة الدرجات</span>
                      <span className={`block font-cairo font-black text-lg ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>{averageGrade}%</span>
                      <span className="block text-[9px] text-gray-500 font-medium">متوسط أداء الاختبارات</span>
                    </div>
                  </div>

                  {/* Print Report Button */}
                  <button
                    onClick={handlePrintReport}
                    className={`w-full ${isDark ? 'bg-slate-700 hover:bg-slate-600' : 'bg-slate-800 hover:bg-slate-900'} text-white font-cairo font-bold text-xs py-3.5 rounded-2xl flex items-center justify-center gap-1.5 shadow transition duration-200 mt-2`}
                  >
                    <Printer className="w-4 h-4" />
                    <span>طباعة التقرير الشهري للأداء 🖨️</span>
                  </button>

                </div>
              </div>

              {/* User Details Column (Middle) */}
              <div className="lg:col-span-5">
                <div className={`${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} border p-8 rounded-3xl transition-colors shadow-sm space-y-6`}>
                  <h3 className={`font-cairo font-bold text-sm text-slate-400 pb-2 border-b ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>بيانات المستخدم</h3>
                  
                  <div className="text-center sm:text-right">
                    <h2 className={`font-cairo font-black text-2xl ${isDark ? 'text-egypt-royalGold' : 'text-egypt-green'} mb-4`}>{user.name}</h2>
                  </div>

                  <div className="space-y-4">
                    <div className={`flex items-center gap-3 ${isDark ? 'bg-slate-800' : 'bg-gray-50'} px-4 py-3 rounded-2xl`}>
                      <span className="text-lg">📞</span>
                      <div>
                        <span className="block text-[10px] text-gray-400 font-bold">رقم الطالب</span>
                        <span className={`block text-sm font-semibold font-cairo ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{user.phone}</span>
                      </div>
                    </div>

                    <div className={`flex items-center gap-3 ${isDark ? 'bg-slate-800' : 'bg-gray-50'} px-4 py-3 rounded-2xl`}>
                      <span className="text-lg">👥</span>
                      <div>
                        <span className="block text-[10px] text-gray-400 font-bold">رقم ولي الأمر</span>
                        <span className={`block text-sm font-semibold font-cairo ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{user.parentPhone || 'غير مسجل'}</span>
                      </div>
                    </div>

                    <div className={`flex items-center gap-3 ${isDark ? 'bg-slate-800' : 'bg-gray-50'} px-4 py-3 rounded-2xl`}>
                      <span className="text-lg">📍</span>
                      <div>
                        <span className="block text-[10px] text-gray-400 font-bold">المحافظة</span>
                        <span className={`block text-sm font-semibold font-tajawal ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{user.governorate || 'البحيرة'}</span>
                      </div>
                    </div>

                    <div className={`flex items-center gap-3 ${isDark ? 'bg-slate-800' : 'bg-gray-50'} px-4 py-3 rounded-2xl`}>
                      <span className="text-lg">🏫</span>
                      <div>
                        <span className="block text-[10px] text-gray-400 font-bold">نوع التعليم</span>
                        <span className={`block text-sm font-semibold font-tajawal ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{user.track || 'عام'}</span>
                      </div>
                    </div>

                    <div className={`flex items-center gap-3 ${isDark ? 'bg-slate-800' : 'bg-gray-50'} px-4 py-3 rounded-2xl`}>
                      <span className="text-lg">📖</span>
                      <div>
                        <span className="block text-[10px] text-gray-400 font-bold">الصف الدراسي</span>
                        <span className={`block text-sm font-semibold font-tajawal ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                          {user.level === '1' ? 'الصف الأول الثانوي' : user.level === '2' ? 'الصف الثاني الثانوي' : 'الصف الثالث الثانوي'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Collapsible Change Password section */}
                  <hr className={`${isDark ? 'border-slate-800' : 'border-slate-100'} my-4`} />
                  <div className="space-y-3 font-tajawal text-right">
                    <button
                      type="button"
                      onClick={() => setShowChangePass(!showChangePass)}
                      className={`text-xs font-bold ${isDark ? 'text-egypt-royalGold' : 'text-egypt-green'} hover:underline font-cairo flex items-center gap-1.5`}
                    >
                      🔑 {showChangePass ? 'إلغاء تعديل كلمة المرور' : 'تغيير كلمة المرور الخاصة بك'}
                    </button>
                    
                    {showChangePass && (
                      <form onSubmit={handleChangePassword} className="space-y-3 mt-3">
                        <div className="space-y-1">
                          <label className="text-[10px] text-gray-400 font-bold">كلمة المرور الحالية:</label>
                          <input
                            type="password"
                            required
                            value={currentPassInput}
                            onChange={(e) => setCurrentPassInput(e.target.value)}
                            className={`w-full ${isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-800'} border rounded-xl px-3.5 py-2 text-xs outline-none focus:border-egypt-gold transition`}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-gray-400 font-bold">كلمة المرور الجديدة:</label>
                          <input
                            type="password"
                            required
                            value={newPassInput}
                            onChange={(e) => setNewPassInput(e.target.value)}
                            className={`w-full ${isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-800'} border rounded-xl px-3.5 py-2 text-xs outline-none focus:border-egypt-gold transition`}
                          />
                        </div>
                        <button
                          type="submit"
                          className="w-full bg-egypt-darkGreen text-white font-cairo font-bold text-xs py-2.5 rounded-xl hover:bg-egypt-green transition shadow-sm"
                        >
                          تحديث كلمة المرور
                        </button>
                      </form>
                    )}
                  </div>

                </div>
              </div>

              {/* Avatar Column (Right) */}
              <div className="lg:col-span-3">
                <div className={`${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} border p-8 rounded-3xl transition-colors shadow-sm text-center space-y-6`}>
                  
                  <div className={`relative w-40 h-40 mx-auto rounded-full ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-egypt-darkGreen/15'} border-4 overflow-hidden shadow-inner flex items-center justify-center`}>
                    <img
                      src={getStudentAvatar()}
                      alt="Student Avatar"
                      className="w-36 h-36 object-contain"
                    />
                  </div>

                  <div className="space-y-3">
                    {/* Status Badge */}
                    <div className={`inline-block bg-blue-500/10 ${isDark ? 'text-blue-400' : 'text-blue-600'} font-cairo font-bold text-xs px-5 py-1.5 rounded-full border border-blue-500/20`}>
                      {user.status || 'مبتدئ'}
                    </div>

                    {/* Points Box */}
                    <div className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-egypt-darkGreen/5 border-egypt-darkGreen/10'} border p-4 rounded-2xl`}>
                      <span className={`block text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'} font-bold`}>النقاط</span>
                      <span className={`font-cairo font-black text-3xl ${isDark ? 'text-egypt-royalGold' : 'text-egypt-green'}`}>{user.points || 1}</span>
                    </div>
                  </div>

                </div>
              </div>

            </div>
          )}

          {/* TAB 2: MY COURSES */}
          {activeTab === 'my_courses' && (
            <div className="space-y-6">
              
              {/* Accordion Units Display */}
              {selectedCourse ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  
                  {/* Left Column: Units list sidebar */}
                  <div className="lg:col-span-3 space-y-4">
                    <div className={`${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} border p-6 rounded-3xl transition-colors shadow-sm space-y-4`}>
                      <h3 className={`font-cairo font-bold text-xs text-slate-400 pb-2 border-b ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>📖 الوحدات</h3>
                      <button 
                        onClick={() => setSelectedCourse(null)}
                        className="w-full text-right bg-egypt-darkGreen text-white font-cairo text-xs font-bold p-3.5 rounded-2xl hover:bg-egypt-green transition flex justify-between items-center"
                      >
                        <span>الكورس: {selectedCourse.title.substring(0, 20)}...</span>
                        <span>◀</span>
                      </button>
                    </div>
                  </div>

                  {/* Right Column: Weeks Accordions and Video Player */}
                  <div className="lg:col-span-9 space-y-6">
                    
                    {/* Active Video Player */}
                    {playingVideoUrl && (
                      <div className={`${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} border p-4 rounded-3xl shadow-sm transition-colors relative overflow-hidden`}>
                        <div className="security-watermark select-none text-[8px] sm:text-xs">
                          {user.name} | {user.phone}
                        </div>

                        <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black shadow-inner">
                          <iframe
                            className="absolute inset-0 w-full h-full"
                            src={playingVideoUrl}
                            title="الشرح المرئي"
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          ></iframe>
                        </div>

                        <div className={`p-3 ${isDark ? 'bg-slate-800' : 'bg-gray-50'} rounded-xl mt-3 flex justify-between items-center text-xs`}>
                          <span className={`font-tajawal ${isDark ? 'text-gray-300' : 'text-gray-500'} flex items-center gap-1.5`}>
                            <AlertCircle className="w-4 h-4 text-orange-500" />
                            تنبيه أمني: شاشة العرض محمية بعلامات مائية تتضمن اسمك وهاتفك.
                          </span>
                          <button
                            onClick={() => { setPlayingVideoUrl(null); setActiveLecture(null); }}
                            className="font-bold text-red-600 hover:underline font-cairo"
                          >
                            إغلاق الشاشة ✕
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Active PDF Viewer */}
                    {playingPdfUrl && (
                      <div className={`${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} border p-4 rounded-3xl shadow-sm transition-colors relative overflow-hidden`}>
                        <div className="security-watermark select-none text-[8px] sm:text-xs">
                          {user.name} | {user.phone}
                        </div>

                        <div className="relative w-full h-[600px] rounded-2xl overflow-hidden bg-slate-100 shadow-inner">
                          <iframe
                            className="absolute inset-0 w-full h-full"
                            src={`${playingPdfUrl}#toolbar=0`}
                            title="عرض ملف الـ PDF"
                            frameBorder="0"
                          ></iframe>
                        </div>

                        <div className={`p-3 ${isDark ? 'bg-slate-800' : 'bg-gray-50'} rounded-xl mt-3 flex justify-between items-center text-xs`}>
                          <span className={`font-tajawal ${isDark ? 'text-gray-300' : 'text-gray-500'} flex items-center gap-1.5`}>
                            <AlertCircle className="w-4 h-4 text-orange-500" />
                            تنبيه أمني: شاشة العرض محمية بعلامات مائية تتضمن اسمك وهاتفك.
                          </span>
                          <div className="flex gap-2">
                            <a
                              href={playingPdfUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="font-bold text-egypt-darkGreen hover:underline font-cairo"
                            >
                              فتح في نافذة جديدة ↗
                            </a>
                            <span className="text-gray-300">|</span>
                            <button
                              onClick={() => { setPlayingPdfUrl(null); setActiveLecture(null); }}
                              className="font-bold text-red-600 hover:underline font-cairo"
                            >
                              إغلاق الشاشة ✕
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Active Quiz Engine */}
                    {activeQuizLec && (
                      <div className={`${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} border p-6 sm:p-8 rounded-3xl shadow-sm transition-colors space-y-6`}>
                        <div className={`flex justify-between items-center border-b ${isDark ? 'border-slate-800' : 'border-slate-100'} pb-4`}>
                          <div>
                            <h3 className={`font-cairo font-black text-base sm:text-lg ${isDark ? 'text-egypt-royalGold' : 'text-egypt-darkGreen'}`}>
                              امتحان تفاعلي: {lectures[activeQuizLec]?.title}
                            </h3>
                            <span className="text-xs text-gray-400">أجب عن كافة الأسئلة ثم اضغط على إرسال الإجابات.</span>
                          </div>

                          {quizTimer > 0 && !isQuizSubmitted && (
                            <div className="bg-red-50 text-red-600 px-4 py-2 rounded-xl flex items-center gap-1.5 font-bold text-xs sm:text-sm animate-pulse border border-red-100">
                              <span>{formatTimer(quizTimer)}</span>
                            </div>
                          )}
                        </div>

                        {/* Questions list */}
                        <div className="space-y-6">
                          {(isQuizSubmitted ? quizReviewQuestions : Object.values(questions).filter(q => q.lecId === activeQuizLec)).map((q, idx) => {
                            const studentAns = selectedAnswers[q.id];
                            return (
                              <div
                                key={q.id}
                                className={`p-5 rounded-2xl border transition ${
                                  isQuizSubmitted
                                    ? q.isCorrect
                                      ? 'bg-green-50/60 border-green-200'
                                      : 'bg-red-50/30 border-red-200'
                                    : (isDark ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-100')
                                }`}
                              >
                                <h4 className={`font-cairo font-bold text-sm ${isDark ? 'text-slate-200' : 'text-slate-800'} mb-4 flex items-start gap-2`}>
                                  <span className={`${isDark ? 'bg-slate-700 text-slate-200' : 'bg-slate-200 text-slate-700'} w-5 h-5 rounded-full flex items-center justify-center text-[10px] shrink-0 mt-0.5 font-bold`}>
                                    {idx + 1}
                                  </span>
                                  <span>{q.text}</span>
                                </h4>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  {[q.a, q.b, q.c, q.d].map((opt, oIdx) => {
                                    let btnStyle = `${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} border ${isDark ? 'text-gray-300' : 'text-gray-700'} hover:border-egypt-gold/30`;
                                    let icon = null;

                                    if (isQuizSubmitted) {
                                      const isSelected = studentAns === oIdx;
                                      const isCorrectAnswer = q.correct === oIdx;

                                      if (isCorrectAnswer) {
                                        btnStyle = 'bg-green-600 text-white border-green-600 shadow';
                                        icon = <Check className="w-3.5 h-3.5" />;
                                      } else if (isSelected) {
                                        btnStyle = 'bg-red-600 text-white border-red-600 shadow';
                                        icon = <span className="text-xs">✕</span>;
                                      } else {
                                        btnStyle = `${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} border text-gray-400`;
                                      }
                                    } else {
                                      if (studentAns === oIdx) {
                                        btnStyle = 'bg-egypt-darkGreen text-white border-egypt-darkGreen shadow';
                                      }
                                    }

                                    return (
                                      <button
                                        key={oIdx}
                                        disabled={isQuizSubmitted}
                                        onClick={() => handleSelectAnswer(q.id, oIdx)}
                                        className={`p-3.5 rounded-xl text-right font-tajawal text-xs sm:text-sm font-semibold transition flex justify-between items-center ${btnStyle}`}
                                      >
                                        <span>{opt}</span>
                                        {icon}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Submission feedback */}
                        {isQuizSubmitted ? (
                          <div className="bg-egypt-darkGreen text-white p-6 sm:p-8 rounded-3xl text-center space-y-4 border border-egypt-gold/30">
                            <span className="text-4xl">🏆</span>
                            <h4 className="font-cairo font-black text-xl text-egypt-royalGold">درجتك في الامتحان</h4>
                            <div className="text-5xl font-black font-cairo">{quizScore}%</div>
                            <p className="text-gray-200 font-tajawal text-xs max-w-sm mx-auto leading-relaxed">
                              {quizScore >= 85 ? 'عمل رائع يضاهي الملوك الفراعنة العظام! استمر في تفوقك 👑' : quizScore >= 50 ? 'درجة مقبولة، لكن بطل مثلك يستطيع التفوق التام. راجع أخطاءك! 👍' : 'درجة ضعيفة. ننصح بإعادة مشاهدة محاضرة الشرح ومراجعة الأسئلة بعناية أكبر. 💪'}
                            </p>
                            <button
                              onClick={() => {
                                setActiveQuizLec(null);
                                setIsQuizSubmitted(false);
                              }}
                              className="bg-egypt-royalGold hover:bg-egypt-lightGold text-egypt-darkGreen font-cairo font-bold text-xs px-8 py-2.5 rounded-xl transition mt-2 shadow"
                            >
                              إغلاق ومتابعة المحاضرات
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleSubmitQuiz(activeQuizLec)}
                            className="w-full bg-egypt-royalGold hover:bg-egypt-lightGold text-egypt-darkGreen font-cairo font-black text-sm py-3.5 rounded-2xl shadow transition"
                          >
                            تسليم الإجابات وعرض النتيجة 🚀
                          </button>
                        )}

                      </div>
                    )}

                    {/* Accordion Weeks List */}
                    <div className="space-y-4">
                      
                      {/* Week 1 Accordion */}
                      <div className={`${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} border rounded-3xl overflow-hidden shadow-sm transition-colors`}>
                        <button
                          onClick={() => toggleWeek('week-1')}
                          className={`w-full px-6 py-5 flex justify-between items-center font-cairo font-bold text-sm sm:text-base ${isDark ? 'text-gray-100 bg-slate-800' : 'text-gray-800 bg-gray-50'}`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-lg">🗂️</span>
                            <span>الأسبوع الأول - الشهر الثالث</span>
                          </div>
                          {expandedWeeks['week-1'] ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                        </button>

                        {expandedWeeks['week-1'] && (
                          <div className={`p-4 sm:p-6 space-y-4 divide-y ${isDark ? 'divide-slate-800' : 'divide-slate-100'}`}>
                            {myLevelLectures.map((lec, idx) => {
                              const qCount = Object.values(questions).filter(q => q.lecId === lec.id).length;
                              const isFav = !!favorites[lec.id];
                              
                              const typeIcons = {
                                lecture: '📹',
                                exam: '📝',
                                pdf: '📄'
                              };
                              const typeBadgeStyles = {
                                lecture: `bg-green-500/10 ${isDark ? 'text-green-400' : 'text-green-600'}`,
                                exam: `bg-red-500/10 ${isDark ? 'text-red-400' : 'text-red-600'}`,
                                pdf: `bg-orange-500/10 ${isDark ? 'text-orange-400' : 'text-orange-600'}`
                              };
                              const typeBadgeLabels = {
                                lecture: 'فيديو المحاضرة',
                                exam: 'كويز تفاعلي',
                                pdf: 'ملف PDF'
                              };
                              const currentType = lec.type || 'lecture';

                              return (
                                <div key={lec.id} className="pt-4 first:pt-0 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                                  <div className="flex items-center gap-3">
                                    <span className="text-xl">{typeIcons[currentType] || '📹'}</span>
                                    <div>
                                      <span className={`block font-cairo font-bold text-xs sm:text-sm ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>{lec.title}</span>
                                      <div className="flex flex-wrap items-center gap-2 mt-1">
                                        <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded ${typeBadgeStyles[currentType] || typeBadgeStyles.lecture}`}>
                                          {typeBadgeLabels[currentType] || typeBadgeLabels.lecture}
                                        </span>
                                        {currentType === 'lecture' && <span className="text-[10px] text-gray-400">مدة الفيديو 100.18 دقيقة</span>}
                                      </div>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 justify-end">
                                    
                                    {/* Favorite toggle button */}
                                    <button 
                                      onClick={() => toggleFavorite(lec.id)}
                                      className={`w-9 h-9 rounded-xl flex items-center justify-center border transition ${
                                        isFav 
                                          ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-500' 
                                          : (isDark ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-slate-100') + ' text-gray-400 hover:text-yellow-500'
                                      }`}
                                      title={isFav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
                                    >
                                      <Star className="w-4 h-4 fill-current" />
                                    </button>

                                    {currentType === 'pdf' ? (
                                      <button
                                        onClick={() => handlePlayPdf(lec)}
                                        className="bg-orange-600 hover:bg-orange-700 text-white font-cairo text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 transition"
                                      >
                                        <FileText className="w-3.5 h-3.5" />
                                        عرض الـ PDF
                                      </button>
                                    ) : currentType === 'exam' ? (
                                      <button
                                        onClick={() => handleStartQuiz(lec.id)}
                                        className="bg-red-600 hover:bg-red-700 text-white font-cairo text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 transition"
                                      >
                                        <HelpCircle className="w-3.5 h-3.5" />
                                        بدء الامتحان
                                      </button>
                                    ) : (
                                      <button
                                        onClick={() => handlePlayVideo(lec)}
                                        className="bg-egypt-darkGreen hover:bg-egypt-green text-white font-cairo text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 transition"
                                      >
                                        <Play className="w-3 h-3 fill-white" />
                                        شاهد الفيديو
                                      </button>
                                    )}

                                    {currentType === 'lecture' && qCount > 0 && (
                                      <button
                                        onClick={() => handleStartQuiz(lec.id)}
                                        className="bg-egypt-gold hover:bg-egypt-lightGold text-egypt-darkGreen font-cairo text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 transition"
                                      >
                                        <HelpCircle className="w-3.5 h-3.5" />
                                        كويز تفاعلي
                                      </button>
                                    )}

                                  </div>
                                </div>
                              );
                            })}

                            {/* Simulated Homework items */}
                            <div className="pt-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                              <div className="flex items-center gap-3">
                                <span className="text-xl">✍️</span>
                                <div>
                                  <span className={`block font-cairo font-bold text-xs sm:text-sm ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>واجب المحاضرة الأولى - الباب الثاني</span>
                                  <div className="flex flex-wrap items-center gap-2 mt-1">
                                    <span className={`inline-block bg-blue-500/10 ${isDark ? 'text-blue-400' : 'text-blue-600'} text-[10px] font-bold px-2 py-0.5 rounded`}>واجب منزلي</span>
                                    <span className="text-[10px] text-gray-400">39 سؤال | مدة الامتحان 500 دقيقة</span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 justify-end">
                                <button
                                  onClick={() => alert('تم دمج الامتحان كويز في كويز المحاضرة بالأعلى حالياً.')}
                                  className="bg-blue-600 hover:bg-blue-700 text-white font-cairo text-xs font-bold px-4 py-2 rounded-xl transition"
                                >
                                  حل الواجب
                                </button>
                              </div>
                            </div>

                            {/* Simulated Homework Solution items */}
                            <div className="pt-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                              <div className="flex items-center gap-3">
                                <span className="text-xl">🎬</span>
                                <div>
                                  <span className={`block font-cairo font-bold text-xs sm:text-sm ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>حل واجب المحاضرة الأولى - الباب الثاني</span>
                                  <div className="flex flex-wrap items-center gap-2 mt-1">
                                    <span className={`inline-block bg-purple-500/10 ${isDark ? 'text-purple-400' : 'text-purple-600'} text-[10px] font-bold px-2 py-0.5 rounded`}>حل الواجب</span>
                                    <span className="text-[10px] text-gray-400">فيديو توضيحي 23.48 دقيقة</span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 justify-end">
                                <button
                                  onClick={() => alert('سيتم إتاحة فيديو حل الواجب للطلاب بعد تصحيح الواجبات الورقية.')}
                                  className="bg-slate-700 hover:bg-slate-800 text-white font-cairo text-xs font-bold px-4 py-2 rounded-xl transition"
                                >
                                  شاهد الحل
                                </button>
                              </div>
                            </div>

                          </div>
                        )}
                      </div>

                      {/* Weeks 2, 3, 4 placeholders */}
                      {['week-2', 'week-3', 'week-4'].map((wId, i) => (
                        <div key={wId} className={`${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} border rounded-3xl overflow-hidden shadow-sm transition-colors opacity-75`}>
                          <button
                            onClick={() => toggleWeek(wId)}
                            className={`w-full px-6 py-5 flex justify-between items-center font-cairo font-bold text-sm ${isDark ? 'text-gray-400 bg-slate-800/50' : 'text-gray-500 bg-gray-50/20'}`}
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-lg">🔒</span>
                              <span>الاسبوع {i === 0 ? 'الثاني' : i === 1 ? 'الثالث' : 'الرابع'} - الشهر الثالث</span>
                            </div>
                            {expandedWeeks[wId] ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                          </button>
                          {expandedWeeks[wId] && (
                            <div className="p-8 text-center text-gray-400 text-xs font-tajawal">
                              محتوى هذا الأسبوع مغلق حالياً. يرجى إتمام اختبارات الأسبوع الأول والحصول على 50% على الأقل لتفعيل الأسابيع التالية تلقائياً!
                            </div>
                          )}
                        </div>
                      ))}

                    </div>

                  </div>

                </div>
              ) : (
                /* Subscribed courses list */
                <div className="space-y-6">
                  {Object.values(courses).filter(ch => user.role === 'admin' || (user.courses && user.courses[ch.id])).length === 0 ? (
                    <div className={`${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} border p-12 rounded-3xl transition-colors text-center space-y-4 shadow-sm`}>
                      <div className={`w-24 h-24 ${isDark ? 'bg-slate-800' : 'bg-gray-100'} rounded-full flex items-center justify-center text-5xl mx-auto shadow-inner`}>
                        😕
                      </div>
                      <h2 className={`font-cairo font-black text-xl ${isDark ? 'text-gray-100' : 'text-gray-800'}`}>ما في شي هنا... ! 😕</h2>
                      <p className="text-xs text-gray-400 max-w-sm mx-auto leading-relaxed">
                        جرب تاني بعد شوي، يمكن يجي بيانات أو ميجيش!
                      </p>
                      <button 
                        onClick={() => setActiveTab('all_courses')}
                        className="bg-egypt-darkGreen text-white font-cairo text-xs font-bold px-8 py-3 rounded-xl shadow mt-2 hover:bg-egypt-green transition"
                      >
                        تصفح جميع الكورسات المتاحة للشراء 🚀
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {Object.values(courses)
                        .filter(ch => user.role === 'admin' || (user.courses && user.courses[ch.id]))
                        .map((ch) => (
                          <div
                            key={ch.id}
                            className={`${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} border rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between group`}
                          >
                            <div>
                              <div className={`relative h-44 overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-gray-100'}`}>
                                <img
                                  src={ch.img}
                                  alt={ch.title}
                                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                                <span className="absolute bottom-4 right-4 bg-egypt-royalGold text-egypt-darkGreen text-[10px] font-bold font-cairo px-3 py-1 rounded-full border border-white/20">
                                  الصف {ch.level === '1' ? 'الأول' : ch.level === '2' ? 'الثاني' : 'الثالث'} الثانوي
                                </span>
                              </div>

                              <div className="p-6 space-y-3">
                                <h4 className={`font-cairo font-bold text-sm sm:text-base ${isDark ? 'text-gray-100 group-hover:text-egypt-royalGold' : 'text-gray-800 group-hover:text-egypt-green'} leading-snug transition-colors`}>
                                  {ch.title}
                                </h4>
                                <p className={`${isDark ? 'text-gray-400' : 'text-gray-500'} font-tajawal text-xs leading-relaxed line-clamp-3`}>
                                  {ch.desc}
                                </p>
                              </div>
                            </div>

                            <div className={`p-6 pt-0 border-t ${isDark ? 'border-slate-800' : 'border-slate-100'} flex items-center gap-3`}>
                              <button
                                onClick={() => setSelectedCourse(ch)}
                                className="flex-1 bg-egypt-darkGreen hover:bg-egypt-green text-white font-cairo text-xs font-bold py-3 rounded-xl text-center shadow-sm transition duration-200"
                              >
                                تصفح الوحدات والأسابيع 📜
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}

            </div>
          )}

          {/* TAB 3: ALL AVAILABLE COURSES */}
          {activeTab === 'all_courses' && (
            <div className="space-y-8">
              
              {/* Wallet overview card */}
              <div className="bg-gradient-to-r from-egypt-darkGreen to-egypt-green text-white p-6 sm:p-8 rounded-3xl border border-white/10 shadow flex flex-col md:flex-row justify-between items-center gap-6 relative overflow-hidden">
                <div className="text-center md:text-right relative z-10 space-y-2">
                  <h2 className="font-cairo font-black text-xl sm:text-2xl text-egypt-royalGold">
                    كورسات التاريخ والجغرافيا المتاحة
                  </h2>
                  <p className="font-tajawal text-xs sm:text-sm text-gray-100 leading-relaxed max-w-xl">
                    اشترك الآن بقيمة الرصيد المتاح في محفظتك لمشاهدة الشروحات المفصلة وأداء الاختبارات التفاعلية المخصصة لصفك الدراسي.
                  </p>
                </div>

                <div className="bg-white/10 px-6 py-3 rounded-2xl border border-white/20 text-center shrink-0 min-w-[160px] relative z-10">
                  <span className="block text-[9px] font-bold text-egypt-lightGold uppercase mb-0.5">رصيدك الحالي</span>
                  <span className="font-cairo font-black text-2xl text-egypt-royalGold">
                    {user.role === 'admin' ? 'مدير النظام' : `${user.balance} ج.م`}
                  </span>
                </div>
              </div>

              {/* Chapters list to buy */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Object.values(courses)
                  .filter(ch => user.role === 'admin' || ch.level === user.level)
                  .map((ch) => {
                    const isPurchased = user.courses && user.courses[ch.id];
                    const isAdmin = user.role === 'admin';
                    const hasAccess = isPurchased || isAdmin;

                    return (
                      <div
                        key={ch.id}
                        className={`${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} border rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between group`}
                      >
                        <div>
                          <div className={`relative h-44 overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-gray-100'}`}>
                            <img
                              src={ch.img}
                              alt={ch.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                            <span className="absolute bottom-4 right-4 bg-egypt-royalGold text-egypt-darkGreen text-[10px] font-bold font-cairo px-3 py-1 rounded-full border border-white/20">
                              الصف {ch.level === '1' ? 'الأول' : ch.level === '2' ? 'الثاني' : 'الثالث'} الثانوي
                            </span>
                          </div>

                          <div className="p-6 space-y-3">
                            <h4 className={`font-cairo font-bold text-sm sm:text-base ${isDark ? 'text-gray-100 group-hover:text-egypt-royalGold' : 'text-gray-800 group-hover:text-egypt-green'} leading-snug transition-colors`}>
                              {ch.title}
                            </h4>
                            <p className={`${isDark ? 'text-gray-400' : 'text-gray-500'} font-tajawal text-xs leading-relaxed line-clamp-3`}>
                              {ch.desc}
                            </p>
                          </div>
                        </div>

                        <div className={`p-6 pt-0 border-t ${isDark ? 'border-slate-800' : 'border-slate-100'} flex items-center gap-3`}>
                          {hasAccess ? (
                            <button
                              onClick={() => {
                                setSelectedCourse(ch);
                                setActiveTab('my_courses');
                              }}
                              className={`flex-1 ${isDark ? 'bg-slate-800 hover:bg-slate-700 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'} font-cairo text-xs font-bold py-3 rounded-xl text-center transition duration-200`}
                            >
                              أنت مشترك بالفعل - تصفح الآن
                            </button>
                          ) : (
                            <button
                              onClick={() => handleBuyCourse(ch.id, ch.price)}
                              className="flex-1 bg-egypt-royalGold hover:bg-egypt-lightGold text-egypt-darkGreen font-cairo font-black text-xs py-3.5 rounded-xl text-center transition duration-200 flex justify-center items-center gap-1 shadow-inner"
                            >
                              <span>اشترك الآن بقيمة</span>
                              <span className="underline">{ch.price} ج.م</span>
                            </button>
                          )}
                        </div>

                      </div>
                    );
                  })}
              </div>

            </div>
          )}

          {/* TAB 4: WATCHES DETAILS */}
          {activeTab === 'views_details' && (
            <div className="space-y-6">
              
              {/* Caution Banner */}
              <div className={`bg-amber-500/10 ${isDark ? 'text-amber-400' : 'text-amber-600'} border border-amber-500/20 px-6 py-4 rounded-2xl flex items-center gap-3 text-xs sm:text-sm font-bold shadow-sm`}>
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>تنبيه هام: يتم احتساب المشاهدات واعتمادها رسمياً بعد تخطي 30% من مدة الفيديو المشغل.</span>
              </div>

              {/* Watches List Table */}
              <div className={`${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} border rounded-3xl overflow-hidden shadow-sm transition-colors`}>
                <div className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-slate-200'} px-6 py-4 border-b`}>
                  <span className={`font-cairo font-bold text-xs sm:text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>سجل وتفاصيل مشاهدة المحاضرات</span>
                </div>

                <div className="overflow-x-auto">
                  {Object.keys(watchedLectures).length === 0 ? (
                    <div className="p-12 text-center space-y-4">
                      <div className={`w-20 h-20 ${isDark ? 'bg-slate-800' : 'bg-gray-100'} rounded-full flex items-center justify-center text-4xl mx-auto shadow-inner`}>
                        😕
                      </div>
                      <h3 className={`font-cairo font-black text-base ${isDark ? 'text-gray-100' : 'text-gray-800'}`}>ما في شي هنا... ! 😕</h3>
                      <p className="text-xs text-gray-400 max-w-xs mx-auto">جرب تاني بعد شوي، يمكن يجي بيانات أو ميجيش!</p>
                    </div>
                  ) : (
                    <table className="w-full text-right border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className={`${isDark ? 'bg-slate-800 border-slate-700 text-gray-400' : 'bg-gray-50 border-slate-200 text-gray-500'} font-bold border-b`}>
                          <th className="p-4">التسلسل</th>
                          <th className="p-4">اسم الدرس</th>
                          <th className="p-4">اسم الكورس</th>
                          <th className="p-4 text-center">مدة المشاهدة</th>
                          <th className="p-4 text-center">عدد مرات المشاهدة</th>
                          <th className="p-4 text-center">أول مره مشاهده</th>
                          <th className="p-4 text-center">آخر مره تم المشاهده</th>
                        </tr>
                      </thead>
                      <tbody className={`divide-y ${isDark ? 'divide-slate-800' : 'divide-slate-100'}`}>
                        {Object.keys(watchedLectures).map((lecId, idx) => {
                          const lec = lectures[lecId];
                          const watch = watchedLectures[lecId];
                          if (!lec) return null;
                          const ch = courses[lec.chId] || { title: 'مجهول' };

                          return (
                            <tr key={lecId} className={`${isDark ? 'hover:bg-slate-800/60' : 'hover:bg-gray-50'} transition-colors`}>
                              <td className="p-4 font-bold">{idx + 1}</td>
                              <td className={`p-4 font-semibold ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>{lec.title}</td>
                              <td className="p-4 text-gray-550">{ch.title}</td>
                              <td className="p-4 text-center font-bold text-egypt-green">{watch.duration || '100.18 دقيقة'}</td>
                              <td className={`p-4 text-center font-black ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{watch.count}</td>
                              <td className="p-4 text-center text-gray-400 text-[10px]">{watch.firstWatch}</td>
                              <td className="p-4 text-center text-gray-400 text-[10px]">{watch.lastWatch}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </div>

              </div>

            </div>
          )}

          {/* TAB 5: BILLING & INVOICES */}
          {activeTab === 'invoices' && (
            <div className="space-y-6">
              
              <div className={`${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} border rounded-3xl p-6 sm:p-8 shadow-sm transition-colors space-y-6`}>
                
                {/* Wallet topup card */}
                <div className={`grid grid-cols-1 md:grid-cols-2 gap-8 items-start pb-6 border-b ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
                  <div className="space-y-3">
                    <h3 className={`font-cairo font-bold text-sm ${isDark ? 'text-slate-200' : 'text-slate-800'} flex items-center gap-1.5`}>
                      <Key className="w-5 h-5 text-egypt-gold" />
                      تعبئة الرصيد (شحن كود أو كرت)
                    </h3>
                    <p className="text-gray-400 text-xs leading-relaxed">
                      إذا حصلت على كارت شحن من مساعد المعلم أو السنتر، أدخله هنا لتعبئة محفظتك بالرصيد فوراً.
                    </p>
                    <form onSubmit={handleRedeemVoucher} className="flex gap-2">
                      <input
                        type="text"
                        value={voucherCode}
                        onChange={(e) => setVoucherCode(e.target.value)}
                        placeholder="كود الشحن المطبوع"
                        className={`flex-1 ${isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-gray-50 border-slate-200 text-gray-800'} border rounded-xl px-4 py-2.5 text-xs font-bold text-center uppercase focus:border-egypt-gold outline-none`}
                      />
                      <button
                        type="submit"
                        className="bg-egypt-darkGreen text-white font-cairo text-xs font-bold px-6 py-2.5 rounded-xl hover:bg-egypt-green transition"
                      >
                        شحن الكود
                      </button>
                    </form>
                  </div>

                  <div className="space-y-3">
                    <h3 className={`font-cairo font-bold text-sm ${isDark ? 'text-slate-200' : 'text-slate-800'} flex items-center gap-1.5`}>
                      <Wallet className="w-5 h-5 text-egypt-gold" />
                      طلب شحن المحفظة (فودافون كاش)
                    </h3>
                    <p className="text-gray-400 text-xs leading-relaxed">
                      حول كاش لرقم المنصة: <strong className={`${isDark ? 'text-egypt-royalGold' : 'text-egypt-darkGreen'}`}>01550908118</strong> ثم سجل قيمة المبلغ المحول أدناه للموافقة الفورية.
                    </p>
                    <form onSubmit={handleRequestRecharge} className="flex gap-2">
                      <input
                        type="number"
                        value={rechargeAmount}
                        onChange={(e) => setRechargeAmount(e.target.value)}
                        placeholder="المبلغ بالجنيه المصري"
                        className={`flex-1 ${isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-gray-50 border-slate-200 text-gray-800'} border rounded-xl px-4 py-2.5 text-xs font-bold focus:border-egypt-gold outline-none`}
                      />
                      <button
                        type="submit"
                        className="bg-egypt-gold text-egypt-darkGreen font-cairo text-xs font-bold px-6 py-2.5 rounded-xl hover:bg-egypt-lightGold transition"
                      >
                        طلب شحن
                      </button>
                    </form>
                  </div>
                </div>

                {/* Invoices List */}
                <div className="space-y-4">
                  <h3 className="font-cairo font-bold text-sm text-slate-400">سجل الفواتير والاشتراكات</h3>
                  
                  <div className={`overflow-x-auto border ${isDark ? 'border-slate-800' : 'border-slate-100'} rounded-2xl`}>
                    <table className="w-full text-right border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className={`${isDark ? 'bg-slate-800 text-gray-400 border-slate-700' : 'bg-gray-50 text-gray-500 border-slate-200'} font-bold border-b`}>
                          <th className="p-3">رقم الفاتورة</th>
                          <th className="p-3">نوع العملية</th>
                          <th className="p-3">القيمة</th>
                          <th className="p-3 text-center">وسيلة الدفع</th>
                          <th className="p-3 text-center">التاريخ</th>
                          <th className="p-3 text-center">الحالة</th>
                        </tr>
                      </thead>
                      <tbody className={`divide-y ${isDark ? 'divide-slate-800' : 'divide-slate-100'}`}>
                        {user.courses && Object.keys(user.courses).map((chId, idx) => {
                          const ch = courses[chId];
                          if (!ch) return null;
                          return (
                            <tr key={chId} className="hover:bg-gray-50/30">
                              <td className="p-3 font-semibold text-gray-500">INV-#{1000 + idx}</td>
                              <td className={`p-3 font-bold ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>الاشتراك بكورس: {ch.title.substring(0, 30)}...</td>
                              <td className="p-3 text-red-600 font-bold">-{ch.price} ج.م</td>
                              <td className="p-3 text-center text-gray-500">المحفظة الإلكترونية</td>
                              <td className="p-3 text-center text-gray-400">2026/06/18</td>
                              <td className="p-3 text-center">
                                <span className="bg-green-500/10 text-green-600 text-[10px] font-bold px-2 py-0.5 rounded-full border border-green-500/20">مقبول</span>
                              </td>
                            </tr>
                          );
                        })}
                        {user.balance > 0 && (
                          <tr className="hover:bg-gray-50/30">
                            <td className="p-3 font-semibold text-gray-500">INV-#0999</td>
                            <td className={`p-3 font-bold ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>شحن رصيد المحفظة الافتراضي</td>
                            <td className="p-3 text-green-600 font-bold">+{user.balance + (user.courses ? Object.values(courses).filter(ch => user.courses[ch.id]).reduce((a,b)=>a+b.price, 0) : 0)} ج.م</td>
                            <td className="p-3 text-center text-gray-500">Vodafone Cash / كروت المنصة</td>
                            <td className="p-3 text-center text-gray-400">2026/06/18</td>
                            <td className="p-3 text-center">
                              <span className="bg-green-500/10 text-green-600 text-[10px] font-bold px-2 py-0.5 rounded-full border border-green-500/20">مقبول</span>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                </div>

              </div>

            </div>
          )}

          {/* TAB 6: RESULTS */}
          {activeTab === 'results' && (
            <div className="space-y-6">
              
              <div className={`${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} border rounded-3xl overflow-hidden shadow-sm transition-colors`}>
                <div className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-slate-200'} px-6 py-4 border-b`}>
                  <span className={`font-cairo font-bold text-xs sm:text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>سجل نتائج وتصحيح امتحانات الطالب</span>
                </div>

                <div className="overflow-x-auto">
                  {myResults.length === 0 ? (
                    <div className="p-12 text-center space-y-4">
                      <div className={`w-20 h-20 ${isDark ? 'bg-slate-800' : 'bg-gray-100'} rounded-full flex items-center justify-center text-4xl mx-auto shadow-inner`}>
                        📝
                      </div>
                      <h3 className={`font-cairo font-black text-base ${isDark ? 'text-gray-100' : 'text-gray-800'}`}>لا توجد نتائج مسجلة حالياً</h3>
                      <p className="text-xs text-gray-400">ابدأ بحل امتحانات المحاضرات من تبويب كورساتي لتظهر نتيجتك وتصحيحها هنا.</p>
                    </div>
                  ) : (
                    <table className="w-full text-right border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className={`${isDark ? 'bg-slate-800 text-gray-400 border-slate-700' : 'bg-gray-50 text-gray-500 border-slate-200'} font-bold border-b`}>
                          <th className="p-4">التسلسل</th>
                          <th className="p-4">اسم الامتحان / المحاضرة</th>
                          <th className="p-4 text-center">الدرجة</th>
                          <th className="p-4 text-center">التاريخ والوقت</th>
                          <th className="p-4 text-center">حالة النجاح</th>
                        </tr>
                      </thead>
                      <tbody className={`divide-y ${isDark ? 'divide-slate-800' : 'divide-slate-100'}`}>
                        {myResults.map((res, index) => (
                          <tr key={res.id} className={`${isDark ? 'hover:bg-slate-800/60' : 'hover:bg-gray-50'} transition-colors`}>
                            <td className="p-4 font-bold">{index + 1}</td>
                            <td className={`p-4 font-semibold ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>{res.lecTitle}</td>
                            <td className={`p-4 text-center font-black text-base ${isDark ? 'text-egypt-royalGold' : 'text-egypt-darkGreen'}`}>{res.score}%</td>
                            <td className="p-4 text-center text-gray-400 text-[10px]">{new Date(res.time).toLocaleString('ar-EG')}</td>
                            <td className="p-4 text-center">
                              {res.score >= 50 ? (
                                <span className="bg-green-500/10 text-green-600 text-[10px] font-bold px-3 py-1 rounded-full border border-green-500/20">ناجح</span>
                              ) : (
                                <span className="bg-red-500/10 text-red-600 text-[10px] font-bold px-3 py-1 rounded-full border border-red-500/20">راسب</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

              </div>

            </div>
          )}

          {/* TAB 7: LEVEL INDICATOR */}
          {activeTab === 'level_indicator' && (
            <div className="space-y-6">
              
              <div className={`${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} border rounded-3xl p-8 shadow-sm transition-colors text-center space-y-8`}>
                
                <div className="max-w-md mx-auto space-y-4">
                  <h3 className={`font-cairo font-black text-lg ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>مؤشر التقدم في المنهج الدراسي</h3>
                  <p className="text-gray-400 text-xs">مؤشر يوضح نسبة إنجازك الكلية للمحاضرات والامتحانات المتاحة لصفك الدراسي.</p>
                </div>

                <div className="relative w-48 h-48 mx-auto flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="96"
                      cy="96"
                      r="80"
                      className={`${isDark ? 'stroke-slate-700' : 'stroke-gray-200'} fill-transparent`}
                      strokeWidth="12"
                    />
                    <circle
                      cx="96"
                      cy="96"
                      r="80"
                      className="stroke-egypt-green fill-transparent transition-all duration-1000"
                      strokeWidth="12"
                      strokeDasharray={2 * Math.PI * 80}
                      strokeDashoffset={2 * Math.PI * 80 * (1 - (videoProgressPct + examProgressPct) / 200)}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className={`font-cairo font-black text-4xl ${isDark ? 'text-egypt-royalGold' : 'text-egypt-darkGreen'}`}>{Math.round((videoProgressPct + examProgressPct) / 2.0)}%</span>
                    <span className="text-[10px] text-gray-400 font-bold uppercase mt-1">نسبة الإنجاز الكلية</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mx-auto">
                  <div className={`border ${isDark ? 'border-slate-800' : 'border-slate-100'} p-4 rounded-2xl text-center`}>
                    <span className={`block text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'} font-bold`}>نسبة مشاهدة الفيديوهات</span>
                    <span className={`font-cairo font-black text-xl ${isDark ? 'text-green-400' : 'text-green-600'} mt-1 block`}>{videoProgressPct}%</span>
                  </div>

                  <div className={`border ${isDark ? 'border-slate-800' : 'border-slate-100'} p-4 rounded-2xl text-center`}>
                    <span className={`block text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'} font-bold`}>نسبة حل الامتحانات</span>
                    <span className={`font-cairo font-black text-xl ${isDark ? 'text-red-400' : 'text-red-600'} mt-1 block`}>{examProgressPct}%</span>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB 8: MY POINTS */}
          {activeTab === 'my_points' && (
            <div className="space-y-6">
              
              <div className={`${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} border rounded-3xl p-8 shadow-sm transition-colors text-center space-y-6`}>
                
                <div className="w-24 h-24 bg-yellow-500/10 text-yellow-500 rounded-full flex items-center justify-center text-5xl mx-auto shadow-inner border border-yellow-500/20">
                  🏆
                </div>

                <div className="space-y-2">
                  <h3 className={`font-cairo font-black text-xl ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>النقاط والمكافآت التقديرية</h3>
                  <p className="text-gray-400 text-xs max-w-sm mx-auto leading-relaxed">
                    نقاطك الحالية هي: <strong className={`${isDark ? 'text-egypt-royalGold' : 'text-egypt-green'} text-lg font-black`}>{user.points || 1} نقطة</strong>.
                  </p>
                </div>

                <div className={`border ${isDark ? 'border-slate-800' : 'border-slate-100'} p-6 rounded-2xl max-w-md mx-auto text-right space-y-4`}>
                  <h4 className={`font-cairo font-bold text-sm ${isDark ? 'text-slate-300 border-slate-800' : 'text-slate-700 border-slate-100'} border-b pb-2`}>كيف تحصل على نقاط إضافية؟</h4>
                  <ul className="text-xs text-gray-500 space-y-2 font-tajawal list-disc pr-4">
                    <li>أداء امتحانات المحاضرات لأول مرة يعطيك <strong>+5 نقاط</strong>.</li>
                    <li>الحصول على الدرجة النهائية (100%) في الكويزات يمنحك <strong>+10 نقاط</strong>.</li>
                    <li>المشاركة الفعالة والإجابة عن أسئلة زملائك في المنتدى تمنحك نقاطاً إضافية يحددها المعلم.</li>
                  </ul>
                </div>

                <button
                  onClick={() => alert('ميزة استبدال النقاط بالرصيد ستتوفر قريباً! (100 نقطة = 10 جنيهات رصيد في المحفظة)')}
                  className="bg-egypt-darkGreen hover:bg-egypt-green text-white font-cairo text-xs font-bold px-8 py-3.5 rounded-xl shadow transition"
                >
                  استبدال النقاط برصيد محفظة 💰
                </button>

              </div>

            </div>
          )}

          {/* TAB 9: FAVORITES */}
          {activeTab === 'favorites' && (
            <div className="space-y-6">
              
              <div className={`${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} border p-6 sm:p-8 rounded-3xl shadow-sm transition-colors space-y-4`}>
                
                {Object.keys(favorites).filter(id => favorites[id] && lectures[id]).length === 0 ? (
                  <div className="text-center py-12 space-y-4">
                    <div className={`w-20 h-20 ${isDark ? 'bg-slate-800' : 'bg-gray-100'} rounded-full flex items-center justify-center text-4xl mx-auto shadow-inner`}>
                      ⭐
                    </div>
                    <h3 className={`font-cairo font-black text-base ${isDark ? 'text-gray-100' : 'text-gray-800'}`}>المفضلة فارغة حالياً</h3>
                    <p className="text-xs text-gray-400">يمكنك الضغط على رمز النجمة بجانب أي درس في قائمة كورساتي لحفظه هنا للرجوع السريع.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.keys(favorites)
                      .filter(id => favorites[id] && lectures[id])
                      .map(lecId => {
                        const lec = lectures[lecId];
                        return (
                          <div key={lecId} className={`p-4 ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-slate-100'} border rounded-2xl flex justify-between items-center`}>
                            <div className="flex items-center gap-3">
                              <span className="text-xl">⭐️</span>
                              <div>
                                <span className={`block font-cairo font-bold text-xs sm:text-sm ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>{lec.title}</span>
                                <span className="text-[10px] text-gray-400">محاضرة مفضلة للرجوع السريع</span>
                              </div>
                            </div>

                            <button
                              onClick={() => {
                                setSelectedCourse(courses[lec.chId]);
                                setActiveTab('my_courses');
                                handlePlayVideo(lec.id, lec.url);
                              }}
                              className="bg-egypt-darkGreen text-white font-cairo text-xs font-bold px-4 py-2 rounded-xl hover:bg-egypt-green transition"
                            >
                              تشغيل الدرس
                            </button>
                          </div>
                        );
                      })}
                  </div>
                )}

              </div>

            </div>
          )}

          {/* TAB 10: TOP 10 LEADERBOARD */}
          {activeTab === 'top_10' && (
            <div className="space-y-6">
              
              <div className={`${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} border rounded-3xl overflow-hidden shadow-sm transition-colors`}>
                <div className="bg-egypt-darkGreen text-white px-6 py-5 border-b border-egypt-gold/20 flex justify-between items-center">
                  <span className="font-cairo font-bold text-sm sm:text-base">لوحة شرف الأوائل (أعلى 10 درجات)</span>
                  <span className="text-xl">🏆</span>
                </div>

                <div className={`divide-y ${isDark ? 'divide-slate-800' : 'divide-slate-100'}`}>
                  {filteredRankList().slice(0, 10).length === 0 ? (
                    <div className="p-12 text-center text-gray-400 text-xs font-tajawal">
                      لا توجد نتائج مسجلة للطلاب في النظام حالياً.
                    </div>
                  ) : (
                    filteredRankList().slice(0, 10).map((res, idx) => (
                      <div key={res.id} className="px-6 py-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className={`w-8 h-8 rounded-full flex items-center justify-center font-cairo font-bold text-xs shrink-0 ${
                            idx === 0 
                              ? 'bg-yellow-500 text-white font-black scale-105' 
                              : idx === 1 
                                ? 'bg-slate-300 text-slate-800 font-bold' 
                                : idx === 2 
                                  ? 'bg-amber-600 text-white font-bold' 
                                  : (isDark ? 'bg-slate-800' : 'bg-gray-100') + ' text-gray-500'
                          }`}>
                            {idx + 1}
                          </span>
                          <div>
                            <span className={`block font-cairo font-bold text-xs sm:text-sm ${isDark ? 'text-gray-100' : 'text-gray-800'}`}>{res.student}</span>
                            <span className="block text-[9px] text-gray-400 font-tajawal">{res.lecTitle}</span>
                          </div>
                        </div>

                        <div className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-egypt-darkGreen/5 border-egypt-darkGreen/10'} border px-4 py-1.5 rounded-full shrink-0`}>
                          <span className={`font-cairo font-black text-xs sm:text-sm ${isDark ? 'text-egypt-royalGold' : 'text-egypt-darkGreen'}`}>{res.score}%</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

              </div>

            </div>
          )}

        </main>
      </div>

      {activeLecture && (
        <LectureChatBot 
          lectureId={activeLecture.id}
          lectureTitle={activeLecture.title}
          lectureUrl={activeLecture.url || activeLecture.pdfUrl}
          courseName={selectedCourse?.title}
          studentName={user.name}
        />
      )}
    </div>
  );
}
