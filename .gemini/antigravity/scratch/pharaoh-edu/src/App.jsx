import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import WhyJoin from './components/WhyJoin';
import Features from './components/Features';
import EducationalSystems from './components/EducationalSystems';
import SubscriptionPlans from './components/SubscriptionPlans';
import SpecialCharacters from './components/SpecialCharacters';
import Leaderboard from './components/Leaderboard';
import SocialProof from './components/SocialProof';
import InteractiveMap from './components/InteractiveMap';
import Timeline from './components/Timeline';
import Footer from './components/Footer';
import AuthScreen from './components/AuthScreen';
import StudentDashboard from './components/StudentDashboard';
import AdminPanel from './components/AdminPanel';
import { db } from './database/db.js';
import { ArrowUp } from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isPortalActive, setIsPortalActive] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Override window.alert globally to show professional custom toast notifications
  useEffect(() => {
    window.alert = (message) => {
      if (!message) return;
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, message }]);

      // Automatically remove after 10 seconds (10000ms)
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 10000);
    };
  }, []);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Check login on mount and subscribe to DB updates
  // Check login on mount and subscribe to DB updates
  useEffect(() => {
    const saved = localStorage.getItem('golden_user');
    if (saved) {
      const parsedUser = JSON.parse(saved);
      setCurrentUser(parsedUser);
      setIsPortalActive(true);
    }

    // Scroll listener for back to top button
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 500);
    };

    window.addEventListener('scroll', handleScroll);

    // Live subscription
    const unsubscribe = db.onChange(() => {
      const savedUser = localStorage.getItem('golden_user');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        if (parsed.role !== 'admin') {
          const freshUser = db.getStudent(parsed.phone);
          if (freshUser) {
            localStorage.setItem('golden_user', JSON.stringify(freshUser));
            setCurrentUser(freshUser);
          }
        }
      }
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      unsubscribe();
    };
  }, []);

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    setIsAuthOpen(false);
    setIsPortalActive(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('golden_user');
    setCurrentUser(null);
    setIsPortalActive(false);
    setIsAuthOpen(false);
  };

  const handleRefreshUser = () => {
    if (currentUser && currentUser.role !== 'admin') {
      const freshUser = db.getStudent(currentUser.phone);
      if (freshUser) {
        localStorage.setItem('golden_user', JSON.stringify(freshUser));
        setCurrentUser(freshUser);
      }
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderToasts = () => (
    <>
      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(120%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes progressBar {
          from { width: 100%; }
          to { width: 0%; }
        }
        .animate-slide-in-right {
          animation: slideInRight 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
      <div className="fixed top-6 right-6 z-[99999] flex flex-col gap-3 max-w-[360px] w-full pointer-events-none font-tajawal" dir="rtl">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-gray-150 dark:border-slate-800 p-4 rounded-2xl shadow-2xl flex gap-3 items-start pointer-events-auto animate-slide-in-right relative overflow-hidden transition-all duration-300 hover:scale-[1.02]"
          >
            <div className="absolute top-0 bottom-0 right-0 w-1.5 bg-gradient-to-b from-egypt-gold to-egypt-darkGreen"></div>
            <div className="flex-1 pr-1.5 space-y-1">
              <div className="flex items-center gap-1.5">
                <span className="text-sm">🔔</span>
                <span className="font-cairo font-bold text-[10px] text-gray-550 dark:text-gray-400">إشعار المنصة</span>
              </div>
              <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 leading-relaxed">
                {toast.message}
              </p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-gray-400 hover:text-slate-700 dark:text-gray-500 dark:hover:text-slate-200 transition shrink-0 p-0.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800"
            >
              <span className="text-xs font-bold">✕</span>
            </button>
            <div 
              className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-egypt-gold to-egypt-darkGreen"
              style={{
                animation: 'progressBar 10s linear forwards',
                transformOrigin: 'right'
              }}
            ></div>
          </div>
        ))}
      </div>
    </>
  );

  return (
    <>
      {renderToasts()}

      {isPortalActive && currentUser && currentUser.role === 'admin' ? (
        <AdminPanel 
          onExit={() => setIsPortalActive(false)} 
        />
      ) : isPortalActive && currentUser && currentUser.role === 'student' ? (
        <StudentDashboard
          user={currentUser}
          onLogout={handleLogout}
          onRefreshUser={handleRefreshUser}
        />
      ) : (
        <div className="relative font-tajawal bg-egypt-bg min-h-screen text-gray-800 antialiased">
          {/* Navigation Sticky Bar */}
          <Navbar 
            user={currentUser}
            onOpenPortal={() => {
              if (currentUser) {
                setIsPortalActive(true);
              } else {
                setIsAuthOpen(true);
              }
            }}
            onLogout={handleLogout}
          />

          {/* Main Page Sections */}
          <Hero onOpenPortal={() => setIsAuthOpen(true)} />
          <WhyJoin />
          <Features />
          <EducationalSystems />
          <SubscriptionPlans onOpenPortal={() => setIsAuthOpen(true)} />
          <SpecialCharacters />
          <Leaderboard quizResults={db.getQuizResults()} />
          <InteractiveMap />
          <Timeline />
          <SocialProof />
          <Footer />

          {/* Login / Register Modal Screen */}
          {isAuthOpen && (
            <AuthScreen 
              onLoginSuccess={handleLoginSuccess}
              onClose={() => setIsAuthOpen(false)}
            />
          )}

          {/* Floating back-to-top button */}
          {showScrollTop && (
            <button
              onClick={scrollToTop}
              className="fixed bottom-6 right-6 z-50 bg-egypt-gold hover:bg-egypt-royalGold text-egypt-darkGreen w-12 h-12 rounded-full flex items-center justify-center shadow-lg border-2 border-white hover:scale-105 transform transition"
            >
              <ArrowUp className="w-5 h-5 stroke-[2.5]" />
            </button>
          )}
        </div>
      )}
    </>
  );
}
