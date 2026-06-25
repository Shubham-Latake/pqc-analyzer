'use client';

import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';

export function Header() {
  const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (window.location.pathname === '/') {
      const el = document.getElementById('why-pqc');
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full glass shadow-[0_2px_15px_rgba(1,118,211,0.04)] dark:shadow-[0_4px_30px_rgba(0,0,0,0.3)]">
      <div className="container-global h-16 flex items-center justify-between gap-2 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 sm:gap-3 group transition-transform duration-200 hover:scale-[1.02] min-w-0">
          <div className="p-1.5 sm:p-2 rounded-xl bg-primary/10 border border-primary/20 group-hover:bg-primary/20 transition-all duration-300 shadow-[0_0_15px_rgba(1,118,211,0.1)] group-hover:shadow-[0_0_20px_rgba(1,118,211,0.25)] shrink-0">
            <ShieldCheck className="w-4.5 h-4.5 sm:w-5.5 sm:h-5.5 text-primary group-hover:scale-105 transition-transform" />
          </div>
          <span className="font-heading text-sm sm:text-base md:text-lg tracking-tight shrink-0">
            <span className="text-magic-gradient font-extrabold">PQC</span>
            <span className="text-foreground/90 font-bold ml-0.5">Checker</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-muted-foreground">
          <Link 
            href="/#why-pqc" 
            onClick={handleScroll}
            className="hover:text-primary transition-colors py-1 relative after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:bg-primary hover:after:w-full after:transition-all after:duration-300"
          >
            Why PQC?
          </Link>
          <Link href="/privacy" className="hover:text-primary transition-colors py-1 relative after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:bg-primary hover:after:w-full after:transition-all after:duration-300">Privacy</Link>
          <Link href="/terms" className="hover:text-primary transition-colors py-1 relative after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:bg-primary hover:after:w-full after:transition-all after:duration-300">Terms</Link>
        </nav>

        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          <a 
            href="https://www.nanostuffs.com/contact"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 sm:px-5 sm:py-2.5 rounded-full bg-gradient-to-r from-[#0176D3] to-[#00A1E0] text-white text-[10px] sm:text-xs font-bold hover:shadow-[0_0_20px_rgba(1,118,211,0.45)] transition-all hover:scale-[1.03] active:scale-[0.98] cursor-pointer shadow-md border-none flex items-center whitespace-nowrap"
          >
            Contact Us
          </a>
          <a 
            href="https://www.nanostuffs.com" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center hover:opacity-80 transition-opacity border-l border-border/40 pl-2 sm:pl-4 h-6 sm:h-8"
          >
            <img 
              src="/nano-logo-dark.png" 
              alt="Nanostuffs Logo" 
              className="h-4 sm:h-6 w-auto object-contain dark:invert" 
            />
          </a>
        </div>
      </div>
    </header>
  );
}
