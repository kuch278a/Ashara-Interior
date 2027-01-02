import React, { useState, useEffect, useRef } from 'react';
import { Menu, X, Moon, Sun } from 'lucide-react';
import asset_1 from '../assets/Ashara logo/Ashara Logo.png';
import asset_2 from '../assets/client_logos/ashara_logo_teal.png';
import { handleImageError } from '../utils/imageFallback';

export default function Navbar({ activePage, setActivePage, theme, toggleTheme }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  // Progress width is driven via ref to avoid re-rendering the sticky
  // header on every scroll event; only the isScrolled boolean is state.
  const progressRef = useRef(null);

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'projects', label: 'Projects' },
    { id: 'services', label: 'Services' },
    { id: 'about us', label: 'About Us' },
    { id: 'contact', label: 'Contact' },
  ];

  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      const currentScroll = window.scrollY;
      if (totalScroll > 0 && progressRef.current) {
        progressRef.current.style.width = `${(currentScroll / totalScroll) * 100}%`;
      }
      setIsScrolled(currentScroll > 20);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile drawer on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    if (mobileMenuOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleNavClick = (id) => {
    setActivePage(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className={`sticky top-0 z-50 w-full transition-all duration-300 pointer-events-auto ${
      isScrolled
        ? 'bg-white/95 dark:bg-ashara-dark/95 backdrop-blur-md shadow-md border-transparent'
        : 'bg-white dark:bg-ashara-dark border-b border-gray-200 dark:border-white/10'
    }`}>
      {/* Real-time Scroll Progress Indicator Bar */}
      <div
        ref={progressRef}
        className="absolute top-0 left-0 h-[2px] bg-gradient-to-r from-ashara-teal via-ashara-gold to-ashara-terracotta z-50 transition-all duration-150 ease-out"
        style={{ width: '0%' }}
      />

      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-4 sm:py-5 flex items-center justify-between">
        
        {/* Brand Logo & Title */}
        <button
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2.5 sm:gap-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-ashara-gold group"
          aria-label="Ashara Interior Design and Building"
        >
          <div className="flex items-center select-none group">
            <div className="overflow-hidden h-[44px] w-[44px] relative flex-shrink-0 rounded-full">
              <img
                src={asset_1}
                alt="Ashara Interior Design and Building"
                decoding="async"
                className="absolute top-[0%] left-1/2 -translate-x-1/2 w-[56px] max-w-none h-auto transition-transform duration-300 group-hover:scale-105 dark:brightness-0 dark:invert no-outline outline-none"
                onError={(e) => handleImageError(e, asset_2)}
              />
            </div>
          </div>
          <div className="flex flex-col text-left">
            <span className="font-sans uppercase tracking-[0.2em] text-ashara-teal dark:text-white font-bold text-[15px] sm:text-[18px]">
              Ashara
            </span>
            <span className="text-[7px] sm:text-[9px] uppercase tracking-[0.2em] sm:tracking-[0.3em] text-ashara-teal dark:text-white mt-0.5 whitespace-nowrap">
              Interior Design & Building
            </span>
          </div>
        </button>

        {/* Right Side Nav Links */}
        <div className="flex items-center gap-6 lg:gap-10">
          <nav className="hidden lg:flex items-center" aria-label="Main navigation">
            <ul role="list" className="flex items-center gap-6 lg:gap-8">
              {navLinks.map((link) => {
                const isActive = activePage === link.id || (activePage === 'project-detail' && link.id === 'projects');
                return (
                  <li key={link.id}>
                    <button
                      onClick={() => handleNavClick(link.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`text-[12px] uppercase tracking-[0.2em] font-bold transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-ashara-gold rounded-sm ${
                        isActive
                          ? 'text-ashara-teal dark:text-white border-b border-ashara-teal dark:border-white pb-1'
                          : 'text-ashara-teal/60 dark:text-white/60 hover:text-ashara-teal dark:hover:text-white pb-1'
                      }`}
                    >
                      {link.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Light / Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-ashara-teal dark:text-white hover:text-ashara-teal dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-ashara-gold"
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-ashara-teal dark:text-white" />
              ) : (
                <Moon className="w-4 h-4 text-ashara-teal dark:text-white" />
              )}
            </button>

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-ashara-teal dark:text-white hover:bg-gray-100 dark:hover:bg-white/10 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-ashara-gold"
              aria-label="Toggle Navigation Menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <>
          {/* Backdrop overlay */}
          <div
            className="fixed inset-0 top-[73px] bg-black/40 backdrop-blur-sm z-40 lg:hidden animate-fade-in"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <nav
            id="mobile-menu"
            aria-label="Mobile navigation"
            className="pointer-events-auto lg:hidden w-full absolute top-full left-0 z-50 bg-white/95 dark:bg-ashara-dark/95 backdrop-blur-md border-b border-gray-200 dark:border-white/10 shadow-xl animate-fade-in"
          >
            <ul role="list" className="px-6 py-4 space-y-1.5">
              {navLinks.map((link) => {
                const isActive = activePage === link.id || (activePage === 'project-detail' && link.id === 'projects');
                return (
                  <li key={link.id}>
                    <button
                      onClick={() => handleNavClick(link.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`relative block w-full text-left px-4 py-3 rounded-sm text-[12px] uppercase tracking-[0.2em] font-bold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-ashara-gold ${
                        isActive
                          ? 'bg-ashara-teal/10 dark:bg-white/10 text-ashara-teal dark:text-white pl-6'
                          : 'text-ashara-teal/60 dark:text-white/60 hover:bg-ashara-teal/5 dark:hover:bg-white/5 hover:text-ashara-teal dark:hover:text-white'
                      }`}
                    >
                      {isActive && (
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 w-1 h-4 bg-ashara-gold rounded-full" />
                      )}
                      {link.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </>
      )}
    </header>
  );
}
