// Firebase & LocalStorage Database Engine for Pharaoh Educational Platform
// *** localStorage is the PRIMARY database. Firebase is optional background sync ***
import { initializeApp } from "firebase/app";
import { getDatabase, ref, set, onValue, update, remove, get, child } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyDCcvAIRBRWfFV3BkJhzouzASLclCmiprM",
  authDomain: "mr--mohamed-ali.firebaseapp.com",
  databaseURL: "https://mr--mohamed-ali-default-rtdb.firebaseio.com",
  projectId: "mr--mohamed-ali",
  storageBucket: "mr--mohamed-ali.firebasestorage.app",
  messagingSenderId: "883410684111",
  appId: "1:883410684111:web:0e7967454f638778c90fba",
  measurementId: "G-L4V26M4V4M"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const rtdb = getDatabase(app);

// Is Firebase available for writing?
let firebaseWritable = false;

// Clean and format Egyptian phone numbers for WhatsApp API (UltraMsg)
function cleanEgyptianPhone(phone) {
  if (!phone) return "";
  let cleaned = phone.toString().replace(/\D/g, "");
  if (cleaned.startsWith("00")) {
    cleaned = cleaned.substring(2);
  }
  if (cleaned.startsWith("01") && cleaned.length === 11) {
    cleaned = "2" + cleaned;
  } else if (cleaned.startsWith("1") && cleaned.length === 10) {
    cleaned = "20" + cleaned;
  }
  return cleaned;
}

// Safe Firebase write - try to write, silently ignore errors
function fbSet(path, value) {
  try {
    set(ref(rtdb, path), value).catch(() => {});
  } catch (e) {}
}

function fbUpdate(updates) {
  try {
    update(ref(rtdb), updates).catch(() => {});
  } catch (e) {}
}

function fbRemove(path) {
  try {
    remove(ref(rtdb, path)).catch(() => {});
  } catch (e) {}
}

// Persist entire localCache to localStorage
function persist() {
  try {
    localStorage.setItem("pharaoh_db", JSON.stringify(localCache));
  } catch (e) {
    console.warn("localStorage persist failed:", e);
  }
}

