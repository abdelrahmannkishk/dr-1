import React, { useState } from 'react';
import { Menu, X, User, Shield, LogIn } from 'lucide-react';
import teacherPhoto from '../assets/images/teacher-photo.png';

export default function Navbar({ user, onOpenPortal, onLogout }) {
  const [isOpen, setIsOpen] = useState(false);

  const navLinks = [
    { name: 'الرئيسية', href: '#hero' },
    { name: 'ليه تشترك؟', href: '#why-join' },
    { name: 'مميزاتنا', href: '#features' },
    { name: 'الأنظمة التعليمية', href: '#systems' },
    { name: 'خطط الاشتراك', href: '#plans' },
    { name: 'خريطة تفاعلية', href: '#interactive-map' },
    { name: 'خط التاريخ', href: '#timeline' },
  ];

  return (
    <nav
      className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm"
      dir="rtl"
    >
      <div className="max-w-7xl mx-auto px-5 lg:px-8">
        <div className="flex items-center justify-between h-[72px]">

          {/* Logo */}
          <div className="flex items-center gap-3">
            <img
              src={teacherPhoto}
              alt="م/ محمد علي"
              className="w-11 h-11 rounded-full object-cover object-top border-2 border-[#536a40]"
            />
            <div>
              <span className="block font-cairo text-lg font-black text-[#1e2617] leading-none">
                THE KING
              </span>
              <span className="block font-tajawal text-xs text-[#536a40] font-semibold leading-none mt-0.5">
                م/ محمد علي | التاريخ والجغرافيا
              </span>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center gap-7">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="font-cairo text-sm text-[#1e2617] hover:text-[#536a40] transition-colors font-bold"
              >
                {link.name}
              </a>
            ))}
          </div>

          {/* CTA / User Controls */}
          <div className="hidden lg:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3 bg-[#f5f7f2] px-4 py-2 rounded-full border border-[#536a40]/20">
                <span className="text-xs font-bold text-[#384929] flex items-center gap-1">
                  {user.role === 'admin' ? (
                    <Shield className="w-4 h-4 text-[#536a40]" />
                  ) : (
                    <User className="w-4 h-4 text-[#536a40]" />
                  )}
                  {user.name}
                </span>
                <button
                  onClick={onOpenPortal}
                  className="bg-[#536a40] text-white font-cairo text-xs font-bold px-4 py-1.5 rounded-full hover:bg-[#384929] transition-colors"
                >
                  لوحة التحكم
                </button>
                <button
                  onClick={onLogout}
                  className="text-red-500 hover:text-red-700 font-cairo text-xs font-semibold"
                >
                  خروج
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  onClick={onOpenPortal}
                  className="text-[#536a40] bg-[#536a40]/10 border border-[#536a40]/20 hover:bg-[#536a40]/20 font-cairo font-bold text-sm px-5 py-2.5 rounded-xl transition"
                >
                  تسجيل الدخول
                </button>
                <button
                  onClick={onOpenPortal}
                  className="bg-[#536a40] hover:bg-[#384929] text-white font-cairo font-black text-sm px-6 py-2.5 rounded-xl shadow-lg shadow-[#536a40]/20 transition-all hover:-translate-y-0.5 flex items-center gap-2"
                >
                  <LogIn className="w-4 h-4" />
                  إنشاء حساب مجاني
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex lg:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg text-[#536a40] hover:bg-[#536a40]/10 transition"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="lg:hidden bg-white border-t border-gray-100 shadow-lg">
          <div className="px-4 py-3 space-y-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="block px-4 py-3 rounded-xl text-sm font-cairo text-[#1e2617] hover:text-[#536a40] hover:bg-[#f5f7f2] transition font-bold text-right"
              >
                {link.name}
              </a>
            ))}
            <div className="pt-3 pb-1 border-t border-gray-100 space-y-2">
              {user ? (
                <>
                  <div className="text-sm font-bold text-[#384929] px-4 flex items-center gap-2">
                    {user.role === 'admin' && <Shield className="w-4 h-4" />}
                    أهلاً، {user.name}
                  </div>
                  <button
                    onClick={() => { setIsOpen(false); onOpenPortal(); }}
                    className="w-full text-center bg-[#536a40] text-white font-cairo font-bold py-3 rounded-xl"
                  >
                    لوحة التحكم
                  </button>
                  <button
                    onClick={() => { setIsOpen(false); onLogout(); }}
                    className="w-full text-center bg-red-50 text-red-500 font-cairo font-bold py-3 rounded-xl border border-red-100"
                  >
                    خروج من الحساب
                  </button>
                </>
              ) : (
                <button
                  onClick={() => { setIsOpen(false); onOpenPortal(); }}
                  className="w-full text-center bg-[#536a40] text-white font-cairo font-black py-3 rounded-xl shadow-lg"
                >
                  تسجيل الدخول / إنشاء حساب 🚀
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
