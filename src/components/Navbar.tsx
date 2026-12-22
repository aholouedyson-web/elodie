'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Calendar } from 'lucide-react';

interface NavbarProps {
  pseudo?: string;
  whatsappNumber?: string;
}

export default function Navbar({ 
  pseudo = 'Élodie', 
}: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const links = [
    { href: '/', label: 'Accueil' },
    { href: '/a-propos', label: 'À Propos' },
    { href: '/galerie', label: 'Galerie' },
    { href: '/reserver', label: 'Réservation & Tarifs' },
    { href: '/temoignages', label: 'Témoignages' },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-xl border-b border-rose-100 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[72px]">
          
          {/* Logo / Brand Name */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-lg border border-rose-200 bg-rose-50 flex items-center justify-center text-rose-600 font-serif font-bold text-lg transition-colors group-hover:border-rose-400">
              {pseudo.charAt(0)}
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-xl sm:text-2xl text-zinc-900 tracking-wider font-medium group-hover:text-rose-600 transition-colors">
                {pseudo}
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {links.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-rose-600 after:absolute after:left-3 after:right-3 after:-bottom-1 after:h-0.5 after:bg-rose-500'
                      : 'text-zinc-600 hover:text-rose-600'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Desktop Action CTAs */}
          <div className="hidden md:flex items-center space-x-3">
            <Link
              href="/reserver"
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-medium text-sm transition-colors shadow-sm"
            >
              <Calendar className="w-4 h-4" />
              <span>Réserver</span>
            </Link>
          </div>

          {/* Mobile hamburger menu button */}
          <div className="flex md:hidden items-center space-x-2">
            <Link
              href="/reserver"
              className="px-3.5 py-1.5 rounded-full bg-rose-600 text-white text-xs font-semibold"
            >
              Réserver
            </Link>
            
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg text-zinc-600 hover:text-rose-600 hover:bg-rose-50 focus:outline-none"
              aria-label="Menu de navigation"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="md:hidden bg-white border-b border-rose-100 px-4 pt-3 pb-6 space-y-2 shadow-lg animate-in slide-in-from-top duration-200">
          {links.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={`block px-4 py-3 rounded-xl text-base font-medium transition-colors ${
                  isActive
                    ? 'text-rose-700 bg-rose-50 border border-rose-200'
                    : 'text-zinc-700 hover:text-rose-600 hover:bg-rose-50/60'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      )}
    </nav>
  );
}
