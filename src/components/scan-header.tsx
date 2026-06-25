'use client';

import { motion } from 'framer-motion';
import { ShieldCheck, Zap } from 'lucide-react';

export function ScanHeader() {
  return (
    <div className="text-center mb-16 flex flex-col items-center">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="inline-flex items-center justify-center p-4 rounded-2xl bg-primary/10 border border-primary/20 mb-8 animate-float shadow-[0_0_20px_rgba(1,118,211,0.15)] dark:shadow-[0_0_30px_rgba(1,118,211,0.25)]"
      >
        <ShieldCheck className="w-12 h-12 text-primary" />
      </motion.div>
      
      <motion.h1
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="text-heading-1 mb-4 flex flex-col sm:flex-row justify-center items-center gap-1.5"
      >
        <span className="text-foreground/90 font-extrabold">Analyze</span>
        <span className="text-magic-gradient font-black">PQC Readiness</span>
      </motion.h1>
      
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.5 }}
        className="text-body-large text-muted-foreground/90 max-w-xl mx-auto flex items-center justify-center gap-2 font-medium"
      >
        <Zap className="w-4 h-4 text-yellow-500 shrink-0" />
        Analyze TLS configurations for hybrid Post-Quantum Cryptography support.
      </motion.p>
    </div>
  );
}
