import React, { useState } from 'react';
import { db } from '../database/db.js';
import { User, Phone, Lock, BookOpen, Crown, X, MapPin, GraduationCap, KeyRound, ArrowRight, ShieldCheck } from 'lucide-react';

export default function AuthScreen({ onLoginSuccess, onClose }) {
  const [tab, setTab] = useState('login'); // login, register, reset

  // Login / Register fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [pass, setPass] = useState('');
  const [level, setLevel] = useState('3');
  const [parentPhone, setParentPhone] = useState('');
  const [governorate, setGovernorate] = useState('');
  const [track, setTrack] = useState('عام');

  // Reset password fields
  const [resetPhone, setResetPhone] = useState('');
  const [resetParentPhone, setResetParentPhone] = useState('');
  const [resetNewPass, setResetNewPass] = useState('');
  const [resetConfirmPass, setResetConfirmPass] = useState('');
  const [resetDone, setResetDone] = useState(false);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (!phone || !pass) {
      alert('الرجاء كتابة رقم الهاتف وكلمة المرور!');
      return;
    }

    if (tab === 'login') {
      // Admin bypass
      if (phone === '01550908118' && pass === '22574') {
        const adminUser = {
          name: 'الأستاذ محمد علي (المدير)',
          phone: '01550908118',
          role: 'admin',
          level: 'ALL',
          balance: 1000000,
          courses: {}
        };
        localStorage.setItem('golden_user', JSON.stringify(adminUser));
        onLoginSuccess(adminUser);
        return;
      }

      const res = db.loginStudent(phone, pass);
      if (res.success) {
        localStorage.setItem('golden_user', JSON.stringify(res.user));
        onLoginSuccess(res.user);
      } else {
        alert(res.message);
      }
    } else if (tab === 'register') {
      if (!name) {
        alert('الرجاء إدخال اسم الطالب ثلاثي!');
        return;
      }
      if (!parentPhone) {
        alert('الرجاء إدخال رقم هاتف ولي الأمر!');
        return;
      }
      if (!governorate) {
        alert('الرجاء إدخال المحافظة!');
        return;
      }
      const res = await db.registerStudent(name, phone, pass, level, parentPhone, governorate, track);
      if (res.success) {
        alert('✅ تم إنشاء حساب الطالب بنجاح! يمكنك الآن تسجيل الدخول.');
        setTab('login');
        setPhone('');
        setPass('');
      } else {
        alert(res.message);
      }
    }
  };

  const handleResetPassword = (e) => {
    e.preventDefault();
    if (!resetPhone || !resetParentPhone || !resetNewPass || !resetConfirmPass) {
      alert('الرجاء تعبئة جميع الحقول!');
      return;
    }
    if (resetNewPass !== resetConfirmPass) {
      alert('كلمة المرور الجديدة وتأكيدها غير متطابقين!');
      return;
    }
    if (resetNewPass.length < 4) {
      alert('كلمة المرور يجب أن تكون 4 أرقام على الأقل!');
      return;
    }

    const res = db.resetPasswordByParentPhone(resetPhone, resetParentPhone, resetNewPass);
    if (res.success) {
      setResetDone(true);
    } else {
      alert(res.message);
    }
  };

  const goBackToLogin = () => {
    setTab('login');
    setResetPhone('');
    setResetParentPhone('');
    setResetNewPass('');
    setResetConfirmPass('');
    setResetDone(false);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-md flex items-center justify-center p-4" dir="rtl">
      <div className="bg-white/98 dark:bg-slate-900/98 w-full max-w-md rounded-[35px] border border-gray-150/30 dark:border-slate-800/50 p-8 relative shadow-2xl transition-all duration-300">

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-6 left-6 text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Logo */}
        <div className="w-16 h-16 bg-egypt-darkGreen border border-egypt-gold/30 text-egypt-royalGold rounded-3xl flex items-center justify-center text-3xl mx-auto mb-4 shadow-md">
          👑
        </div>

        <h2 className="text-center font-cairo font-black text-xl text-egypt-darkGreen dark:text-egypt-royalGold mb-5">
          منصة الأستاذ محمد علي
        </h2>

        {/* Tab Toggle - 3 tabs */}
        {tab !== 'reset' && (
          <div className="flex gap-2 mb-6 bg-gray-100 dark:bg-slate-800 p-1 rounded-2xl">
            <button
              onClick={() => setTab('login')}
              className={`flex-1 py-3 rounded-xl font-cairo font-black text-xs transition duration-200 ${
                tab === 'login' ? 'bg-white dark:bg-slate-900 shadow text-egypt-darkGreen dark:text-egypt-royalGold' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              دخول الطالب 🚀
            </button>

            <button
              onClick={() => setTab('register')}
              className={`flex-1 py-3 rounded-xl font-cairo font-black text-xs transition duration-200 ${
                tab === 'register' ? 'bg-white dark:bg-slate-900 shadow text-egypt-darkGreen dark:text-egypt-royalGold' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              حساب جديد ✨
            </button>
          </div>
        )}

        {/* ====== LOGIN / REGISTER FORM ====== */}
        {(tab === 'login' || tab === 'register') && (
          <form onSubmit={handleAuthSubmit} className="space-y-4">

            {tab === 'register' && (
              <div className="relative">
                <span className="absolute inset-y-0 right-4 flex items-center text-gray-400">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  placeholder="الاسم ثلاثي أو رباعي"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-2xl pr-12 pl-4 py-3.5 text-sm font-tajawal outline-none focus:border-egypt-gold dark:text-white transition"
                />
              </div>
            )}

            <div className="relative">
              <span className="absolute inset-y-0 right-4 flex items-center text-gray-400">
                <Phone className="w-4 h-4" />
              </span>
              <input
                type="tel"
                placeholder="رقم الموبايل"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-2xl pr-12 pl-4 py-3.5 text-sm font-tajawal outline-none focus:border-egypt-gold dark:text-white transition text-right"
                dir="ltr"
              />
            </div>

            <div className="relative">
              <span className="absolute inset-y-0 right-4 flex items-center text-gray-400">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type="password"
                placeholder="كلمة المرور"
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                className="w-full bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-2xl pr-12 pl-4 py-3.5 text-sm font-tajawal outline-none focus:border-egypt-gold dark:text-white transition text-right"
                dir="ltr"
              />
            </div>

            {tab === 'register' && (
              <>
                <div className="relative">
                  <span className="absolute inset-y-0 right-4 flex items-center text-gray-400">
                    <Phone className="w-4 h-4" />
                  </span>
                  <input
                    type="tel"
                    placeholder="رقم موبايل ولي الأمر"
                    value={parentPhone}
                    onChange={(e) => setParentPhone(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-2xl pr-12 pl-4 py-3.5 text-sm font-tajawal outline-none focus:border-egypt-gold dark:text-white transition text-right"
                    dir="ltr"
                  />
                </div>

                <div className="relative">
                  <span className="absolute inset-y-0 right-4 flex items-center text-gray-400">
                    <MapPin className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    placeholder="المحافظة (مثال: البحيرة)"
                    value={governorate}
                    onChange={(e) => setGovernorate(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-2xl pr-12 pl-4 py-3.5 text-sm font-tajawal outline-none focus:border-egypt-gold dark:text-white transition"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="relative">
                    <span className="absolute inset-y-0 right-4 flex items-center text-gray-400">
                      <GraduationCap className="w-4 h-4" />
                    </span>
                    <select
                      value={track}
                      onChange={(e) => setTrack(e.target.value)}
                      className="w-full bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-2xl pr-12 pl-2 py-3.5 text-xs font-tajawal outline-none focus:border-egypt-gold dark:text-white transition"
                    >
                      <option value="عام">ثانوي عام</option>
                      <option value="أزهر">ثانوي أزهري</option>
                      <option value="دولي">ثانوي دولي</option>
                    </select>
                  </div>

                  <div className="relative">
                    <span className="absolute inset-y-0 right-4 flex items-center text-gray-400">
                      <BookOpen className="w-4 h-4" />
                    </span>
                    <select
                      value={level}
                      onChange={(e) => setLevel(e.target.value)}
                      className="w-full bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-2xl pr-12 pl-2 py-3.5 text-xs font-tajawal outline-none focus:border-egypt-gold dark:text-white transition"
                    >
                      <option value="1">الصف الأول</option>
                      <option value="2">الصف الثاني</option>
                      <option value="3">الصف الثالث</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              className="w-full bg-egypt-darkGreen hover:bg-egypt-green text-white font-cairo font-bold text-sm py-4 rounded-2xl shadow-md transition duration-200 mt-2"
            >
              {tab === 'login' ? 'دخول للمنصة 🚀' : 'سجل حسابك وابدأ التعلم ✨'}
            </button>

            {/* Forgot password link - only on login tab */}
            {tab === 'login' && (
              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => setTab('reset')}
                  className="text-xs font-cairo font-bold text-egypt-green dark:text-egypt-royalGold hover:underline flex items-center gap-1.5 mx-auto transition"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  نسيت كلمة المرور؟ اضغط هنا لتغييرها
                </button>
              </div>
            )}
          </form>
        )}

        {/* ====== RESET PASSWORD ====== */}
        {tab === 'reset' && (
          <div className="space-y-5">

            {/* Header */}
            <div className="flex items-center gap-3 mb-2">
              <button
                onClick={goBackToLogin}
                className="text-gray-400 hover:text-egypt-darkGreen transition"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
              <div>
                <h3 className="font-cairo font-black text-base text-egypt-darkGreen dark:text-egypt-royalGold">
                  تغيير كلمة المرور 🔑
                </h3>
                <p className="text-[11px] font-tajawal text-gray-400">
                  سيتم التحقق من هويتك عبر رقم ولي الأمر
                </p>
              </div>
            </div>

            {!resetDone ? (
              <form onSubmit={handleResetPassword} className="space-y-4">

                {/* Phone */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-500 font-cairo">رقم موبايل الطالب:</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 right-4 flex items-center text-gray-400">
                      <Phone className="w-4 h-4" />
                    </span>
                    <input
                      type="tel"
                      placeholder="01xxxxxxxxx"
                      value={resetPhone}
                      onChange={(e) => setResetPhone(e.target.value)}
                      required
                      className="w-full bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-2xl pr-12 pl-4 py-3 text-sm font-tajawal outline-none focus:border-egypt-gold dark:text-white transition text-right"
                      dir="ltr"
                    />
                  </div>
                </div>

                {/* Parent Phone (verification) */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-500 font-cairo">رقم موبايل ولي الأمر (للتحقق):</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 right-4 flex items-center text-gray-400">
                      <ShieldCheck className="w-4 h-4" />
                    </span>
                    <input
                      type="tel"
                      placeholder="01xxxxxxxxx"
                      value={resetParentPhone}
                      onChange={(e) => setResetParentPhone(e.target.value)}
                      required
                      className="w-full bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-2xl pr-12 pl-4 py-3 text-sm font-tajawal outline-none focus:border-egypt-gold dark:text-white transition text-right"
                      dir="ltr"
                    />
                  </div>
                </div>

                {/* New password */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-500 font-cairo">كلمة المرور الجديدة:</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 right-4 flex items-center text-gray-400">
                      <Lock className="w-4 h-4" />
                    </span>
                    <input
                      type="password"
                      placeholder="كلمة مرور جديدة (4 أحرف على الأقل)"
                      value={resetNewPass}
                      onChange={(e) => setResetNewPass(e.target.value)}
                      required
                      className="w-full bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-2xl pr-12 pl-4 py-3 text-sm font-tajawal outline-none focus:border-egypt-gold dark:text-white transition"
                      dir="ltr"
                    />
                  </div>
                </div>

                {/* Confirm password */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-500 font-cairo">تأكيد كلمة المرور:</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 right-4 flex items-center text-gray-400">
                      <Lock className="w-4 h-4" />
                    </span>
                    <input
                      type="password"
                      placeholder="أعد كتابة كلمة المرور الجديدة"
                      value={resetConfirmPass}
                      onChange={(e) => setResetConfirmPass(e.target.value)}
                      required
                      className="w-full bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-2xl pr-12 pl-4 py-3 text-sm font-tajawal outline-none focus:border-egypt-gold dark:text-white transition"
                      dir="ltr"
                    />
                  </div>
                </div>

                {/* Hint box */}
                <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 rounded-2xl p-3 text-right">
                  <p className="text-[11px] font-tajawal text-amber-700 dark:text-amber-400">
                    ⚠️ <strong>ملاحظة:</strong> يجب أن يتطابق رقم ولي الأمر مع الرقم المسجل عند التسجيل في المنصة للتحقق من هويتك.
                  </p>
                </div>

                <button
                  type="submit"
                  className="w-full bg-egypt-darkGreen hover:bg-egypt-green text-white font-cairo font-bold text-sm py-4 rounded-2xl shadow-md transition duration-200"
                >
                  تغيير كلمة المرور 🔑
                </button>
              </form>
            ) : (
              /* Success State */
              <div className="text-center space-y-6 py-4">
                <div className="w-20 h-20 bg-green-100 dark:bg-green-950/40 rounded-full flex items-center justify-center text-4xl mx-auto border-4 border-green-300 dark:border-green-700">
                  ✅
                </div>
                <div>
                  <h3 className="font-cairo font-black text-lg text-green-600 dark:text-green-400 mb-2">
                    تم تغيير كلمة المرور بنجاح!
                  </h3>
                  <p className="text-sm font-tajawal text-gray-500 dark:text-gray-400">
                    يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة
                  </p>
                </div>
                <button
                  onClick={goBackToLogin}
                  className="w-full bg-egypt-darkGreen hover:bg-egypt-green text-white font-cairo font-bold text-sm py-4 rounded-2xl shadow-md transition duration-200 flex items-center justify-center gap-2"
                >
                  <ArrowRight className="w-4 h-4" />
                  الذهاب لصفحة تسجيل الدخول
                </button>
              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
}
