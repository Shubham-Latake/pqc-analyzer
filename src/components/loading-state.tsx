'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, Loader2 } from 'lucide-react';

export function LoadingState() {
  const messages = [
    "Initializing secure connection to host...",
    "Negotiating TLS 1.3 handshake parameters...",
    "Querying supported cryptographic groups...",
    "Checking for hybrid PQC (ML-KEM/Kyber) key exchanges...",
    "Analyzing cipher suites & symmetric key strengths...",
    "Extracting X.509 certificate hierarchy...",
    "Calculating Post-Quantum security readiness score..."
  ];

  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % messages.length);
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 gap-8 glass rounded-3xl max-w-xl mx-auto shadow-lg border-border/60 relative overflow-hidden">
      {/* Dynamic tech-grid background */}
      <div className="absolute inset-0 bg-grid-white/[0.01] bg-[size:20px_20px] pointer-events-none" />
      
      <div className="relative flex items-center justify-center h-32 w-32">
        {/* Outer Glowing Cyber Ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 rounded-full border-2 border-dashed border-primary/40 shadow-[0_0_20px_rgba(1,118,211,0.15)]"
        />
        
        {/* Inner Counter-Rotating Ring */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          className="absolute inset-2 rounded-full border border-dotted border-accent/40"
        />
        
        {/* Deepest Scanning Arc */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-4 rounded-full border-t-2 border-l-2 border-primary"
        />

        {/* Center Scanner Pulse */}
        <div className="absolute inset-6 rounded-full bg-primary/5 flex items-center justify-center shadow-inner">
          <ShieldAlert className="w-8 h-8 text-primary animate-pulse" />
        </div>
      </div>
      
      <div className="flex flex-col items-center gap-2.5 text-center relative z-10 w-full px-6">
        <h3 className="font-heading text-heading-3 text-magic-gradient font-extrabold uppercase tracking-wider text-base">
          Scanning Host Infrastructure
        </h3>
        
        <div className="h-10 flex items-center justify-center w-full overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.p
              key={messageIndex}
              initial={{ y: 15, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -15, opacity: 0 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="text-xs text-muted-foreground font-mono font-semibold"
            >
              {messages[messageIndex]}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
      
      {/* Futuristic Progress Slider */}
      <div className="w-full max-w-xs bg-muted h-[3px] rounded-full overflow-hidden relative">
        <motion.div
          initial={{ x: "-100%" }}
          animate={{ x: "100%" }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="w-1/2 h-full bg-gradient-to-r from-primary to-accent shadow-[0_0_12px_#0176D3]"
        />
      </div>
    </div>
  );
}
