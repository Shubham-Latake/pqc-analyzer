'use client';

import { ScanResult, ScoreItem } from '@/types/scan';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, AlertTriangle, Shield, Activity, Info, ArrowRight } from 'lucide-react';

interface DetailedSummaryProps {
  result: ScanResult;
}

export function DetailedSummary({ result }: DetailedSummaryProps) {
  const scoreItems: ScoreItem[] = result.scoreItems || [];

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'IP Address', value: result.ipAddress || 'Not Detected', icon: Activity },
          { label: 'Primary PQC', value: result.primaryPqcAlgorithm || 'None', icon: Shield },
          { label: 'Classical Kex', value: result.supportedGroups?.[0] || 'N/A', icon: Info },
          { label: '256-bit Symm', value: result.cipher?.includes('256') || result.cipher?.includes('CHACHA20') ? 'Yes' : 'No', icon: CheckCircle2 },
        ].map((stat, i) => (
          <div key={i} className="simple-card p-5 hover:scale-[1.02] transition-transform duration-300 relative overflow-hidden flex flex-col justify-between h-24">
            <div className="absolute top-0 right-0 p-3 opacity-5">
              <stat.icon className="w-16 h-16 text-primary" />
            </div>
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground font-bold">{stat.label}</p>
            <p className="font-mono text-sm font-bold text-foreground truncate">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Main Breakdown Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
        
        {/* Left Column: Score Breakdown */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="font-heading text-heading-3 uppercase tracking-wider text-sm text-primary flex items-center gap-2 h-6">
            Readiness Score Analysis
          </h3>
          
          <div className="space-y-6 relative before:absolute before:top-4 before:bottom-4 before:left-[19px] before:w-[2px] before:bg-border/40">
            {scoreItems.map((item, i) => {
              const isFullScore = item.score === item.maxScore;
              return (
                <div key={i} className="flex gap-6 relative group pl-2">
                  {/* Stepper active marker */}
                  <span className={`w-6 h-6 rounded-full border-2 bg-background flex items-center justify-center shrink-0 z-10 transition-all ${
                    isFullScore 
                      ? 'border-green-500 text-green-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]' 
                      : 'border-primary text-primary shadow-[0_0_8px_rgba(1,118,211,0.25)]'
                  }`}>
                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  </span>
                  
                  <div className="flex-1 simple-card p-5 hover:border-primary/30 transition-all duration-300">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                      <h4 className="font-heading text-base font-bold text-foreground/90">{item.label}</h4>
                      <div className="flex items-center gap-1.5 bg-primary/5 px-3 py-1 rounded-full border border-primary/10">
                        <span className={`text-xs font-mono font-bold ${isFullScore ? 'text-green-500' : 'text-primary'}`}>
                          +{item.score}
                        </span>
                        <span className="text-[10px] text-muted-foreground/80 font-mono">/ {item.maxScore}</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 mt-3">
                      <Badge className="text-[8px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-primary/10 text-primary border-none font-bold">
                        {item.category}
                      </Badge>
                      <p className="text-xs text-muted-foreground leading-relaxed font-semibold">{item.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Sidebar */}
        <div className="space-y-10">
          {/* Protocol Support */}
          <div className="space-y-6">
            <h3 className="font-heading text-heading-3 uppercase tracking-wider text-sm text-foreground/80 flex items-center gap-2 h-6">
              Protocol Support
            </h3>
            <div className="space-y-3">
              {[
                { v: 'TLS 1.3', s: result.tlsVersion === 'TLSv1.3', c: result.tlsVersion === 'TLSv1.3' ? result.cipher : null },
                { v: 'TLS 1.2', s: true, c: result.tlsVersion !== 'TLSv1.3' ? result.cipher : 'ECDHE-RSA-AES128-GCM-SHA256' },
                { v: 'TLS 1.1', s: false },
                { v: 'TLS 1.0', s: false },
              ].map((tls, i) => (
                <div key={i} className="p-3.5 rounded-xl border border-border/60 bg-card/25 flex flex-col gap-1.5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-foreground/85">{tls.v}</span>
                    {tls.s ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500 shadow-[0_0_8px_rgba(16,185,129,0.2)]" />
                    ) : (
                      <XCircle className="w-4 h-4 text-muted-foreground/30" />
                    )}
                  </div>
                  {tls.c && <p className="text-[10px] font-mono text-muted-foreground truncate font-semibold bg-primary/[0.03] p-1.5 rounded border border-primary/5">{tls.c}</p>}
                </div>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          <div className="space-y-6">
            <h3 className="font-heading text-heading-4 uppercase tracking-wider text-xs text-foreground/75 font-bold">Key Mitigation Tips</h3>
            <div className="space-y-3">
              {(result.recommendations || [
                "Upgrade RSA-2048 to RSA-3072 or transition to ECDSA for higher classical security.",
                "Implement dual-signature certificates (Hybrid PQC) once widely available.",
                "Ensure all clients support ML-KEM (Kyber) for post-quantum key exchange."
              ]).map((rec, i) => (
                <div key={i} className="flex gap-3 p-4 rounded-xl border border-border/50 bg-primary/[0.02] text-xs text-muted-foreground leading-relaxed font-semibold">
                  <ArrowRight className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <p>{rec}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