const SEED_DATA = {
  students: {
    "01550908118": {
      name: "الأستاذ محمد علي (المدير)",
      phone: "01550908118",
      pass: "22574",
      level: "ALL",
      balance: 1000000,
      role: "admin",
      locked: false,
      courses: {}
    },
    "01234567890": {
      name: "أحمد فرعون",
      phone: "01234567890",
      pass: "123456",
      level: "3",
      parentPhone: "01551790600",
      governorate: "البحيرة",
      track: "عام",
      points: 1,
      status: "مبتدئ",
      balance: 150,
      role: "student",
      locked: false,
      courses: {
        "ch-3": true
      }
    }
  },
  chapters: {
    "ch-1": {
      id: "ch-1",
      title: "التاريخ والجغرافيا: فرعوني الصغير (الصف الأول الثانوي)",
      level: "1",
      price: 50,
      img: "https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=600&q=80",
      desc: "شرح كامل ومبسط لمنهج التاريخ والجغرافيا لطلاب الصف الأول الثانوي مع تدريبات شاملة واختبارات دورية."
    },
    "ch-2": {
      id: "ch-2",
      title: "التاريخ والجغرافيا: فرعوني المتوسط (الصف الثاني الثانوي)",
      level: "2",
      price: 75,
      img: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=600&q=80",
      desc: "رحلة تفصيلية في تاريخ مصر القديمة وجغرافية التنمية لطلاب الصف الثاني الثانوي بشكل تفاعلي."
    },
    "ch-3": {
      id: "ch-3",
      title: "التاريخ والجغرافيا: فرعوني الكبير (الصف الثالث الثانوي / البكالوريا المصرية)",
      level: "3",
      price: 120,
      img: "https://images.unsplash.com/photo-1600577916048-804c9191e36c?auto=format&fit=crop&w=600&q=80",
      desc: "المنهج الأكبر والأهم! شرح وتدريبات البكالوريا المصرية والأزهر بأسلوب فرعوني مبتكر يؤهلك للحصول على الدرجة النهائية."
    }
  },
  lectures: {
    "lec-3-1": {
      id: "lec-3-1",
      chId: "ch-3",
      title: "المحاضرة 1: الحملة الفرنسية على مصر والشام - الأسباب والنتائج",
      url: "https://www.youtube.com/embed/3k-eO1oGZts",
      type: "lecture"
    },
    "lec-3-2": {
      id: "lec-3-2",
      chId: "ch-3",
      title: "المحاضرة 2: بروز الشخصية المصرية وظهور محمد علي",
      url: "https://www.youtube.com/embed/Rpl3C1qP_s4",
      type: "lecture"
    },
    "exam-3-1": {
      id: "exam-3-1",
      chId: "ch-3",
      title: "الامتحان الشامل على الباب الأول (الحملة الفرنسية)",
      url: "",
      type: "exam"
    }
  },
  questions: {
    "q-1": {
      id: "q-1",
      lecId: "lec-3-1",
      text: "ما هو السبب الرئيسي لإرسال فرنسا الحملة الفرنسية إلى مصر عام 1798؟",
      a: "نشر مبادئ الثورة الفرنسية في الشرق",
      b: "قطع طريق المواصلات بين إنجلترا ومستعمراتها في الهند",
      c: "مساعدة المماليك في تنظيم دولتهم",
      d: "التحالف مع الدولة العثمانية ضد روسيا",
      correct: 1,
      timer: 10,
      oneTime: true
    },
    "q-2": {
      id: "q-2",
      lecId: "lec-3-1",
      text: "من هو القائد الفرنسي الذي تولى قيادة الحملة الفرنسية بعد مغادرة نابليون بونابرت سراً؟",
      a: "مينو",
      b: "ديبوي",
      c: "كليبر",
      d: "نيلسون",
      correct: 2,
      timer: 10,
      oneTime: true
    },
    "q-3": {
      id: "q-3",
      lecId: "exam-3-1",
      text: "أي من العوامل التالية شجعت نابليون على توجيه ضربة عسكرية لإنجلترا خارج أراضيها؟",
      a: "تدمير الأسطول الإنجليزي في البحر المتوسط",
      b: "تفوق القوات البرية الفرنسية وموقع فرنسا الجغرافي",
      c: "ضعف التحالفات الدولية ضد فرنسا",
      d: "قوة الأسطول الحربي الفرنسي وتفوقه البحري",
      correct: 1,
      timer: 15,
      oneTime: true
    }
  },
  rechargeRequests: {},
  vouchers: {
    "PHARAOH-50-GOLD": { code: "PHARAOH-50-GOLD", amount: 50, used: false },
    "PHARAOH-100-ROYAL": { code: "PHARAOH-100-ROYAL", amount: 100, used: false }
  },
  chats: {},
  quizResults: {},
  forumPosts: {},
  whatsappSettings: {
    enabled: false,
    instanceId: "",
    token: "",
    provider: "ultramsg",
    template: "السلام عليكم ورحمة الله وبركاته، نحيط علم سيادتكم بأن الطالب/ {student_name} قد انتهى للتو من أداء اختبار ({lecture_title}) وحصل على درجة {score}% في منصة الأستاذ محمد علي للتاريخ والجغرافيا."
  },
  aiSettings: {
    apiKey: "",
    model: "gemini-2.0-flash"
  }
};

let localCache = {
  students: {},
  chapters: {},
  lectures: {},
  questions: {},
  rechargeRequests: {},
  vouchers: {},
  chats: {},
  quizResults: {},
  forumPosts: {},
  whatsappSettings: {},
  aiSettings: {}
};

let changeListeners = [];

// =========================================
// INIT: Load from localStorage (primary DB)
// =========================================
try {
  const saved = localStorage.getItem("pharaoh_db");
  if (saved) {
    const parsed = JSON.parse(saved);
    localCache = { ...SEED_DATA, ...parsed };
    // Always ensure admin exists
    if (!localCache.students) localCache.students = {};
    localCache.students["01550908118"] = localCache.students["01550908118"] || SEED_DATA.students["01550908118"];
  } else {
    localCache = JSON.parse(JSON.stringify(SEED_DATA));
    persist();
  }
} catch (e) {
  console.error("Failed to parse localStorage cache, using seed data", e);
  localCache = JSON.parse(JSON.stringify(SEED_DATA));
  persist();
}

