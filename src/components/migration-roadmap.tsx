'use client';

import { ScanResult } from '@/types/scan';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Compass, Calendar, Check } from 'lucide-react';

interface MigrationRoadmapProps {
  result: ScanResult;
}

export function MigrationRoadmap({ result }: MigrationRoadmapProps) {
  const isPqc = result.pqcSupported;

  const phases = [
    {
      step: '01',
      title: 'Cryptographic Inventory & Analysis',
      duration: '1 - 2 Months',
      status: isPqc ? 'Completed' : 'In Progress',
      desc: 'Catalog all asymmetric keys, signature schemes, key-exchange mechanisms, and third-party API dependencies. Identify where legacy public keys (RSA, ECC) are vulnerable.',
      actions: [
        'Perform fully automated network scans (like this PQC analysis) to map active protocols.',
        'Document all hardware security modules (HSMs), TLS termination points, and API endpoints.',
        'Locate and log internal certificate authorities (CAs) and signing keys.'
      ]
    },
    {
      step: '02',
      title: 'Hybrid Integration & Testing',
      duration: '2 - 4 Months',
      status: isPqc ? 'Completed / Live' : 'Pending',
      desc: 'Implement dual-algorithm or hybrid key-exchange tunnels (combining classical algorithms like X25519 with post-quantum algorithms like ML-KEM/Kyber). Test for latency and packet fragmentation.',
      actions: [
        'Deploy testing nodes supporting ML-KEM hybrid suites (e.g. X25519_MLKEM768).',
        'Verify standard browsers, internal clients, and API requests succeed over hybrid tunnels.',
        'Analyze potential issues with Larger Key Sizes (ML-KEM public keys are larger than X25519) causing packet fragmentation.'
      ]
    },
    {
      step: '03',
      title: 'Infrastructure & Library Upgrades',
      duration: '4 - 8 Months',
      status: 'Planned',
      desc: 'Upgrade network infrastructure, edge firewalls, web application firewalls (WAFs), load balancers, and internal libraries to support standard post-quantum definitions.',
      actions: [
        'Upgrade load balancers and proxy servers to support standardized FIPS 203 TLS integrations.',
        'Patch client libraries (OpenSSL 3.5+, BoringSSL, rustls) across all services.',
        'Verify HSM and PKI vendor roadmaps support ML-KEM/Kyber and ML-DSA/Dilithium.'
      ]
    },
    {
      step: '04',
      title: 'Full PQC Enforcements',
      duration: '8 - 12 Months',
      status: 'Planned',
      desc: 'Enforce exclusive post-quantum or hybrid connections across all environments. Disable classical-only connections where secure, and require quantum-safe digital signatures.',
      actions: [
        'Decommission and block classical-only cipher suites for all external API endpoints.',
        'Transition certificates to dual-signature configurations once certificate authorities support them.',
        'Establish permanent continuous compliance scanning to prevent regression to legacy schemes.'
      ]
    }
  ];

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Roadmap Introduction */}
      <div className="simple-card p-6 bg-primary/[0.02] border-primary/20 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4 text-center md:text-left flex-col md:flex-row">
          <div className="p-4 rounded-2xl bg-primary/10 text-primary shrink-0">
            <Compass className="w-8 h-8" />
          </div>
          <div>
            <h2 className="font-heading text-heading-3 leading-tight text-foreground/95">
              Post-Quantum Migration Roadmap
            </h2>
            <p className="text-body-sm text-muted-foreground mt-1.5 font-semibold">
              A comprehensive action plan to migrate your application and network architecture to quantum-resistant standards.
            </p>
          </div>
        </div>
        <div className="shrink-0">
          {isPqc ? (
            <Badge className="bg-green-500 hover:bg-green-600 text-black font-bold px-4 py-2 rounded-full font-mono text-[9px] tracking-wider shadow-md border-none">
              PQC Phase 2 Active
            </Badge>
          ) : (
            <Badge className="bg-primary hover:bg-primary/95 text-white font-bold px-4 py-2 rounded-full font-mono text-[9px] tracking-wider shadow-md border-none">
              Phase 1 Pending
            </Badge>
          )}
        </div>
      </div>

      {/* Timeline Layout */}
      <div className="relative border-l-2 border-border/30 ml-6 pl-8 space-y-10">
        {phases.map((phase) => {
          const isCompleted = phase.status.includes('Completed') || phase.status.includes('Live');
          const isInProgress = phase.status === 'In Progress';
          
          return (
            <div key={phase.step} className="relative">
              {/* Timeline Dot */}
              <span className={`absolute -left-[45px] top-1.5 flex h-8 w-8 items-center justify-center rounded-full border-2 bg-background font-mono text-xs font-bold transition-all z-10 ${
                isCompleted
                  ? 'border-green-500 text-green-500 shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                  : isInProgress
                  ? 'border-primary text-primary shadow-[0_0_12px_rgba(1,118,211,0.25)]'
                  : 'border-border/60 text-muted-foreground/60'
              }`}>
                {phase.step}
              </span>

              {/* Content Card */}
              <Card className={`glass-card hover:scale-[1.005] duration-300 transition-all ${
                isCompleted
                  ? 'border-green-500/20 bg-green-500/[0.005]'
                  : isInProgress
                  ? 'border-primary/20 bg-primary/[0.005]'
                  : ''
              }`}>
                <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <CardTitle className="font-heading text-lg font-bold text-foreground/90">{phase.title}</CardTitle>
                    <Badge className={`text-[8px] uppercase tracking-wider font-mono font-bold px-2 py-0.5 rounded-full border-none ${
                      isCompleted
                        ? 'bg-green-500/10 text-green-500'
                        : isInProgress
                        ? 'bg-primary/10 text-primary animate-pulse'
                        : 'bg-muted text-muted-foreground/60'
                    }`}>
                      {phase.status}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground/80 font-mono font-bold shrink-0">
                    <Calendar className="w-3.5 h-3.5 text-primary/70" />
                    <span>{phase.duration}</span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <p className="text-body-sm text-foreground/80 leading-relaxed font-semibold">{phase.desc}</p>
                  
                  <div className="space-y-3.5 pt-3 border-t border-border/10">
                    <h4 className="font-heading text-[10px] font-bold uppercase tracking-widest text-primary">Key Action Items</h4>
                    <ul className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                      {phase.actions.map((act, idx) => (
                        <li key={idx} className="p-4 rounded-2xl border border-border/40 bg-card/15 hover:bg-card/30 hover:border-primary/10 transition-all flex gap-3 text-xs text-muted-foreground leading-relaxed font-semibold">
                          <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          <span>{act}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>
          );
        })}
      </div>
    </div>
  );
}
