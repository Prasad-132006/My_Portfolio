import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Sun, Moon, Menu, X, ChevronRight } from 'lucide-react';
import { personalInfo, navLinks } from '../data/portfolio';

import './Navbar.css';

export default function Navbar({ theme, toggleTheme }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [pendingSection, setPendingSection] = useState(null);
  const reduce = useReducedMotion();

  // Keep the clicked tab selected while smooth scrolling crosses other sections.
  useEffect(() => {
    if (!pendingSection) return;
    let timer;
    const settle = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setPendingSection(null), 150);
    };
    settle();
    window.addEventListener('scroll', settle, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', settle);
    };
  }, [pendingSection]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);

      const sections = ['home', 'projects', 'about', 'skills', 'experience', 'problem-solving', 'contact'];

      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i]);
        if (el && el.getBoundingClientRect().top <= 140) {
          setActiveSection(sections[i]);
          break;
        }
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const desktop = window.matchMedia('(min-width: 1024px)');
    const closeMenu = () => setMobileMenuOpen(false);
    desktop.addEventListener('change', closeMenu);
    document.body.style.overflow = 'hidden';
    return () => {
      desktop.removeEventListener('change', closeMenu);
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const handleNavClick = (href) => {
    // Release the menu's scroll lock before starting a programmatic scroll.
    document.body.style.overflow = '';
    setMobileMenuOpen(false);
    const targetId = href.replace('#', '');
    const element = document.getElementById(targetId);
    if (element) {
      setPendingSection(mobileMenuOpen || reduce ? null : targetId);
      element.scrollIntoView({ behavior: mobileMenuOpen || reduce ? 'instant' : 'smooth' });
    }
  };

  return (
    <motion.header
      layoutRoot
      className="glass-nav fixed inset-x-3 z-40 mx-auto max-w-page overflow-hidden lg:inset-x-8"
      data-scrolled={scrolled}
      data-open={mobileMenuOpen}
    >
      <div className="flex h-14 items-center justify-between pl-5 pr-1.5 lg:h-[3.75rem] lg:pl-7 lg:pr-2">
        <a
          href="#home"
          className="label text-ink py-4 font-semibold"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('#home');
          }}
        >
          {personalInfo.name}
        </a>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {navLinks.map((link) => {
            const sectionId = link.href.replace('#', '');
            const isActive = (pendingSection ?? activeSection) === sectionId;
            return (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.href);
                }}
                aria-current={isActive ? 'location' : undefined}
                className="glass-link label relative isolate rounded-full px-4 py-3"
              >
                {isActive && (
                  <motion.span
                    aria-hidden="true"
                    layoutId={reduce ? undefined : 'desktop-nav-highlight'}
                    className="glass-highlight pointer-events-none absolute inset-0 -z-10 rounded-full"
                    transition={{ type: 'spring', stiffness: 410, damping: 35 }}
                  />
                )}
                {link.name}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-1">
          <button
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="glass-control flex h-11 w-11 items-center justify-center rounded-full"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                initial={reduce ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }}
                transition={{ duration: 0.18 }}
                className="flex"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </motion.span>
            </AnimatePresence>
          </button>

          <button
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="glass-control flex h-11 w-11 items-center justify-center rounded-full lg:hidden"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            id="mobile-nav"
            aria-label="Mobile"
            initial={reduce ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={reduce ? { duration: 0 } : { type: 'spring', duration: 0.3, bounce: 0 }}
            className="glass-menu overflow-y-auto overscroll-contain lg:hidden"
          >
            <div className="flex flex-col gap-1 p-2">
              {navLinks.map((link) => {
                const sectionId = link.href.replace('#', '');
                const isActive = activeSection === sectionId;
                return (
                  <button
                    key={link.name}
                    type="button"
                    onClick={() => handleNavClick(link.href)}
                    aria-current={isActive ? 'location' : undefined}
                    className="glass-link flex items-center justify-between rounded-2xl px-4 py-3 text-left text-xl tracking-tight"
                  >
                    {link.name}
                    <ChevronRight aria-hidden="true" size={18} className="opacity-60" />
                  </button>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