// =========================================
// FIREBASE: Try to sync FROM Firebase (read-only attempt)
// If Firebase has data, merge it into localCache  
// =========================================
const publicNodes = ["chapters", "lectures", "chats", "quizResults", "questions", "forumPosts", "whatsappSettings", "rechargeRequests", "vouchers", "aiSettings"];
publicNodes.forEach(node => {
  try {
    onValue(ref(rtdb, node), (snapshot) => {
      const val = snapshot.val();
      if (val && typeof val === "object") {
        localCache[node] = { ...localCache[node], ...val };
        persist();
        notifyListeners();
      }
    }, (err) => {
      // Firebase not accessible - that's fine, we use localStorage
    });
  } catch (e) {}
});

// Try to read students from Firebase too
try {
  onValue(ref(rtdb, "students"), (snapshot) => {
    const val = snapshot.val();
    if (val && typeof val === "object") {
      // Merge: firebase data takes precedence for existing students
      localCache.students = { ...localCache.students, ...val };
      // Always keep admin in localCache
      localCache.students["01550908118"] = localCache.students["01550908118"] || SEED_DATA.students["01550908118"];
      persist();
      notifyListeners();
    }
    firebaseWritable = true;
  }, (err) => {
    // Firebase locked - use localStorage only
    firebaseWritable = false;
  });
} catch (e) {}

// Try to seed Firebase if empty
try {
  get(child(ref(rtdb), "chapters")).then((snapshot) => {
    if (!snapshot.exists()) {
      set(ref(rtdb, "/"), localCache).catch(() => {});
    }
  }).catch(() => {});
} catch (e) {}

function notifyListeners() {
  changeListeners.forEach(cb => {
    try {
      cb();
    } catch (e) {
      console.error("Error in DB change listener:", e);
    }
  });
}

