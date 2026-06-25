'use client';

import { motion } from 'framer-motion';
import { ShieldCheck, Mail, Globe, Lock } from 'lucide-react';
import Link from 'next/link';

export default function PrivacyPage() {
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
              <ShieldCheck className="w-10 h-10 text-primary" />
            </div>
            <h1 className="text-heading-1 text-magic-gradient font-black">Privacy Policy</h1>
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Last Updated: May 28, 2026</p>
          </div>

          {/* Standard Content Section */}
          <div className="space-y-8 text-body text-foreground/80 leading-relaxed font-semibold">
            <section className="space-y-3">
              <h2 className="text-heading-3 text-foreground/90 flex items-center gap-2">
                <Globe className="w-5 h-5 text-primary" /> 1. Information Collected
              </h2>
              <p className="text-body-sm text-muted-foreground">
                PQC Checker operates as a security diagnostic utility. When you scan a domain, we perform standard cryptographic queries to inspect active TLS ports, negotiated cipher suites, and public key certificate parameters.
              </p>
              <p className="text-body-sm text-muted-foreground">
                We do not collect personal identify information during domain checks. Scan outputs, domains searched, and diagnostic responses are saved in your local browser cache (localStorage) for historical retrieval, or processed on the server to compile aggregate readiness metrics.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-heading-3 text-foreground/90 flex items-center gap-2">
                <Lock className="w-5 h-5 text-primary" /> 2. Cryptographic Scopes
              </h2>
              <p className="text-body-sm text-muted-foreground">
                Domain scanning relies entirely on public-facing internet information. We query active public records, IP configurations, certificate details, and key exchange support standard parameters. We do not attempt penetration testing or unauthorized server handshake intrusions.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-heading-3 text-foreground/90 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-primary" /> 3. Data Protection
              </h2>
              <p className="text-body-sm text-muted-foreground">
                We enforce high-fidelity standards to secure the diagnostic platform. All analytics data, system queries, and AI deep evaluations are conducted over hybrid quantum-secure pathways. No diagnostic outputs or host parameters are ever packaged or sold to third-party advertisers.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-heading-3 text-foreground/90 flex items-center gap-2">
                <Mail className="w-5 h-5 text-primary" /> 4. Contacts & Inquiry
              </h2>
              <p className="text-body-sm text-muted-foreground">
                If you have questions regarding this privacy policy or would like to request host log omissions, please contact our post-quantum operations team immediately.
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
