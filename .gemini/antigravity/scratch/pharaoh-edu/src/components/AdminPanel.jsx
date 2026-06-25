import React, { useState, useEffect, useRef } from 'react';
import { db } from '../database/db.js';
import { 
  BookOpen, Film, HelpCircle, Users, Wallet, CreditCard, 
  MessageSquare, Key, Save, Trash2, Plus, X, Lock, Unlock, Check, AlertCircle, Printer, Sparkles
} from 'lucide-react';

export default function AdminPanel({ onExit }) {
  const [activeTab, setActiveTab] = useState('courses'); // courses, lectures, questions, students, requests, vouchers, forum, whatsapp
  
  // Database States
  const [chapters, setChapters] = useState({});
  const [lectures, setLectures] = useState({});
  const [questions, setQuestions] = useState({});
  const [students, setStudents] = useState({});
  const [rechargeRequests, setRechargeRequests] = useState({});
  const [chats, setChats] = useState([]);

  // WhatsApp configuration state
  const [waSettings, setWaSettings] = useState({
    enabled: false,
    instanceId: '',
    token: '',
    provider: 'ultramsg',
    template: ''
  });

  // AI Settings state
  const [aiSettingsState, setAiSettingsState] = useState({
    apiKey: '',
    model: 'gemini-2.0-flash'
  });

  const [selectedPrintStudent, setSelectedPrintStudent] = useState(null);

  // QR Code WhatsApp Session States
  const [qrCodeUrl, setQrCodeUrl] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('disconnected'); // disconnected, generating, waiting, connected
  const [linkedPhone, setLinkedPhone] = useState('');
  const waIntervalRef = useRef(null);

  // Form States - Chapter
  const [chId, setChId] = useState('');
  const [chTitle, setChTitle] = useState('');
  const [chLevel, setChLevel] = useState('3');
  const [chPrice, setChPrice] = useState('');
  const [chImg, setChImg] = useState('');
  const [chDesc, setChDesc] = useState('');
  const [isEditingChapter, setIsEditingChapter] = useState(false);

  // Form States - Lecture
  const [lecId, setLecId] = useState('');
  const [lecChId, setLecChId] = useState('');
  const [lecTitle, setLecTitle] = useState('');
  const [lecUrl, setLecUrl] = useState('');
  const [lecPdfUrl, setLecPdfUrl] = useState('');
  const [lecType, setLecType] = useState('lecture'); // lecture, exam, pdf
  const [lecSummary, setLecSummary] = useState('');
  const [isEditingLecture, setIsEditingLecture] = useState(false);

  // Form States - Question
  const [qId, setQId] = useState('');
  const [qLecId, setQLecId] = useState('');
  const [qText, setQText] = useState('');
  const [qOptA, setQOptA] = useState('');
  const [qOptB, setQOptB] = useState('');
  const [qOptC, setQOptC] = useState('');
  const [qOptD, setQOptD] = useState('');
  const [qCorrect, setQCorrect] = useState('0');
  const [qTimer, setQTimer] = useState('10');
  const [qOneTime, setQOneTime] = useState(true);
  const [isEditingQuestion, setIsEditingQuestion] = useState(false);

  // Form States - Student Balances
  const [manualBalanceAdds, setManualBalanceAdds] = useState({}); // { phone: amount }

  // Form States - Voucher Generator
  const [voucherAmount, setVoucherAmount] = useState('50');
  const [voucherCount, setVoucherCount] = useState('5');
  const [generatedCodesList, setGeneratedCodesList] = useState([]);

  const [testPhoneNumber, setTestPhoneNumber] = useState('');
  const [isSendingTest, setIsSendingTest] = useState(false);

  const syncDB = () => {
    const data = db.getData();
    setChapters(data.chapters || {});
    setLectures(data.lectures || {});
    setQuestions(data.questions || {});
    setStudents(data.students || {});
    setRechargeRequests(data.rechargeRequests || {});
    setChats(db.getChats() || []);
    
    if (data.whatsappSettings) {
      setWaSettings(prev => ({
        ...data.whatsappSettings,
        instanceId: prev.instanceId !== '' && prev.instanceId !== undefined ? prev.instanceId : data.whatsappSettings.instanceId,
        token: prev.token !== '' && prev.token !== undefined ? prev.token : data.whatsappSettings.token,
        template: prev.template !== '' && prev.template !== undefined ? prev.template : data.whatsappSettings.template,
        enabled: data.whatsappSettings.enabled
      }));
    }

    if (data.aiSettings) {
      setAiSettingsState(prev => ({
        ...data.aiSettings,
        apiKey: prev.apiKey !== '' && prev.apiKey !== undefined ? prev.apiKey : data.aiSettings.apiKey,
        model: prev.model !== '' && prev.model !== undefined ? prev.model : data.aiSettings.model
      }));
    }
  };

  useEffect(() => {
    syncDB();
    const wa = db.getWhatsAppSettings();
    setWaSettings(wa);
    const ai = db.getAISettings();
    setAiSettingsState(ai);

    const unsubscribe = db.onChange(syncDB);
    return () => unsubscribe();
  }, []);

  // WhatsApp Active Tab Check & Polling
  useEffect(() => {
    if (activeTab === 'whatsapp' && waSettings.instanceId && waSettings.token) {
      // Check status immediately
      fetch(`https://api.ultramsg.com/${waSettings.instanceId}/instance/status?token=${waSettings.token}`)
        .then(res => res.json())
        .then(data => {
          const isConnected = data.status === 'authenticated' || (data.status && data.status.accountStatus && data.status.accountStatus.status === 'authenticated');
          if (isConnected) {
            setConnectionStatus('connected');
            setLinkedPhone('متصل (نشط)');
          } else {
            setConnectionStatus('disconnected');
          }
        })
        .catch(err => {
          console.error("WhatsApp status check failed:", err);
          setConnectionStatus('disconnected');
        });
    } else {
      setConnectionStatus('disconnected');
    }

    return () => {
      if (waIntervalRef.current) clearInterval(waIntervalRef.current);
    };
  }, [activeTab, waSettings.instanceId, waSettings.token]);

  const handlePrintStudentReport = (student) => {
    setSelectedPrintStudent(student);
    setTimeout(() => {
      window.print();
    }, 100);
  };

  const handleSaveWhatsApp = (e) => {
    e.preventDefault();
    db.saveWhatsAppSettings(waSettings);
    alert('تم حفظ إعدادات الواتساب بنجاح! 🚀');
  };

  const handleSaveAISettings = (e) => {
    e.preventDefault();
    db.saveAISettings(aiSettingsState);
    alert('تم حفظ إعدادات الذكاء الاصطناعي بنجاح! 🤖');
  };

  const handleSendTestMessage = async (e) => {
    e.preventDefault();
    if (!testPhoneNumber) {
      alert('الرجاء إدخال رقم هاتف لإرسال الرسالة التجريبية إليه!');
      return;
    }
    if (!waSettings.instanceId || !waSettings.token) {
      alert('الرجاء إدخال بيانات الاتصال بالواتساب أولاً!');
      return;
    }

    setIsSendingTest(true);
    try {
      const res = await db.sendWhatsAppScore("طالب تجريبي", 95, "الامتحان التجريبي (تجربة اتصال)", testPhoneNumber);
      if (res.success) {
        alert('تم إرسال الرسالة التجريبية بنجاح! تحقق من تطبيق الواتساب الخاص بك. 🚀');
      } else {
        alert(`فشل إرسال الرسالة: ${res.error || res.message || 'خطأ غير معروف'}`);
      }
    } catch (err) {
      console.error(err);
      alert('حدث خطأ أثناء الاتصال بالخادم لإرسال الرسالة!');
    } finally {
      setIsSendingTest(false);
    }
  };

  const handleGenerateQR = () => {
    if (!waSettings.instanceId || !waSettings.token) {
      alert('الرجاء إدخال معرف الحساب (Instance ID) ورمز الدخول (API Token) وحفظهما أولاً قبل توليد الـ QR Code!');
      return;
    }
    setConnectionStatus('generating');

    const qrUrl = `https://api.ultramsg.com/${waSettings.instanceId}/instance/qr?token=${waSettings.token}&format=image&t=${Date.now()}`;
    setQrCodeUrl(qrUrl);
    setConnectionStatus('waiting');

    if (waIntervalRef.current) clearInterval(waIntervalRef.current);
    waIntervalRef.current = setInterval(() => {
      fetch(`https://api.ultramsg.com/${waSettings.instanceId}/instance/status?token=${waSettings.token}`)
        .then(res => res.json())
        .then(data => {
          const isConnected = data.status === 'authenticated' || (data.status && data.status.accountStatus && data.status.accountStatus.status === 'authenticated');
          if (isConnected) {
            setConnectionStatus('connected');
            setLinkedPhone('متصل (نشط)');
            clearInterval(waIntervalRef.current);
            const updatedSettings = {
              ...waSettings,
              enabled: true
            };
            setWaSettings(updatedSettings);
            db.saveWhatsAppSettings(updatedSettings);
            alert('تم ربط الواتساب بالمنصة بنجاح! 🎉');
          }
        })
        .catch(err => console.error("Polling WhatsApp status error:", err));
    }, 4000);
  };

  const handleDisconnectQR = () => {
    if (window.confirm("هل أنت متأكد من رغبتك في قطع اتصال الواتساب؟")) {
      setConnectionStatus('generating');
      fetch(`https://api.ultramsg.com/${waSettings.instanceId}/instance/logout?token=${waSettings.token}`, { method: 'POST' })
        .then(() => {
          if (waIntervalRef.current) clearInterval(waIntervalRef.current);
          setConnectionStatus('disconnected');
          setQrCodeUrl(null);
          setLinkedPhone('');
          const updatedSettings = {
            ...waSettings,
            enabled: false
          };
          setWaSettings(updatedSettings);
          db.saveWhatsAppSettings(updatedSettings);
          alert('تم قطع الاتصال بالهاتف بنجاح! ❌');
        })
        .catch(err => {
          console.error("Error disconnecting WhatsApp:", err);
          if (waIntervalRef.current) clearInterval(waIntervalRef.current);
          setConnectionStatus('disconnected');
          setQrCodeUrl(null);
          setLinkedPhone('');
          const updatedSettings = { ...waSettings, enabled: false };
          setWaSettings(updatedSettings);
          db.saveWhatsAppSettings(updatedSettings);
        });
    }
  };

  // Chapter handlers
  const handleSaveChapter = (e) => {
    e.preventDefault();
    if (!chTitle || !chPrice || !chDesc) {
      alert('الرجاء تعبئة كافة الحقول المطلوبة!');
      return;
    }
    const id = isEditingChapter ? chId : 'ch-' + Date.now();
    const newCh = {
      id,
      title: chTitle,
      level: chLevel,
      price: Number(chPrice),
      img: chImg || 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=600&q=80',
      desc: chDesc
    };
    db.saveChapter(newCh);
    alert('تم حفظ الكورس بنجاح!');
    handleResetChapterForm();
    syncDB();
  };

  const handleEditChapter = (ch) => {
    setChId(ch.id);
    setChTitle(ch.title);
    setChLevel(ch.level);
    setChPrice(ch.price);
    setChImg(ch.img);
    setChDesc(ch.desc);
    setIsEditingChapter(true);
  };

  const handleDeleteChapter = (id) => {
    if (window.confirm('تحذير: حذف الكورس سيؤدي لحذف كافة المحاضرات والامتحانات التابعة له! هل أنت متأكد؟')) {
      db.deleteChapter(id);
      syncDB();
    }
  };

  const handleResetChapterForm = () => {
    setChId('');
    setChTitle('');
    setChLevel('3');
    setChPrice('');
    setChImg('');
    setChDesc('');
    setIsEditingChapter(false);
  };

  // Lecture / Exam / PDF handlers
  const handleSaveLecture = (e) => {
    e.preventDefault();
    const targetCh = lecChId || (Object.keys(chapters)[0] || '');
    if (!lecTitle || !targetCh) {
      alert('الرجاء تعبئة كافة الحقول المطلوبة واختيار الكورس التابع لها!');
      return;
    }
    if (lecType === 'lecture' && !lecUrl) {
      alert('الرجاء إدخال رابط الفيديو!');
      return;
    }
    if (lecType === 'pdf' && !lecPdfUrl) {
      alert('الرجاء إدخال رابط الـ PDF!');
      return;
    }
    const prefix = lecType === 'exam' ? 'exam-' : lecType === 'pdf' ? 'pdf-' : 'lec-';
    const id = isEditingLecture ? lecId : (prefix + Date.now());
    const newLec = {
      id,
      chId: targetCh,
      title: lecTitle,
      url: lecType === 'exam' ? '' : lecType === 'pdf' ? '' : lecUrl,
      pdfUrl: lecType === 'pdf' ? lecPdfUrl : (lecPdfUrl || ''),
      type: lecType,
      summary: lecSummary
    };
    db.saveLecture(newLec);
    const typeNames = { lecture: 'المحاضرة', exam: 'الامتحان', pdf: 'ملف PDF' };
    alert(`تم حفظ ${typeNames[lecType] || 'المحتوى'} بنجاح!`);
    handleResetLectureForm();
    syncDB();
  };

  const handleEditLecture = (lec) => {
    setLecId(lec.id);
    setLecChId(lec.chId);
    setLecTitle(lec.title);
    setLecUrl(lec.url || '');
    setLecPdfUrl(lec.pdfUrl || '');
    setLecType(lec.type || 'lecture');
    setLecSummary(lec.summary || '');
    setIsEditingLecture(true);
  };

  const handleDeleteLecture = (id) => {
    if (window.confirm('حذف المحاضرة سيحذف كذلك كافة الأسئلة والامتحانات المرتبطة بها! هل تريد الاستمرار؟')) {
      db.deleteLecture(id);
      syncDB();
    }
  };

  const handleResetLectureForm = () => {
    setLecId('');
    setLecChId('');
    setLecTitle('');
    setLecUrl('');
    setLecPdfUrl('');
    setLecType('lecture');
    setLecSummary('');
    setIsEditingLecture(false);
  };

  // Question handlers
  const handleSaveQuestion = (e) => {
    e.preventDefault();
    const targetLec = qLecId || (Object.keys(lectures)[0] || '');
    if (!qText || !qOptA || !qOptB || !qOptC || !qOptD || !targetLec) {
      alert('الرجاء كتابة السؤال وخيارات الإجابة الأربعة واختيار الدرس!');
      return;
    }
    const id = isEditingQuestion ? qId : 'q-' + Date.now();
    const newQ = {
      id,
      lecId: targetLec,
      text: qText,
      a: qOptA,
      b: qOptB,
      c: qOptC,
      d: qOptD,
      correct: Number(qCorrect),
      timer: Number(qTimer),
      oneTime: qOneTime
    };
    db.saveQuestion(newQ);
    alert('تم حفظ سؤال الامتحان بنجاح!');
    handleResetQuestionForm();
    syncDB();
  };

  const handleEditQuestion = (q) => {
    setQId(q.id);
    setQLecId(q.lecId);
    setQText(q.text);
    setQOptA(q.a);
    setQOptB(q.b);
    setQOptC(q.c);
    setQOptD(q.d);
    setQCorrect(String(q.correct));
    setQTimer(String(q.timer || 10));
    setQOneTime(q.oneTime !== undefined ? q.oneTime : true);
    setIsEditingQuestion(true);
  };

  const handleDeleteQuestion = (id) => {
    if (window.confirm('هل أنت متأكد من حذف هذا السؤال؟')) {
      db.deleteQuestion(id);
      syncDB();
    }
  };

  const handleResetQuestionForm = () => {
    setQId('');
    setQLecId('');
    setQText('');
    setQOptA('');
    setQOptB('');
    setQOptC('');
    setQOptD('');
    setQCorrect('0');
    setQTimer('10');
    setQOneTime(true);
    setIsEditingQuestion(false);
  };

  // Student Actions
  const handleToggleLock = (phone, currentLockState) => {
    db.toggleStudentLock(phone, !currentLockState);
    syncDB();
  };

  const handleAddBalanceAdmin = (phone) => {
    const amount = Number(manualBalanceAdds[phone]);
    if (!amount || amount <= 0) {
      alert('الرجاء كتابة مبلغ شحن صحيح أكبر من الصفر!');
      return;
    }
    db.addStudentBalanceAdmin(phone, amount);
    alert(`تم شحن حساب الطالب بقيمة ${amount} ج.م بنجاح!`);
    setManualBalanceAdds(prev => ({ ...prev, [phone]: '' }));
    syncDB();
  };

  // Recharge Request handlers
  const handleApproveRequest = (id) => {
    const res = db.approveRechargeRequest(id);
    if (res.success) {
      alert('تمت الموافقة وشحن رصيد الطالب بنجاح! ✅');
      syncDB();
    } else {
      alert(res.message);
    }
  };

  const handleRejectRequest = (id) => {
    const res = db.rejectRechargeRequest(id);
    if (res.success) {
      alert('تم رفض طلب التحويل المالي ❌');
      syncDB();
    } else {
      alert(res.message);
    }
  };

  // Voucher Generator
  const handleGenerateVouchers = (e) => {
    e.preventDefault();
    const amount = Number(voucherAmount);
    const count = Number(voucherCount);

    if (!amount || !count || amount <= 0 || count <= 0) {
      alert('الرجاء إدخال أرقام صحيحة أكبر من الصفر لتوليد الأكواد!');
      return;
    }

    const codes = db.generateVouchers(amount, count);
    setGeneratedCodesList(codes);
    alert(`تم توليد ${count} كود شحن بقيمة ${amount} ج.م بنجاح!`);
    syncDB();
  };

  // Forum Chat Delete
  const handleDeleteChatMsg = (id) => {
    if (window.confirm('هل أنت متأكد من حذف هذه الرسالة من المنتدى؟')) {
      db.deleteChatMessage(id);
      syncDB();
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Printable Area - Hidden on screen */}
      {selectedPrintStudent && (
        <div id="printable-report" className="hidden print:block p-8 font-tajawal text-right bg-white text-black leading-relaxed" dir="rtl">
          <div className="text-center border-b-2 border-slate-300 pb-4 mb-6">
            <h1 className="text-2xl font-bold font-cairo">منصة الأستاذ محمد علي للتاريخ والجغرافيا</h1>
            <p className="text-sm text-slate-500 mt-1">التقرير الأكاديمي الشهري لمتابعة أداء الطالب</p>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mb-6 text-sm border border-slate-200 p-4 rounded-xl">
            <p><strong>اسم الطالب:</strong> {selectedPrintStudent.name}</p>
            <p><strong>رقم الهاتف:</strong> {selectedPrintStudent.phone}</p>
            <p><strong>الصف الدراسي:</strong> {selectedPrintStudent.level === '1' ? 'الصف الأول الثانوي' : selectedPrintStudent.level === '2' ? 'الصف الثاني الثانوي' : 'الصف الثالث الثانوي'}</p>
            <p><strong>رقم ولي الأمر:</strong> {selectedPrintStudent.parentPhone || 'غير مسجل'}</p>
            <p><strong>المحافظة:</strong> {selectedPrintStudent.governorate || 'البحيرة'}</p>
            <p><strong>نوع التعليم:</strong> {selectedPrintStudent.track || 'عام'}</p>
          </div>

          <h3 className="text-lg font-bold border-r-4 border-slate-700 pr-2 mb-4 font-cairo">إحصائيات التحصيل الدراسي</h3>
          <div className="grid grid-cols-2 gap-4 mb-6 text-center">
            <div className="border border-slate-200 p-3 rounded-xl">
              <span className="block text-xs text-slate-500">عدد الاختبارات المؤداة</span>
              <span className="text-xl font-bold">
                {db.getQuizResults(selectedPrintStudent.phone).length}
              </span>
            </div>
            <div className="border border-slate-200 p-3 rounded-xl">
              <span className="block text-xs text-slate-500">متوسط الدرجات</span>
              <span className="text-xl font-bold">
                {db.getQuizResults(selectedPrintStudent.phone).length > 0 
                  ? Math.round(db.getQuizResults(selectedPrintStudent.phone).reduce((acc, curr) => acc + curr.score, 0) / db.getQuizResults(selectedPrintStudent.phone).length) 
                  : 0}%
              </span>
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
              {db.getQuizResults(selectedPrintStudent.phone).length === 0 ? (
                <tr>
                  <td colSpan="4" className="border border-slate-200 p-4 text-center text-slate-400">لا توجد اختبارات مسجلة</td>
                </tr>
              ) : (
                db.getQuizResults(selectedPrintStudent.phone).map((res, index) => (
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
      )}

      {/* Screen Layout Wrapper */}
      <div className="print:hidden flex-1 flex flex-col">
        {/* Top Banner */}
        <header className="bg-slate-900 text-white p-5 flex justify-between items-center shadow-md">
          <div className="flex items-center gap-3">
            <span className="text-2xl">👑</span>
            <div>
              <h1 className="font-cairo font-black text-lg sm:text-xl text-egypt-royalGold">لوحة تحكم المعلم (The King Control)</h1>
              <p className="font-tajawal text-[10px] text-gray-400">إدارة الكورسات، الطلاب، الامتحانات، وتفعيل المحفظة</p>
            </div>
          </div>
        <button
          onClick={onExit}
          className="bg-egypt-darkGreen hover:bg-egypt-green text-white font-cairo font-bold text-xs px-6 py-2.5 rounded-xl border border-egypt-gold/30 transition"
        >
          خروج للرئيسية ◀
        </button>
      </header>

      {/* Admin Layout Core */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* Sidebar Nav */}
        <aside className="w-full md:w-64 bg-slate-800 text-gray-300 p-4 flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-x-visible shrink-0 border-l border-slate-700 select-none">
          <button
            onClick={() => setActiveTab('courses')}
            className={`w-full text-right px-4 py-3.5 rounded-xl font-cairo font-bold text-xs flex items-center gap-2 transition shrink-0 md:shrink ${
              activeTab === 'courses' ? 'bg-egypt-darkGreen text-white shadow' : 'hover:bg-slate-700 hover:text-white'
            }`}
          >
            <BookOpen className="w-4 h-4 text-egypt-royalGold" />
            إدارة الكورسات
          </button>

          <button
            onClick={() => setActiveTab('lectures')}
            className={`w-full text-right px-4 py-3.5 rounded-xl font-cairo font-bold text-xs flex items-center gap-2 transition shrink-0 md:shrink ${
              activeTab === 'lectures' ? 'bg-egypt-darkGreen text-white shadow' : 'hover:bg-slate-700 hover:text-white'
            }`}
          >
            <Film className="w-4 h-4 text-egypt-royalGold" />
            إدارة المحاضرات
          </button>

          <button
            onClick={() => setActiveTab('questions')}
            className={`w-full text-right px-4 py-3.5 rounded-xl font-cairo font-bold text-xs flex items-center gap-2 transition shrink-0 md:shrink ${
              activeTab === 'questions' ? 'bg-egypt-darkGreen text-white shadow' : 'hover:bg-slate-700 hover:text-white'
            }`}
          >
            <HelpCircle className="w-4 h-4 text-egypt-royalGold" />
            إدارة الامتحانات
          </button>

          <button
            onClick={() => setActiveTab('students')}
            className={`w-full text-right px-4 py-3.5 rounded-xl font-cairo font-bold text-xs flex items-center gap-2 transition shrink-0 md:shrink ${
              activeTab === 'students' ? 'bg-egypt-darkGreen text-white shadow' : 'hover:bg-slate-700 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4 text-egypt-royalGold" />
            إدارة الطلاب
          </button>

          <button
            onClick={() => setActiveTab('requests')}
            className={`w-full text-right px-4 py-3.5 rounded-xl font-cairo font-bold text-xs flex items-center gap-2 transition shrink-0 md:shrink ${
              activeTab === 'requests' ? 'bg-egypt-darkGreen text-white shadow relative' : 'hover:bg-slate-700 hover:text-white'
            }`}
          >
            <CreditCard className="w-4 h-4 text-egypt-royalGold" />
            طلبات الشحن
            {Object.values(rechargeRequests).filter(r => r.status === 'pending').length > 0 && (
              <span className="bg-red-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-black absolute top-1.5 left-1.5 animate-bounce">
                {Object.values(rechargeRequests).filter(r => r.status === 'pending').length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('vouchers')}
            className={`w-full text-right px-4 py-3.5 rounded-xl font-cairo font-bold text-xs flex items-center gap-2 transition shrink-0 md:shrink ${
              activeTab === 'vouchers' ? 'bg-egypt-darkGreen text-white shadow' : 'hover:bg-slate-700 hover:text-white'
            }`}
          >
            <Key className="w-4 h-4 text-egypt-royalGold" />
            توليد كروت شحن
          </button>

          <button
            onClick={() => setActiveTab('forum')}
            className={`w-full text-right px-4 py-3.5 rounded-xl font-cairo font-bold text-xs flex items-center gap-2 transition shrink-0 md:shrink ${
              activeTab === 'forum' ? 'bg-egypt-darkGreen text-white shadow' : 'hover:bg-slate-700 hover:text-white'
            }`}
          >
            <MessageSquare className="w-4 h-4 text-egypt-royalGold" />
            تحكم المنتدى
          </button>

          <button
            onClick={() => setActiveTab('whatsapp')}
            className={`w-full text-right px-4 py-3.5 rounded-xl font-cairo font-bold text-xs flex items-center gap-2 transition shrink-0 md:shrink ${
              activeTab === 'whatsapp' ? 'bg-egypt-darkGreen text-white shadow' : 'hover:bg-slate-700 hover:text-white'
            }`}
          >
            <MessageSquare className="w-4 h-4 text-egypt-royalGold" />
            إعدادات الواتساب
          </button>

          <button
            onClick={() => setActiveTab('ai')}
            className={`w-full text-right px-4 py-3.5 rounded-xl font-cairo font-bold text-xs flex items-center gap-2 transition shrink-0 md:shrink ${
              activeTab === 'ai' ? 'bg-egypt-darkGreen text-white shadow' : 'hover:bg-slate-700 hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4 text-egypt-royalGold" />
            إعدادات الذكاء الاصطناعي
          </button>
        </aside>

        {/* Workspace panel (Main Admin Panel Area) */}
        <main className="flex-1 p-6 md:p-10 overflow-y-auto">
          
          {/* TAB 1: MANAGE COURSES */}
          {activeTab === 'courses' && (
            <div className="space-y-8">
              <h2 className="font-cairo font-black text-xl text-slate-800 border-r-4 border-egypt-gold pr-3">
                إدارة كورسات ومستويات المنصة
              </h2>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Form to Add/Edit */}
                <form onSubmit={handleSaveChapter} className="lg:col-span-5 bg-white border border-gray-200 p-6 rounded-3xl shadow-sm space-y-4">
                  <h3 className="font-cairo font-bold text-sm text-slate-700 pb-2 border-b border-gray-100 flex items-center justify-between">
                    <span>{isEditingChapter ? 'تعديل بيانات الكورس' : 'إضافة كورس دراسي جديد'}</span>
                    {isEditingChapter && (
                      <button type="button" onClick={handleResetChapterForm} className="text-red-500 text-xs hover:underline">
                        إلغاء التعديل
                      </button>
                    )}
                  </h3>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500">عنوان الكورس/الباب:</label>
                    <input
                      type="text"
                      value={chTitle}
                      onChange={(e) => setChTitle(e.target.value)}
                      placeholder="عنوان الكورس (مثال: الباب الأول: الحملة الفرنسية)"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-tajawal outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-500">سعر الاشتراك (ج.م):</label>
                      <input
                        type="number"
                        value={chPrice}
                        onChange={(e) => setChPrice(e.target.value)}
                        placeholder="سعر الكورس"
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-tajawal outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-500">مستوى الطلاب الدراسي:</label>
                      <select
                        value={chLevel}
                        onChange={(e) => setChLevel(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-tajawal outline-none"
                      >
                        <option value="1">الصف الأول الثانوي</option>
                        <option value="2">الصف الثاني الثانوي</option>
                        <option value="3">الصف الثالث الثانوي</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500">رابط صورة الغلاف (اختياري):</label>
                    <input
                      type="text"
                      value={chImg}
                      onChange={(e) => setChImg(e.target.value)}
                      placeholder="رابط الصورة المباشر (URL)"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-tajawal outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500">وصف تعريفي للكورس:</label>
                    <textarea
                      value={chDesc}
                      onChange={(e) => setChDesc(e.target.value)}
                      rows="3"
                      placeholder="اكتب وصفاً قصيراً لمحتويات الكورس..."
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 text-xs font-tajawal outline-none"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-egypt-darkGreen hover:bg-egypt-green text-white font-cairo font-bold text-xs py-3.5 rounded-2xl flex items-center justify-center gap-1.5 transition"
                  >
                    <Save className="w-4 h-4" />
                    <span>حفظ بيانات الكورس الدراسي</span>
                  </button>
                </form>

                {/* List of existing */}
                <div className="lg:col-span-7 bg-white border border-gray-200 rounded-3xl p-6 shadow-sm space-y-4">
                  <h3 className="font-cairo font-bold text-sm text-slate-700 pb-2 border-b border-gray-100">الكورسات والمستويات الحالية</h3>
                  
                  <div className="divide-y divide-gray-100">
                    {Object.values(chapters).map((ch) => (
                      <div key={ch.id} className="py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                          <span className="font-cairo font-bold text-sm text-gray-800 block">{ch.title}</span>
                          <span className="font-tajawal text-[10px] text-gray-400">
                            الصف {ch.level === '1' ? 'الأول' : ch.level === '2' ? 'الثاني' : 'الثالث'} الثانوي | 💰 {ch.price} ج.م
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleEditChapter(ch)}
                            className="bg-blue-50 text-blue-600 border border-blue-150 px-4 py-1.5 rounded-lg text-[10px] font-bold hover:bg-blue-100 transition"
                          >
                            تعديل ✍️
                          </button>
                          <button
                            onClick={() => handleDeleteChapter(ch.id)}
                            className="bg-red-50 text-red-600 border border-red-150 px-4 py-1.5 rounded-lg text-[10px] font-bold hover:bg-red-100 transition"
                          >
                            حذف 🗑️
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 2: MANAGE LECTURES */}
          {activeTab === 'lectures' && (
            <div className="space-y-8">
              <h2 className="font-cairo font-black text-xl text-slate-800 border-r-4 border-egypt-gold pr-3">
                إدارة محاضرات الدروس والشروحات
              </h2>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Form to Add/Edit */}
                <form onSubmit={handleSaveLecture} className="lg:col-span-5 bg-white border border-gray-200 p-6 rounded-3xl shadow-sm space-y-4">
                  <h3 className="font-cairo font-bold text-sm text-slate-700 pb-2 border-b border-gray-100 flex items-center justify-between">
                    <span>{isEditingLecture ? 'تعديل المحاضرة' : 'رفع محاضرة جديدة'}</span>
                    {isEditingLecture && (
                      <button type="button" onClick={handleResetLectureForm} className="text-red-500 text-xs hover:underline">
                        إلغاء التعديل
                      </button>
                    )}
                  </h3>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500">اختر الكورس التابع له:</label>
                    <select
                      value={lecChId}
                      onChange={(e) => setLecChId(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-tajawal outline-none"
                    >
                      <option value="">اختر الكورس التابع له...</option>
                      {Object.values(chapters).map(c => (
                        <option key={c.id} value={c.id}>{c.title}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500">نوع المحتوى:</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { val: 'lecture', label: '🎥 فيديو يوتيوب' },
                        { val: 'exam', label: '📝 امتحان تفاعلي' },
                        { val: 'pdf', label: '📄 ملف PDF' },
                      ].map(opt => (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() => setLecType(opt.val)}
                          className={`py-2.5 rounded-xl text-[10px] font-bold font-cairo transition border ${
                            lecType === opt.val
                              ? 'bg-egypt-darkGreen text-white border-egypt-darkGreen'
                              : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-egypt-green'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500">عنوان المحاضرة/الدرس:</label>
                    <input
                      type="text"
                      value={lecTitle}
                      onChange={(e) => setLecTitle(e.target.value)}
                      placeholder="عنوان الدرس (مثال: المحاضرة 1: مدخل لدراسة التاريخ)"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-tajawal outline-none"
                    />
                  </div>

                  {lecType === 'lecture' && (
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-500">رابط الفيديو (يوتيوب):</label>
                      <input
                        type="text"
                        value={lecUrl}
                        onChange={(e) => setLecUrl(e.target.value)}
                        placeholder="رابط مشاركة الفيديو أو ID اليوتيوب"
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-tajawal outline-none"
                      />
                    </div>
                  )}

                  {lecType === 'pdf' && (
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-500">رابط ملف PDF المباشر:</label>
                      <input
                        type="text"
                        value={lecPdfUrl}
                        onChange={(e) => setLecPdfUrl(e.target.value)}
                        placeholder="مثال: https://drive.google.com/file/d/XXXXX/preview"
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-tajawal outline-none"
                      />
                      <p className="text-[9px] text-gray-400 mt-1">
                        💡 ارفع الـ PDF على Google Drive واضغط على "مشاركة" ثم انسخ رابط العرض المباشر
                      </p>
                    </div>
                  )}

                  {lecType === 'exam' && (
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-right">
                      <p className="text-[10px] font-tajawal text-amber-700">
                        📝 بعد حفظ الامتحان، اذهب لتبويب <strong>إدارة الامتحانات</strong> لإضافة الأسئلة التفاعلية
                      </p>
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500">النص المكتوب للمحاضرة أو ملخص الشرح (لتغذية الذكاء الاصطناعي):</label>
                    <textarea
                      value={lecSummary}
                      onChange={(e) => setLecSummary(e.target.value)}
                      rows="4"
                      placeholder="انسخ كلام المعلم أو ملخص الدرس هنا ليقوم الشات بوت بفهمه وشرحه للطالب..."
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-xs font-tajawal outline-none"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-egypt-darkGreen hover:bg-egypt-green text-white font-cairo font-bold text-xs py-3.5 rounded-2xl flex items-center justify-center gap-1.5 transition"
                  >
                    <Save className="w-4 h-4" />
                    <span>حفظ بيانات الدرس والمحاضرة</span>
                  </button>
                </form>

                {/* List of existing */}
                <div className="lg:col-span-7 bg-white border border-gray-200 rounded-3xl p-6 shadow-sm space-y-4">
                  <h3 className="font-cairo font-bold text-sm text-slate-700 pb-2 border-b border-gray-100">المحاضرات المرفوعة حالياً</h3>
                  
                  <div className="divide-y divide-gray-100">
                    {Object.values(lectures).map((lec) => (
                      <div key={lec.id} className="py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                              lec.type === 'pdf' ? 'bg-orange-100 text-orange-600' :
                              lec.type === 'exam' ? 'bg-red-100 text-red-600' :
                              'bg-blue-100 text-blue-600'
                            }`}>
                              {lec.type === 'pdf' ? '📄 PDF' : lec.type === 'exam' ? '📝 امتحان' : '🎥 فيديو'}
                            </span>
                          </div>
                          <span className="font-cairo font-bold text-sm text-gray-800 block">{lec.title}</span>
                          <span className="font-tajawal text-[10px] text-gray-400">
                            الكورس: {chapters[lec.chId]?.title?.substring(0, 30) || 'غير معرف'}...
                          </span>
                          {lec.type === 'pdf' && lec.pdfUrl && (
                            <a href={lec.pdfUrl} target="_blank" rel="noreferrer" className="text-[10px] text-orange-500 hover:underline font-bold mt-0.5 block">
                              📎 فتح الـ PDF
                            </a>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleEditLecture(lec)}
                            className="bg-blue-50 text-blue-600 border border-blue-150 px-4 py-1.5 rounded-lg text-[10px] font-bold hover:bg-blue-100 transition"
                          >
                            تعديل ✍️
                          </button>
                          <button
                            onClick={() => handleDeleteLecture(lec.id)}
                            className="bg-red-50 text-red-600 border border-red-150 px-4 py-1.5 rounded-lg text-[10px] font-bold hover:bg-red-100 transition"
                          >
                            حذف 🗑️
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 3: MANAGE QUESTIONS & EXAMS */}
          {activeTab === 'questions' && (
            <div className="space-y-8">
              <h2 className="font-cairo font-black text-xl text-slate-800 border-r-4 border-egypt-gold pr-3">
                إدارة أسئلة الامتحانات التفاعلية لكل درس
              </h2>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Form to Add/Edit */}
                <form onSubmit={handleSaveQuestion} className="lg:col-span-6 bg-white border border-gray-200 p-6 rounded-3xl shadow-sm space-y-4">
                  <h3 className="font-cairo font-bold text-sm text-slate-700 pb-2 border-b border-gray-100 flex items-center justify-between">
                    <span>{isEditingQuestion ? 'تعديل السؤال المحدد' : 'إضافة سؤال جديد للامتحان'}</span>
                    {isEditingQuestion && (
                      <button type="button" onClick={handleResetQuestionForm} className="text-red-500 text-xs hover:underline">
                        إلغاء التعديل
                      </button>
                    )}
                  </h3>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500">اختر الدرس التابع له هذا السؤال:</label>
                    <select
                      value={qLecId}
                      onChange={(e) => setQLecId(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-tajawal outline-none"
                    >
                      <option value="">اختر المحاضرة/الدرس التابع له...</option>
                      {Object.values(lectures).map(l => (
                        <option key={l.id} value={l.id}>{l.title}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-500">وقت الامتحان (بالدقائق):</label>
                      <input
                        type="number"
                        value={qTimer}
                        onChange={(e) => setQTimer(e.target.value)}
                        placeholder="وقت الامتحان الإجمالي"
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-tajawal outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-500">عدد المحاولات المتاحة:</label>
                      <select
                        value={qOneTime ? '1' : '0'}
                        onChange={(e) => setQOneTime(e.target.value === '1')}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-tajawal outline-none"
                      >
                        <option value="0">غير محدود (تدريب مفتوح)</option>
                        <option value="1">محاولة واحدة فقط (امتحان حقيقي)</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500">نص السؤال:</label>
                    <input
                      type="text"
                      value={qText}
                      onChange={(e) => setQText(e.target.value)}
                      placeholder="اكتب نص السؤال هنا بالتفصيل..."
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-tajawal outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-500">خيارات الإجابة A (خيار 1):</label>
                      <input
                        type="text"
                        value={qOptA}
                        onChange={(e) => setQOptA(e.target.value)}
                        placeholder="الخيار الأول"
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-xs font-tajawal outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-500">خيارات الإجابة B (خيار 2):</label>
                      <input
                        type="text"
                        value={qOptB}
                        onChange={(e) => setQOptB(e.target.value)}
                        placeholder="الخيار الثاني"
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-xs font-tajawal outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-500">خيارات الإجابة C (خيار 3):</label>
                      <input
                        type="text"
                        value={qOptC}
                        onChange={(e) => setQOptC(e.target.value)}
                        placeholder="الخيار الثالث"
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-xs font-tajawal outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-500">خيارات الإجابة D (خيار 4):</label>
                      <input
                        type="text"
                        value={qOptD}
                        onChange={(e) => setQOptD(e.target.value)}
                        placeholder="الخيار الرابع"
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-xs font-tajawal outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500">الإجابة الصحيحة المعتمدة:</label>
                    <select
                      value={qCorrect}
                      onChange={(e) => setQCorrect(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-tajawal outline-none"
                    >
                      <option value="0">خيار A (الأول) هو الصحيح</option>
                      <option value="1">خيار B (الثاني) هو الصحيح</option>
                      <option value="2">خيار C (الثالث) هو الصحيح</option>
                      <option value="3">خيار D (الرابع) هو الصحيح</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-egypt-darkGreen hover:bg-egypt-green text-white font-cairo font-bold text-xs py-3.5 rounded-2xl flex items-center justify-center gap-1.5 transition"
                  >
                    <Save className="w-4 h-4" />
                    <span>حفظ السؤال في بنك الأسئلة</span>
                  </button>
                </form>

                {/* List of existing */}
                <div className="lg:col-span-6 bg-white border border-gray-200 rounded-3xl p-6 shadow-sm space-y-4">
                  <h3 className="font-cairo font-bold text-sm text-slate-700 pb-2 border-b border-gray-100">الأسئلة المسجلة ببنك الأسئلة</h3>
                  
                  <div className="divide-y divide-gray-100 max-h-[60vh] overflow-y-auto pr-2">
                    {Object.values(questions).map((q) => (
                      <div key={q.id} className="py-4 flex flex-col justify-between items-start gap-2">
                        <div>
                          <span className="font-tajawal font-bold text-xs text-gray-800 block leading-relaxed">{q.text}</span>
                          <span className="font-tajawal text-[10px] text-gray-400 mt-1 block">
                            الدرس: {lectures[q.lecId]?.title || 'امتحان عام'} | الإجابة الصحيحة: {q.correct === 0 ? 'A' : q.correct === 1 ? 'B' : q.correct === 2 ? 'C' : 'D'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 self-end">
                          <button
                            onClick={() => handleEditQuestion(q)}
                            className="bg-blue-50 text-blue-600 border border-blue-150 px-3 py-1 rounded-md text-[9px] font-bold hover:bg-blue-100 transition"
                          >
                            تعديل
                          </button>
                          <button
                            onClick={() => handleDeleteQuestion(q.id)}
                            className="bg-red-50 text-red-600 border border-red-150 px-3 py-1 rounded-md text-[9px] font-bold hover:bg-red-100 transition"
                          >
                            حذف
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 4: MANAGE STUDENTS */}
          {activeTab === 'students' && (
            <div className="space-y-6">
              <h2 className="font-cairo font-black text-xl text-slate-800 border-r-4 border-egypt-gold pr-3">
                إدارة حسابات الطلاب وتعديل محافظهم المالية
              </h2>

              <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-right border-collapse">
                    <thead>
                      <tr className="border-b border-gray-200 text-xs font-bold text-gray-400 font-cairo">
                        <th className="py-3 px-4">اسم الطالب</th>
                        <th className="py-3 px-4">رقم الموبايل</th>
                        <th className="py-3 px-4">الصف الدراسي</th>
                        <th className="py-3 px-4">رصيد المحفظة</th>
                        <th className="py-3 px-4">حالة الحساب</th>
                        <th className="py-3 px-4 text-center">الإجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-xs sm:text-sm font-tajawal">
                      {Object.values(students).map((student) => (
                        <tr key={student.phone} className="hover:bg-gray-50/50">
                          <td className="py-4 px-4 font-bold text-gray-800">{student.name}</td>
                          <td className="py-4 px-4 text-gray-600">{student.phone}</td>
                          <td className="py-4 px-4 font-semibold text-egypt-darkGreen">
                            {student.level === '1' ? 'الصف الأول' : student.level === '2' ? 'الصف الثاني' : student.level === '3' ? 'الصف الثالث' : 'إدارة'}
                          </td>
                          <td className="py-4 px-4 font-bold text-egypt-gold">{student.balance} ج.م</td>
                          <td className="py-4 px-4">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              student.locked ? 'bg-red-50 text-red-600 border border-red-200/55' : 'bg-green-50 text-green-600 border border-green-200/55'
                            }`}>
                              {student.locked ? 'محظور' : 'نشط'}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-2 justify-center">
                              {/* Add Balance manually input */}
                              <input
                                type="number"
                                placeholder="+ شحن رصيد"
                                value={manualBalanceAdds[student.phone] || ''}
                                onChange={(e) => setManualBalanceAdds(prev => ({ ...prev, [student.phone]: e.target.value }))}
                                className="w-24 bg-gray-50 border border-gray-200 rounded-lg px-2 py-1 text-center text-[10px] outline-none"
                              />
                              <button
                                onClick={() => handleAddBalanceAdmin(student.phone)}
                                className="bg-egypt-darkGreen text-white text-[10px] font-bold px-3 py-1 rounded-lg"
                              >
                                شحن
                              </button>

                              {/* Toggle Lock account */}
                              <button
                                onClick={() => handleToggleLock(student.phone, student.locked)}
                                className={`text-[10px] font-bold px-3 py-1 rounded-lg border flex items-center gap-1 ${
                                  student.locked 
                                    ? 'bg-green-50 text-green-600 border-green-200 hover:bg-green-100' 
                                    : 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100'
                                }`}
                              >
                                {student.locked ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                                <span>{student.locked ? 'تنشيط' : 'حظر الحساب'}</span>
                              </button>

                              {/* Print Report */}
                              {student.role !== 'admin' && (
                                <button
                                  onClick={() => handlePrintStudentReport(student)}
                                  className="bg-slate-800 hover:bg-slate-900 text-white text-[10px] font-bold px-3 py-1 rounded-lg transition"
                                >
                                  🖨️ طباعة التقرير
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: RECHARGE REQUESTS APPROVALS */}
          {activeTab === 'requests' && (
            <div className="space-y-6">
              <h2 className="font-cairo font-black text-xl text-slate-800 border-r-4 border-egypt-gold pr-3">
                طلبات الشحن المعلقة بالمنصة
              </h2>

              <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm space-y-4">
                {Object.values(rechargeRequests).filter(r => r.status === 'pending').length === 0 ? (
                  <div className="p-8 text-center text-gray-400 font-tajawal text-sm">
                    لا توجد أي طلبات شحن معلقة حالياً.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {Object.values(rechargeRequests)
                      .filter(r => r.status === 'pending')
                      .map((req) => (
                        <div key={req.id} className="border border-gray-150 p-6 rounded-2xl flex flex-col justify-between gap-4 shadow-sm bg-slate-50/50">
                          <div>
                            <div className="flex justify-between items-start">
                              <span className="font-cairo font-black text-lg text-egypt-darkGreen">💰 {req.amount} ج.م</span>
                              <span className="text-[10px] text-gray-400 font-tajawal">{new Date(req.time).toLocaleString('ar-EG')}</span>
                            </div>
                            <div className="mt-2 text-xs font-tajawal text-gray-600 space-y-1">
                              <p>👤 اسم الطالب: {req.name}</p>
                              <p>📱 هاتف الطالب: {req.phone}</p>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <button
                              onClick={() => handleApproveRequest(req.id)}
                              className="flex-1 bg-green-600 hover:bg-green-700 text-white font-cairo font-bold text-xs py-2 rounded-xl"
                            >
                              موافقة وشحن الحساب ✅
                            </button>
                            <button
                              onClick={() => handleRejectRequest(req.id)}
                              className="bg-white hover:bg-gray-100 text-gray-400 font-cairo font-bold text-xs py-2 rounded-xl border border-gray-200"
                            >
                              رفض طلب الدفع ✕
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 6: GENERATE VOUCHERS */}
          {activeTab === 'vouchers' && (
            <div className="space-y-8">
              <h2 className="font-cairo font-black text-xl text-slate-800 border-r-4 border-egypt-gold pr-3">
                توليد كروت شحن المنصة المطبوعة (Voucher Codes)
              </h2>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Form to generate */}
                <form onSubmit={handleGenerateVouchers} className="lg:col-span-5 bg-white border border-gray-200 p-6 rounded-3xl shadow-sm space-y-4">
                  <h3 className="font-cairo font-bold text-sm text-slate-700 pb-2 border-b border-gray-100">خيارات توليد الأكواد</h3>
                  
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500">قيمة الكارت المالية (ج.م):</label>
                    <select
                      value={voucherAmount}
                      onChange={(e) => setVoucherAmount(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-tajawal outline-none"
                    >
                      <option value="10">10 جنيه مصري</option>
                      <option value="20">20 جنيه مصري</option>
                      <option value="30">30 جنيه مصري</option>
                      <option value="50">50 جنيه مصري</option>
                      <option value="75">75 جنيه مصري</option>
                      <option value="100">100 جنيه مصري</option>
                      <option value="120">120 جنيه مصري</option>
                      <option value="150">150 جنيه مصري</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500">عدد الأكواد المراد توليدها:</label>
                    <input
                      type="number"
                      value={voucherCount}
                      onChange={(e) => setVoucherCount(e.target.value)}
                      placeholder="عدد الكروت (مثال: 10)"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-tajawal outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-egypt-darkGreen hover:bg-egypt-green text-white font-cairo font-bold text-xs py-3.5 rounded-2xl flex items-center justify-center gap-1.5 transition"
                  >
                    <Key className="w-4 h-4" />
                    <span>توليد وحفظ الأكواد في النظام</span>
                  </button>
                </form>

                {/* Display generated codes */}
                <div className="lg:col-span-7 bg-white border border-gray-200 rounded-3xl p-6 shadow-sm space-y-4">
                  <h3 className="font-cairo font-bold text-sm text-slate-700 pb-2 border-b border-gray-100">الأكواد التي تم توليدها مؤخراً</h3>
                  
                  {generatedCodesList.length === 0 ? (
                    <div className="p-8 text-center text-gray-400 font-tajawal text-sm">
                      قم بملء النموذج وضغط توليد لعرض أكواد الكروت القابلة للطباعة هنا.
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-[45vh] overflow-y-auto">
                      {generatedCodesList.map((code, index) => (
                        <div key={index} className="p-3 bg-gray-50 border border-dashed border-gray-300 rounded-xl font-cairo font-black text-xs text-center flex justify-between items-center px-4">
                          <span className="text-gray-400">كارت شحن بقيمة {voucherAmount} ج.م</span>
                          <span className="text-egypt-darkGreen tracking-wider select-all">{code}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

          {/* TAB 7: FORUM MODERATION */}
          {activeTab === 'forum' && (
            <div className="space-y-6">
              <h2 className="font-cairo font-black text-xl text-slate-800 border-r-4 border-egypt-gold pr-3">
                تحكم ومراقبة رسائل المنتدى التعليمي
              </h2>

              <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm space-y-4">
                <div className="divide-y divide-gray-100 max-h-[65vh] overflow-y-auto pr-2">
                  {chats.map((chat) => (
                    <div key={chat.id} className="py-4 flex justify-between items-center gap-4">
                      <div>
                        <span className="text-xs font-bold text-gray-500 font-cairo">
                          👤 {chat.name} ({chat.phone})
                        </span>
                        <p className="font-tajawal text-xs sm:text-sm text-gray-700 mt-1 leading-relaxed">
                          {chat.text}
                        </p>
                      </div>

                      <button
                        onClick={() => handleDeleteChatMsg(chat.id)}
                        className="bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 p-2.5 rounded-xl shrink-0 transition"
                        title="حذف الرسالة"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: WHATSAPP SETTINGS */}
          {activeTab === 'whatsapp' && (
            <div className="space-y-6">
              <h2 className="font-cairo font-black text-xl text-slate-800 border-r-4 border-egypt-gold pr-3">
                إعدادات إرسال النتائج تلقائياً عبر WhatsApp API
              </h2>

              <div className="bg-blue-50/70 border border-blue-200/50 p-5 rounded-3xl flex gap-3 text-xs text-blue-800 leading-relaxed font-tajawal" dir="rtl">
                <span className="text-lg">💡</span>
                <div>
                  <p className="font-bold font-cairo text-blue-900 mb-1">دليل إعداد الخدمة عبر UltraMsg:</p>
                  <p>1. قم بإنشاء حساب مجاني أو مدفوع على موقع <a href="https://ultramsg.com" target="_blank" rel="noopener noreferrer" className="underline font-bold text-blue-700">ultramsg.com</a>.</p>
                  <p>2. بعد تسجيل الدخول، قم بإنشاء نسخة (Instance) جديدة وانسخ <strong>Instance ID</strong> و <strong>Token</strong> وضعهما في الخانات المخصصة على اليسار.</p>
                  <p>3. اضغط على زر "توليد رمز QR للاتصال" أدناه ثم امسح الكود ضوئياً بهاتفك لتفعيل الإرسال التلقائي.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Column 1: QR Code Connection */}
                <div className="lg:col-span-5 bg-white border border-gray-200 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6">
                  <h3 className="font-cairo font-bold text-sm text-slate-700 pb-2 border-b border-gray-100 flex items-center justify-between">
                    <span>ربط واتساب المنصة بالـ QR Code 📱</span>
                    <span className={`w-2.5 h-2.5 rounded-full ${
                      connectionStatus === 'connected' ? 'bg-green-500 animate-ping' : 'bg-gray-400'
                    }`}></span>
                  </h3>

                  {connectionStatus === 'disconnected' && (
                    <div className="text-center py-6 space-y-4">
                      <div className="w-16 h-16 bg-gray-50 border border-gray-200 rounded-2xl flex items-center justify-center text-3xl mx-auto shadow-inner">
                        📲
                      </div>
                      <p className="text-xs text-gray-550 font-tajawal leading-relaxed">
                        قم بتوليد رمز الـ QR لتوصيل هاتفك الشخصي بالمنصة وإرسال درجات الامتحانات مباشرة لأولياء الأمور ومتابعة الرسائل من جوالك.
                      </p>
                      <button
                        onClick={handleGenerateQR}
                        type="button"
                        className="bg-egypt-darkGreen hover:bg-egypt-green text-white font-cairo font-bold text-xs px-6 py-3 rounded-xl shadow transition"
                      >
                        توليد رمز QR للاتصال 🔗
                      </button>
                    </div>
                  )}

                  {connectionStatus === 'generating' && (
                    <div className="text-center py-8 space-y-4">
                      <div className="w-10 h-10 border-4 border-egypt-gold border-t-transparent rounded-full animate-spin mx-auto"></div>
                      <p className="text-xs text-gray-550 font-tajawal">جاري الاتصال بخادم البوابة وتوليد الرمز المربع...</p>
                    </div>
                  )}

                  {connectionStatus === 'waiting' && qrCodeUrl && (
                    <div className="text-center space-y-4">
                      <div className="bg-white p-3 border-2 border-dashed border-gray-200 rounded-2xl inline-block shadow-sm">
                        <img src={qrCodeUrl} alt="WhatsApp QR Code" className="w-48 h-48 mx-auto" />
                      </div>
                      <div className="text-right text-xs text-gray-550 space-y-2 bg-slate-50 p-4 rounded-xl font-tajawal" dir="rtl">
                        <p className="font-bold font-cairo text-gray-700">خطوات الربط والمتابعة:</p>
                        <p>1. افتح تطبيق واتساب على هاتفك الشخصي.</p>
                        <p>2. اضغط على خيار <strong>الأجهزة المرتبطة (Linked Devices)</strong>.</p>
                        <p>3. اضغط على <strong>ربط جهاز (Link a Device)</strong> ووجّه الكاميرا نحو الرمز المربع أعلاه.</p>
                      </div>
                      <p className="text-[10px] text-orange-500 font-bold animate-pulse">بانتظار مسح الرمز من الهاتف...</p>
                    </div>
                  )}

                  {connectionStatus === 'connected' && (
                    <div className="text-center py-6 space-y-4">
                      <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center text-3xl mx-auto shadow-sm">
                        ✓
                      </div>
                      <div className="space-y-1">
                        <span className="block font-cairo font-bold text-sm text-green-600">تم الاتصال بالهاتف بنجاح!</span>
                        <span className="block text-[11px] text-gray-550 font-tajawal">الحساب المرتبط: <strong>{linkedPhone}</strong></span>
                        <span className="block text-[10px] text-gray-400">يمكنك الآن إرسال الرسائل ومتابعة العمليات من جوالك مباشرة.</span>
                      </div>
                      <div className="pt-2">
                        <button
                          onClick={handleDisconnectQR}
                          type="button"
                          className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-cairo font-bold text-xs px-6 py-2.5 rounded-xl transition shadow-sm"
                        >
                          قطع الاتصال بالهاتف ✕
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Column 2: Manual API Settings */}
                <div className="lg:col-span-7 bg-white border border-gray-200 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6">
                  <h3 className="font-cairo font-bold text-sm text-slate-700 pb-2 border-b border-gray-100">
                    الإعدادات اليدوية وقالب الرسالة المخصصة
                  </h3>
                  
                  <form onSubmit={handleSaveWhatsApp} className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-150">
                      <div>
                        <span className="block font-cairo font-bold text-sm text-gray-800">تفعيل الإرسال التلقائي</span>
                        <span className="block text-[10px] text-gray-400 mt-0.5">عند تفعيل هذا الخيار، سيتم إرسال رسالة لولي الأمر فور انتهاء الطالب من أداء أي كويز.</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={waSettings.enabled}
                        onChange={(e) => setWaSettings({ ...waSettings, enabled: e.target.checked })}
                        className="w-5 h-5 accent-egypt-darkGreen cursor-pointer"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-500">نوع المزود (Provider):</label>
                        <select
                          value={waSettings.provider}
                          onChange={(e) => setWaSettings({ ...waSettings, provider: e.target.value })}
                          className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-tajawal outline-none"
                        >
                          <option value="ultramsg">Ultramsg API</option>
                          <option value="custom">بوابة مخصصة (Custom URL)</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-500">معرف الحساب (Instance ID) أو الرابط:</label>
                        <input
                          type="text"
                          value={waSettings.instanceId}
                          onChange={(e) => setWaSettings({ ...waSettings, instanceId: e.target.value })}
                          placeholder="Instance ID (مثال: instance12345)"
                          className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-tajawal outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-500">رمز الدخول (API Token):</label>
                      <input
                        type="password"
                        value={waSettings.token}
                        onChange={(e) => setWaSettings({ ...waSettings, token: e.target.value })}
                        placeholder="API Token Key"
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-tajawal outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-500">قالب الرسالة المخصصة (Message Template):</label>
                      <span className="block text-[9px] text-gray-400 mb-1">استخدم الكلمات المفتاحية التالية: {"{student_name}"} لاسم الطالب، {"{lecture_title}"} لعنوان الكويز، {"{score}"} للدرجة المئوية.</span>
                      <textarea
                        value={waSettings.template}
                        onChange={(e) => setWaSettings({ ...waSettings, template: e.target.value })}
                        rows="4"
                        placeholder="نص رسالة الواتساب..."
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 text-xs font-tajawal outline-none"
                      ></textarea>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-egypt-darkGreen hover:bg-egypt-green text-white font-cairo font-bold text-xs py-3.5 rounded-2xl flex items-center justify-center gap-1.5 transition"
                    >
                      <Save className="w-4 h-4" />
                      <span>حفظ الإعدادات يدوياً</span>
                    </button>
                  </form>

                  <hr className="border-gray-100 my-6" />

                  <div className="space-y-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <h4 className="font-cairo font-bold text-xs text-slate-700">🧪 فحص الاتصال وإرسال رسالة اختبار</h4>
                    <p className="text-[10px] text-gray-400">أدخل رقم هاتف لتجربة إرسال رسالة نموذجية والتأكد من نجاح ربط الواتساب.</p>
                    
                    <div className="flex gap-2">
                      <input
                        type="tel"
                        placeholder="رقم الهاتف (مثال: 010xxxxxxxx)"
                        value={testPhoneNumber}
                        onChange={(e) => setTestPhoneNumber(e.target.value)}
                        className="flex-1 bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-tajawal outline-none"
                      />
                      <button
                        onClick={handleSendTestMessage}
                        disabled={isSendingTest}
                        type="button"
                        className="bg-blue-600 hover:bg-blue-700 text-white font-cairo font-bold text-xs px-5 py-2.5 rounded-xl transition disabled:opacity-50"
                      >
                        {isSendingTest ? 'جاري الإرسال...' : 'إرسال رسالة تجريبية ✉'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 9: AI SETTINGS */}
          {activeTab === 'ai' && (
            <div className="space-y-6">
              <h2 className="font-cairo font-black text-xl text-slate-800 border-r-4 border-egypt-gold pr-3">
                إعدادات الذكاء الاصطناعي (مساعد الطالب الذكي)
              </h2>

              <div className="bg-[#f5f7f2] border border-[#536a40]/30 p-5 rounded-3xl flex gap-3 text-xs text-[#384929] leading-relaxed font-tajawal" dir="rtl">
                <span className="text-lg">🤖</span>
                <div>
                  <p className="font-bold font-cairo text-[#384929] mb-1">تفعيل وتخصيص مساعد الذكاء الاصطناعي:</p>
                  <p>1. المنصة تستخدم موديلات <strong>Google Gemini</strong> المتطورة لتقديم شرح وإجابة على أسئلة الطلاب.</p>
                  <p>2. للحصول على مفتاح الـ API، تفضل بزيارة موقع <a href="https://aistudio.google.com/" target="_blank" rel="noopener noreferrer" className="underline font-bold text-blue-700">Google AI Studio</a> واحصل على مفتاح مجاني (Free API Key).</p>
                  <p>3. أدخل مفتاح الـ API في خانة مفتاح الـ API لحفظ البيانات وتفعيل المساعد الصوتي والكتابي للطلاب في صفحة المحاضرات.</p>
                </div>
              </div>

              <div className="bg-white border border-gray-200 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6 max-w-xl">
                <h3 className="font-cairo font-bold text-sm text-slate-700 pb-2 border-b border-gray-100">
                  بيانات الربط مع Google Gemini API
                </h3>
                
                <form onSubmit={handleSaveAISettings} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500">مفتاح API الخاص بـ Google Gemini (API Key):</label>
                    <input
                      type="password"
                      value={aiSettingsState.apiKey}
                      onChange={(e) => setAiSettingsState({ ...aiSettingsState, apiKey: e.target.value })}
                      placeholder="AIzaSy..."
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-tajawal outline-none text-left"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500">الموديل المستخدم (Model):</label>
                    <select
                      value={aiSettingsState.model}
                      onChange={(e) => setAiSettingsState({ ...aiSettingsState, model: e.target.value })}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-tajawal outline-none"
                    >
                      <option value="gemini-2.5-flash">Gemini 2.5 Flash (الأسرع والأحدث)</option>
                      <option value="gemini-2.0-flash">Gemini 2.0 Flash (افتراضي ومستقر)</option>
                      <option value="gemini-1.5-flash">Gemini 1.5 Flash (خيار إضافي)</option>
                      <option value="gemini-1.5-pro">Gemini 1.5 Pro (أقوى في الاستنتاج المعقد)</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-egypt-darkGreen hover:bg-egypt-green text-white font-cairo font-bold text-xs py-3.5 rounded-2xl flex items-center justify-center gap-1.5 transition shadow"
                  >
                    <Save className="w-4 h-4" />
                    <span>حفظ إعدادات الذكاء الاصطناعي</span>
                  </button>
                </form>
              </div>
            </div>
          )}

        </main>

      </div>
    </div>
  </div>
  );
}