export const db = {
  // Read entire state
  getData() {
    return localCache;
  },

  // Save entire state
  saveData(data) {
    localCache = data;
    persist();
    fbSet("/", data);
    return Promise.resolve(true);
  },

  onChange(callback) {
    changeListeners.push(callback);
    return () => {
      changeListeners = changeListeners.filter(cb => cb !== callback);
    };
  },

  notifyListeners,

  // Initialize/clean dynamic scopes (kept for compatibility)
  initializeSession(user) {},
  clearSession() {},

  // =====================
  // STUDENT ACTIONS
  // =====================
  getStudent(phone) {
    return (localCache.students && localCache.students[phone]) || null;
  },

  registerStudent(name, phone, pass, level, parentPhone, governorate, track) {
    if (!localCache.students) localCache.students = {};
    if (localCache.students[phone]) {
      return Promise.resolve({ success: false, message: "رقم الموبايل مسجل بالفعل!" });
    }
    const newStudent = {
      name,
      phone,
      pass,
      level,
      parentPhone: parentPhone || "",
      governorate: governorate || "البحيرة",
      track: track || "عام",
      points: 1,
      status: "مبتدئ",
      balance: 0,
      role: "student",
      locked: false,
      courses: {}
    };

    // Save to localStorage FIRST (always succeeds)
    localCache.students[phone] = newStudent;
    persist();
    notifyListeners();

    // Try Firebase in background (ignore errors)
    fbSet(`students/${phone}`, newStudent);

    return Promise.resolve({ success: true, user: newStudent });
  },

  loginStudent(phone, pass) {
    const student = (localCache.students && localCache.students[phone]) || null;
    if (!student) {
      return { success: false, message: "رقم الموبايل غير موجود!" };
    }
    if (student.pass !== pass) {
      return { success: false, message: "كلمة المرور غير صحيحة!" };
    }
    if (student.locked) {
      return { success: false, message: "هذا الحساب محظور! تواصل مع الإدارة." };
    }
    return { success: true, user: student };
  },

  // Reset password by phone + parent phone verification (for login page)
  resetPasswordByParentPhone(phone, parentPhone, newPass) {
    if (!localCache.students) return { success: false, message: "لا يوجد بيانات طلاب!" };
    const student = localCache.students[phone];
    if (!student) {
      return { success: false, message: "رقم الموبايل غير موجود!" };
    }
    if (student.role === "admin") {
      return { success: false, message: "لا يمكن تغيير كلمة مرور المدير من هنا!" };
    }
    // Verify by parent phone
    const cleanInput = parentPhone.replace(/\D/g, "").replace(/^0/, "");
    const cleanStored = (student.parentPhone || "").replace(/\D/g, "").replace(/^0/, "");
    if (!cleanStored || cleanInput !== cleanStored) {
      return { success: false, message: "رقم ولي الأمر غير صحيح!" };
    }
    if (!newPass || newPass.length < 4) {
      return { success: false, message: "كلمة المرور الجديدة يجب أن تكون 4 أرقام على الأقل!" };
    }

    // Update in localStorage
    localCache.students[phone].pass = newPass;
    persist();
    notifyListeners();

    // Try Firebase in background
    fbSet(`students/${phone}/pass`, newPass);

    return { success: true };
  },

  changeStudentPassword(phone, newPass) {
    if (!localCache.students || !localCache.students[phone]) {
      return Promise.resolve({ success: false, message: "الطالب غير موجود!" });
    }

    // Update localStorage FIRST (always succeeds)
    localCache.students[phone].pass = newPass;
    persist();

    // Update golden_user if it's the same student
    try {
      const saved = localStorage.getItem("golden_user");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.phone === phone) {
          parsed.pass = newPass;
          localStorage.setItem("golden_user", JSON.stringify(parsed));
        }
      }
    } catch (e) {}

    // Try Firebase in background
    fbSet(`students/${phone}/pass`, newPass);

    return Promise.resolve({ success: true });
  },

  updateStudentBalance(phone, amount) {
    if (!localCache.students || !localCache.students[phone]) return Promise.resolve(false);
    const newBal = (localCache.students[phone].balance || 0) + amount;
    localCache.students[phone].balance = newBal;
    persist();
    notifyListeners();
    fbSet(`students/${phone}/balance`, newBal);
    return Promise.resolve(true);
  },

  buyCourse(phone, chId) {
    const student = localCache.students ? localCache.students[phone] : null;
    const course = localCache.chapters ? localCache.chapters[chId] : null;

    if (!student || !course) return Promise.resolve({ success: false, message: "خطأ في البيانات" });
    if (student.courses && student.courses[chId]) return Promise.resolve({ success: false, message: "أنت مشترك بالفعل في هذا الكورس" });
    if (student.balance < course.price) return Promise.resolve({ success: false, message: "رصيدك غير كافٍ للاشتراك. اشحن محفظتك!" });

    const newBalance = student.balance - course.price;

    // Update localStorage FIRST
    localCache.students[phone].balance = newBalance;
    if (!localCache.students[phone].courses) localCache.students[phone].courses = {};
    localCache.students[phone].courses[chId] = true;
    persist();
    notifyListeners();

    // Update golden_user
    try {
      const saved = localStorage.getItem("golden_user");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.phone === phone) {
          parsed.balance = newBalance;
          if (!parsed.courses) parsed.courses = {};
          parsed.courses[chId] = true;
          localStorage.setItem("golden_user", JSON.stringify(parsed));
        }
      }
    } catch (e) {}

    // Try Firebase
    fbUpdate({
      [`students/${phone}/balance`]: newBalance,
      [`students/${phone}/courses/${chId}`]: true
    });

    return Promise.resolve({ success: true, balance: newBalance });
  },

  redeemVoucher(phone, code) {
    const student = localCache.students ? localCache.students[phone] : null;
    const voucher = localCache.vouchers ? localCache.vouchers[code] : null;

    if (!student) return Promise.resolve({ success: false, message: "الطالب غير موجود" });
    if (!voucher) return Promise.resolve({ success: false, message: "كود الشحن هذا غير صحيح!" });
    if (voucher.used) return Promise.resolve({ success: false, message: "تم استخدام كود الشحن هذا مسبقاً!" });

    const newBalance = student.balance + voucher.amount;
    const updatedVoucher = { ...voucher, used: true, usedBy: phone, usedAt: Date.now() };

    // Update localStorage FIRST
    localCache.students[phone].balance = newBalance;
    localCache.vouchers[code] = updatedVoucher;
    persist();
    notifyListeners();

    // Update golden_user
    try {
      const saved = localStorage.getItem("golden_user");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.phone === phone) {
          parsed.balance = newBalance;
          localStorage.setItem("golden_user", JSON.stringify(parsed));
        }
      }
    } catch (e) {}

    // Try Firebase
    fbUpdate({
      [`students/${phone}/balance`]: newBalance,
      [`vouchers/${code}`]: updatedVoucher
    });

    return Promise.resolve({ success: true, amount: voucher.amount, balance: newBalance });
  },

  requestRecharge(phone, name, amount) {
    const reqId = "req-" + Date.now();
    const newReq = {
      id: reqId,
      phone,
      name,
      amount: Number(amount),
      status: "pending",
      time: Date.now()
    };

    // Save to localStorage FIRST
    if (!localCache.rechargeRequests) localCache.rechargeRequests = {};
    localCache.rechargeRequests[reqId] = newReq;
    persist();
    notifyListeners();

    // Try Firebase
    fbSet(`rechargeRequests/${reqId}`, newReq);

    return Promise.resolve({ success: true });
  },

  // =====================
  // FORUM Q&A
  // =====================
  getChats() {
    const chats = localCache.chats;
    if (!chats) return [];
    if (Array.isArray(chats)) return chats;
    return Object.values(chats).sort((a, b) => a.time - b.time);
  },

  sendChatMessage(name, phone, role, text) {
    const chatId = "chat-" + Date.now();
    const newChat = {
      id: chatId,
      name,
      phone,
      role,
      text,
      time: Date.now()
    };
    if (!localCache.chats) localCache.chats = {};
    localCache.chats[chatId] = newChat;
    persist();
    notifyListeners();
    fbSet(`chats/${chatId}`, newChat);
    return newChat;
  },

  deleteChatMessage(id) {
    if (localCache.chats && localCache.chats[id]) {
      delete localCache.chats[id];
      persist();
      notifyListeners();
    }
    fbRemove(`chats/${id}`);
    return true;
  },

  // =====================
  // QUIZ RESULTS
  // =====================
  getQuizResults(phone = null) {
    let results = [];
    if (localCache.quizResults) {
      results = Array.isArray(localCache.quizResults)
        ? localCache.quizResults
        : Object.values(localCache.quizResults);
    }
    if (phone) {
      return results.filter(r => r.phone === phone);
    }
    return results.sort((a, b) => b.time - a.time);
  },

  saveQuizResult(phone, student, lecId, lecTitle, score) {
    const resId = "res-" + Date.now();
    const newResult = {
      id: resId,
      phone,
      student,
      lecId,
      lecTitle,
      score,
      time: Date.now()
    };
    if (!localCache.quizResults) localCache.quizResults = {};
    localCache.quizResults[resId] = newResult;
    persist();
    notifyListeners();
    fbSet(`quizResults/${resId}`, newResult);
    return newResult;
  },

  // =====================
  // CHAPTERS (Courses)
  // =====================
  saveChapter(ch) {
    if (!localCache.chapters) localCache.chapters = {};
    localCache.chapters[ch.id] = ch;
    persist();
    notifyListeners();
    fbSet(`chapters/${ch.id}`, ch);
    return true;
  },

  deleteChapter(id) {
    if (localCache.chapters) delete localCache.chapters[id];
    const fbUpdates = { [`chapters/${id}`]: null };
    if (localCache.lectures) {
      Object.keys(localCache.lectures).forEach(lecId => {
        if (localCache.lectures[lecId].chId === id) {
          fbUpdates[`lectures/${lecId}`] = null;
          delete localCache.lectures[lecId];
          if (localCache.questions) {
            Object.keys(localCache.questions).forEach(qId => {
              if (localCache.questions[qId].lecId === lecId) {
                fbUpdates[`questions/${qId}`] = null;
                delete localCache.questions[qId];
              }
            });
          }
        }
      });
    }
    persist();
    notifyListeners();
    fbUpdate(fbUpdates);
    return true;
  },

  // =====================
  // LECTURES / EXAMS
  // =====================
  saveLecture(lec) {
    if (!localCache.lectures) localCache.lectures = {};
    localCache.lectures[lec.id] = lec;
    persist();
    notifyListeners();
    fbSet(`lectures/${lec.id}`, lec);
    return true;
  },

  deleteLecture(id) {
    const fbUpdates = { [`lectures/${id}`]: null };
    if (localCache.lectures) delete localCache.lectures[id];
    if (localCache.questions) {
      Object.keys(localCache.questions).forEach(qId => {
        if (localCache.questions[qId].lecId === id) {
          fbUpdates[`questions/${qId}`] = null;
          delete localCache.questions[qId];
        }
      });
    }
    persist();
    notifyListeners();
    fbUpdate(fbUpdates);
    return true;
  },

  // =====================
  // QUESTIONS
  // =====================
  saveQuestion(q) {
    if (!localCache.questions) localCache.questions = {};
    localCache.questions[q.id] = q;
    persist();
    notifyListeners();
    fbSet(`questions/${q.id}`, q);
    return true;
  },

  deleteQuestion(id) {
    if (localCache.questions) delete localCache.questions[id];
    persist();
    notifyListeners();
    fbRemove(`questions/${id}`);
    return true;
  },

  // =====================
  // ADMIN STUDENT OPS
  // =====================
  toggleStudentLock(phone, isLocked) {
    if (localCache.students && localCache.students[phone]) {
      localCache.students[phone].locked = isLocked;
      persist();
      notifyListeners();
    }
    fbSet(`students/${phone}/locked`, isLocked);
    return true;
  },

  addStudentBalanceAdmin(phone, amount) {
    if (!localCache.students || !localCache.students[phone]) return Promise.resolve(false);
    const current = Number(localCache.students[phone].balance || 0);
    const newBal = current + Number(amount);
    localCache.students[phone].balance = newBal;
    persist();
    notifyListeners();
    fbSet(`students/${phone}/balance`, newBal);
    return Promise.resolve(true);
  },

  approveRechargeRequest(reqId) {
    const req = localCache.rechargeRequests ? localCache.rechargeRequests[reqId] : null;
    if (!req || req.status !== "pending") {
      return Promise.resolve({ success: false, message: "الطلب غير موجود أو تمت معالجته بالفعل" });
    }

    localCache.rechargeRequests[reqId].status = "approved";
    if (localCache.students && localCache.students[req.phone]) {
      const currentBal = Number(localCache.students[req.phone].balance || 0);
      localCache.students[req.phone].balance = currentBal + req.amount;
    }
    persist();
    notifyListeners();

    const fbUpdates = {
      [`rechargeRequests/${reqId}/status`]: "approved"
    };
    if (localCache.students && localCache.students[req.phone]) {
      fbUpdates[`students/${req.phone}/balance`] = localCache.students[req.phone].balance;
    }
    fbUpdate(fbUpdates);

    return Promise.resolve({ success: true });
  },

  rejectRechargeRequest(reqId) {
    const req = localCache.rechargeRequests ? localCache.rechargeRequests[reqId] : null;
    if (!req || req.status !== "pending") {
      return Promise.resolve({ success: false, message: "الطلب غير موجود أو تمت معالجته بالفعل" });
    }
    localCache.rechargeRequests[reqId].status = "rejected";
    persist();
    notifyListeners();
    fbSet(`rechargeRequests/${reqId}/status`, "rejected");
    return Promise.resolve({ success: true });
  },

  generateVouchers(amount, count) {
    const newVouchers = [];
    if (!localCache.vouchers) localCache.vouchers = {};
    for (let i = 0; i < count; i++) {
      const code = `PHARAOH-${amount}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      const v = { code, amount: Number(amount), used: false };
      localCache.vouchers[code] = v;
      newVouchers.push(code);
      fbSet(`vouchers/${code}`, v);
    }
    persist();
    notifyListeners();
    return newVouchers;
  },

  // =====================
  // WHATSAPP
  // =====================
  getWhatsAppSettings() {
    if (!localCache.whatsappSettings) {
      return {
        enabled: false,
        instanceId: "",
        token: "",
        provider: "ultramsg",
        template: "السلام عليكم ورحمة الله وبركاته، نحيط علم سيادتكم بأن الطالب/ {student_name} قد انتهى للتو من أداء اختبار ({lecture_title}) وحصل على درجة {score}% في منصة الأستاذ محمد علي للتاريخ والجغرافيا."
      };
    }
    return localCache.whatsappSettings;
  },

  saveWhatsAppSettings(settings) {
    localCache.whatsappSettings = settings;
    persist();
    fbSet("whatsappSettings", settings);
    return true;
  },

  sendWhatsAppScore(studentName, score, examTitle, parentPhone) {
    const settings = this.getWhatsAppSettings();
    const cleanedParentPhone = cleanEgyptianPhone(parentPhone);

    if (!settings.enabled || !settings.instanceId || !settings.token || !cleanedParentPhone) {
      console.log("WhatsApp sending is disabled or parent phone is missing.");
      return Promise.resolve({ success: false, message: "WhatsApp not configured or disabled" });
    }

    let messageText = settings.template
      .replace('{student_name}', studentName)
      .replace('{lecture_title}', examTitle)
      .replace('{score}', score);

    let url = '';
    let payload = {};

    if (settings.provider === 'ultramsg') {
      url = `https://api.ultramsg.com/${settings.instanceId}/messages/chat`;
      payload = {
        token: settings.token,
        to: cleanedParentPhone,
        body: messageText
      };
    } else {
      url = settings.instanceId;
      payload = {
        token: settings.token,
        to: cleanedParentPhone,
        message: messageText
      };
    }

    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(resData => {
      console.log("WhatsApp message status:", resData);
      return { success: true, details: resData };
    })
    .catch(err => {
      console.error("WhatsApp failed to send:", err);
      return { success: false, error: err };
    });
  },

  // =====================
  // AI SETTINGS
  // =====================
  getAISettings() {
    if (!localCache.aiSettings) {
      return {
        apiKey: "",
        model: "gemini-2.0-flash"
      };
    }
    return localCache.aiSettings;
  },

  saveAISettings(settings) {
    localCache.aiSettings = settings;
    persist();
    fbSet("aiSettings", settings);
    return true;
  },

  // =====================
  // FORUM POSTS
  // =====================
  getForumPosts() {
    return Object.values(localCache.forumPosts || {}).sort((a, b) => b.timestamp - a.timestamp);
  },

  addForumPost(phone, name, role, content) {
    if (!localCache.forumPosts) localCache.forumPosts = {};
    const postId = "post-" + Date.now();
    const newPost = {
      id: postId,
      phone,
      name,
      role,
      content,
      timestamp: Date.now(),
      likes: {}, // phone -> true
      comments: {}
    };
    localCache.forumPosts[postId] = newPost;
    persist();
    fbSet("forumPosts/" + postId, newPost);
    return { success: true, post: newPost };
  },

  addPostComment(postId, phone, name, role, content) {
    if (!localCache.forumPosts || !localCache.forumPosts[postId]) {
      return { success: false, message: "المنشور غير موجود" };
    }
    const post = localCache.forumPosts[postId];
    if (!post.comments) post.comments = {};
    
    const commentId = "comment-" + Date.now();
    const newComment = {
      id: commentId,
      phone,
      name,
      role,
      content,
      timestamp: Date.now()
    };
    
    post.comments[commentId] = newComment;
    persist();
    fbSet("forumPosts/" + postId + "/comments/" + commentId, newComment);
    return { success: true, comment: newComment };
  },

  togglePostLike(postId, phone) {
    if (!localCache.forumPosts || !localCache.forumPosts[postId]) {
      return { success: false, message: "المنشور غير موجود" };
    }
    const post = localCache.forumPosts[postId];
    if (!post.likes) post.likes = {};
    
    let isLiked = false;
    if (post.likes[phone]) {
      delete post.likes[phone]; // un-like
    } else {
      post.likes[phone] = true; // like
      isLiked = true;
    }
    
    persist();
    fbSet("forumPosts/" + postId + "/likes", post.likes);
    return { success: true, isLiked, likesCount: Object.keys(post.likes).length };
  },

  deleteForumPost(postId) {
    if (!localCache.forumPosts || !localCache.forumPosts[postId]) return false;
    delete localCache.forumPosts[postId];
    persist();
    fbRemove("forumPosts/" + postId);
    return true;
  },

};
