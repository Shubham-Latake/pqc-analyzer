'use client';

import { motion } from 'framer-motion';
import { Scale, BookOpen, AlertTriangle, HelpCircle, Mail } from 'lucide-react';
import Link from 'next/link';

export default function TermsPage() {
  return (
    <div className="py-20 relative overflow-hidden">
      {/* Decorative background grid */}
      <div className="absolute inset-0 bg-grid-white/[0.01] bg-[size:30px_30px] pointer-events-none" />
      
      <div className="container-global relative z-10">
        {/* Back Link */}
        <Link 
          href="/" 
          className="inline-flex items-center gap-2 text-xs font-mono font-bold text-primary hover:text-primary/80 transition-colors mb-8 uppercase tracking-wider"
        >
          ← Return to Scan Dashboard
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="glass-card p-8 sm:p-12 md:p-16 max-w-4xl mx-auto space-y-12"
        >
          {/* Header Title */}
          <div className="text-center pb-8 border-b border-border/20 space-y-4">
            <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-primary/10 border border-primary/20 mb-2">
              <Scale className="w-10 h-10 text-primary" />
            </div>
            <h1 className="text-heading-1 text-magic-gradient font-black">Terms of Service</h1>
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Last Updated: May 28, 2026</p>
          </div>

          {/* Standard Content Section */}
          <div className="space-y-8 text-body text-foreground/80 leading-relaxed font-semibold">
            <section className="space-y-3">
              <h2 className="text-heading-3 text-foreground/90 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" /> 1. Acceptable Utilization
              </h2>
              <p className="text-body-sm text-muted-foreground">
                PQC Checker diagnostic assets are designed solely for educational, diagnostic, and systems hardening assessments. You must not utilize domain scanning tools in an automated, aggressive manner (e.g. DoS script loops) that degrades target service endpoints.
              </p>
              <p className="text-body-sm text-muted-foreground">
                You represent and warrant that you possess appropriate authorization to scan or inspect any domains submitted to the analyzer tool, or that the hosts searched represent public infrastructure open to standard diagnostic queries.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-heading-3 text-foreground/90 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-primary" /> 2. Warranty Limitations
              </h2>
              <p className="text-body-sm text-muted-foreground">
                PQC Checker is provided on an "as-is" and "as-available" basis without any express or implied warranties. Cryptographic security readiness scores represent theoretical evaluations based on current NIST standards. Passing readiness evaluations does not guarantee absolute future safety against unforeseen cryptographic exploits.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-heading-3 text-foreground/90 flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-primary" /> 3. Liability Limits
              </h2>
              <p className="text-body-sm text-muted-foreground">
                Nanostuffs operations shall not be held liable for any direct, indirect, or incidental damages arising out of host security diagnostics, false-positive vulnerabilities, certificate evaluation disruptions, or systems performance changes linked to diagnostic scanning inputs.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-heading-3 text-foreground/90 flex items-center gap-2">
                <Mail className="w-5 h-5 text-primary" /> 4. Clarification Request
              </h2>
              <p className="text-body-sm text-muted-foreground">
                For complete licensing terms, compliance scopes, or clarifications regarding system agreements, please contact the administrators.
              </p>
              <div className="p-4 rounded-xl border border-primary/20 bg-primary/5 flex items-center gap-3 w-fit">
                <Mail className="w-4 h-4 text-primary" />
                <span className="font-mono text-xs font-bold text-primary">info@nanostuffs.com</span>
              </div>
            </section>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
