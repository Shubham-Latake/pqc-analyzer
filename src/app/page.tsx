'use client';

import { useState, useEffect, useRef } from 'react';
import { QuantumHero } from '@/components/quantum-hero';
import { ResultCard } from '@/components/result-card';
import { LoadingState } from '@/components/loading-state';
import { ScanResult } from '@/types/scan';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [history, setHistory] = useState<ScanResult[]>([]);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Smooth scroll down to the loading/results section when scan begins or completes
  useEffect(() => {
    if (isLoading || result) {
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  }, [isLoading, result]);

  // Load history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('pqc_scan_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load history');
      }
    }
  }, []);

  const handleScan = async (domain: string) => {
    setIsLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain }),
      });

      const data: ScanResult = await response.json();

      if (data.success) {
        setResult(data);
        // Only add to history if it's a new domain or different result
        setHistory(prev => {
          const filtered = prev.filter(h => h.domain !== data.domain);
          const newHistory = [data, ...filtered].slice(0, 5);
          localStorage.setItem('pqc_scan_history', JSON.stringify(newHistory));
          return newHistory;
        });
        toast.success(`Scan completed for ${domain}`);
      } else {
        toast.error(data.error || 'Scan failed');
        // Still show the result if it has some partial data
        if (data.rawOutput) {
           setResult(data);
        }
      }
    } catch (error) {
      toast.error('Failed to connect to scanner API');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Toaster position="top-right" theme="dark" closeButton richColors />
      <QuantumHero onScan={handleScan} isLoading={isLoading} />
      
      <div ref={resultsRef} className="flex flex-col gap-24 py-16 scroll-mt-16">
        <section className="container-global">

          <AnimatePresence mode="wait">
          {isLoading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: 0.3 }}
              className="mt-16"
            >
              <LoadingState />
            </motion.div>
          )}

          {result && !isLoading && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="mt-16"
            >
              <ResultCard result={result} />
            </motion.div>
          )}
        </AnimatePresence>

        {!result && !isLoading && history.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-20"
          >
            <div className="flex items-center justify-center gap-6 mb-8">
              <div className="h-[1px] w-16 bg-gradient-to-r from-transparent to-border" />
              <h3 className="font-mono text-[11px] font-bold text-muted-foreground uppercase tracking-[0.25em]">Recent Analysis</h3>
              <div className="h-[1px] w-16 bg-gradient-to-l from-transparent to-border" />
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              {history.map((h, i) => (
                <button
                  key={i}
                  onClick={() => setResult(h)}
                  className="group relative px-6 py-3.5 glass rounded-xl hover:bg-primary/5 transition-all text-xs font-semibold font-mono border-border/40 hover:border-primary/40 shadow-sm hover:shadow-md hover:scale-[1.02] cursor-pointer"
                >
                  <span className="relative z-10 text-foreground/80 group-hover:text-primary transition-colors">{h.domain}</span>
                  {h.pqcSupported && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-green-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.8)] animate-pulse" />
                  )}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </section>

      {/* Why PQC Needed Section */}
      <section id="why-pqc" className="relative py-28 overflow-hidden bg-gradient-to-b from-[#F0F7FF] via-[#E1F0FF] to-[#F0F7FF] dark:from-[#030712] dark:via-[#0a1628] dark:to-[#030712] border-y border-border/40">
        <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:30px_30px]" />
        <div className="container-global relative z-10">
          <div className="text-center mb-20 space-y-4">
            <h2 className="text-heading-2">
              Why is <span className="text-magic-gradient font-extrabold">PQC</span> Needed?
            </h2>
            <p className="text-body text-muted-foreground max-w-2xl mx-auto font-medium">
              The advent of large-scale quantum computers poses a fundamental threat to the encryption systems 
              that protect the modern internet.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="simple-card p-8 group hover:scale-[1.02] transition-transform duration-300">
              <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-6 shadow-inner group-hover:bg-primary/20 group-hover:shadow-[0_0_15px_rgba(1,118,211,0.2)] transition-all">
                <span className="text-primary text-lg font-bold font-mono">01</span>
              </div>
              <h3 className="text-heading-3 mb-3 text-foreground/90">Quantum Supremacy</h3>
              <p className="text-body-sm text-muted-foreground leading-relaxed font-medium">
                Shor's algorithm allows quantum computers to efficiently factor large integers, breaking 
                RSA and Elliptic Curve cryptography that secures 99% of today's web traffic.
              </p>
            </div>

            <div className="simple-card p-8 group hover:scale-[1.02] transition-transform duration-300">
              <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-6 shadow-inner group-hover:bg-primary/20 group-hover:shadow-[0_0_15px_rgba(1,118,211,0.2)] transition-all">
                <span className="text-primary text-lg font-bold font-mono">02</span>
              </div>
              <h3 className="text-heading-3 mb-3 text-foreground/90">Harvest Now, Decrypt Later</h3>
              <p className="text-body-sm text-muted-foreground leading-relaxed font-medium">
                Adversaries are currently capturing encrypted data packets and storing them, waiting for 
                future quantum computers to decrypt them and expose sensitive long-term secrets.
              </p>
            </div>

            <div className="simple-card p-8 group hover:scale-[1.02] transition-transform duration-300">
              <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-6 shadow-inner group-hover:bg-primary/20 group-hover:shadow-[0_0_15px_rgba(1,118,211,0.2)] transition-all">
                <span className="text-primary text-lg font-bold font-mono">03</span>
              </div>
              <h3 className="text-heading-3 mb-3 text-foreground/90">NIST Standardization</h3>
              <p className="text-body-sm text-muted-foreground leading-relaxed font-medium">
                Global standards bodies like NIST have already finalized PQC algorithms. Organizations 
                must transition to hybrid-PQC models now to ensure long-term data durability.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
    </>
  );
}
