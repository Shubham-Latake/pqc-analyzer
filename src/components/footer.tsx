'use client';

import Link from 'next/link';

export function Footer() {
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
    <footer className="w-full border-t border-border/40 bg-card/10 backdrop-blur-[6px] py-16 mt-24">
      <div className="container-global">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          <div className="col-span-1 md:col-span-1 space-y-4">
            <h3 className="font-heading text-heading-3">
              <span className="text-magic-gradient font-extrabold">PQC</span>
              <span className="text-foreground/90 font-bold ml-1">Checker</span>
            </h3>
            <p className="text-body-sm text-muted-foreground leading-relaxed max-w-xs">
              Securing the future of the internet against quantum threats through advanced TLS scanning and readiness assessment.
            </p>
          </div>
          
          <div>
            <h4 className="font-heading text-heading-4 text-foreground/80 mb-4 uppercase tracking-wider text-[11px] font-bold">Resources</h4>
            <ul className="space-y-3 text-body-sm text-muted-foreground">
              <li>
                <Link 
                  href="/#why-pqc" 
                  onClick={handleScroll}
                  className="hover:text-primary transition-colors flex items-center gap-1 group"
                >
                  <span className="h-[1px] w-0 bg-primary group-hover:w-2 transition-all" />
                  Why PQC Needed?
                </Link>
              </li>
              <li>
                <a href="https://csrc.nist.gov/projects/post-quantum-cryptography" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors flex items-center gap-1 group">
                  <span className="h-[1px] w-0 bg-primary group-hover:w-2 transition-all" />
                  NIST Standards
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-primary transition-colors flex items-center gap-1 group">
                  <span className="h-[1px] w-0 bg-primary group-hover:w-2 transition-all" />
                  Quantum Security Guide
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-heading-4 text-foreground/80 mb-4 uppercase tracking-wider text-[11px] font-bold">Contact & Legal</h4>
            <ul className="space-y-3 text-body-sm text-muted-foreground">
              <li><Link href="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-primary transition-colors">Terms of Service</Link></li>
              <li><a href="mailto:info@nanostuffs.com" className="hover:text-primary transition-colors">info@nanostuffs.com</a></li>
            </ul>
          </div>
        </div>
        
        <div className="pt-8 border-t border-border/20 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-muted-foreground/60 font-semibold font-mono">
          <div className="flex flex-wrap items-center gap-2">
            <p>© {new Date().getFullYear()} PQC Checker by</p>
            <a href="https://www.nanostuffs.com" target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition-opacity flex items-center">
              <img src="/nano-logo-dark.png" alt="Nanostuffs Logo" className="h-5 w-auto object-contain dark:invert" />
            </a>
            <p>All rights reserved.</p>
          </div>
          <p className="text-[10px] tracking-widest uppercase">Secured by Hybrid Cryptography</p>
        </div>
      </div>
    </footer>
  );
}
