'use client';

import { ScanResult } from '@/types/scan';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, Info, Shield, Zap, Lock } from 'lucide-react';

interface PQCAnalysisProps {
  result: ScanResult;
}

function getAlgorithms(supportedGroups: string[]) {
  const lower = supportedGroups.map(g => g.toLowerCase());
  const isSupported = (id: string) => lower.includes(id.toLowerCase());

  return [
    { id: 'X25519MLKEM768',         name: 'ML-KEM-768 + X25519',     type: 'IETF Standard',  pq: 'ML-KEM-768',   classical: 'X25519', description: 'IETF Standard Hybrid (X25519 + ML-KEM-768)',   supported: isSupported('X25519MLKEM768') || isSupported('x25519_mlkem768') },
    { id: 'X25519MLKEM1024',        name: 'ML-KEM-1024 + X25519',    type: 'IETF Standard',  pq: 'ML-KEM-1024',  classical: 'X25519', description: 'IETF Standard Hybrid (X25519 + ML-KEM-1024)',  supported: isSupported('X25519MLKEM1024') || isSupported('x25519_mlkem1024') },
    { id: 'X25519Kyber768Draft00',   name: 'Kyber768-Draft + X25519', type: 'Legacy Draft',   pq: 'Kyber768-Draft', classical: 'X25519', description: 'Legacy Draft Hybrid (X25519 + Kyber768)',      supported: isSupported('X25519Kyber768Draft00') },
    { id: 'X25519Kyber1024Draft00',  name: 'Kyber1024-Draft + X25519',type: 'Legacy Draft',   pq: 'Kyber1024-Draft', classical: 'X25519', description: 'Legacy Draft Hybrid (X25519 + Kyber1024)',     supported: isSupported('X25519Kyber1024Draft00') },
    { id: 'SecP256r1MLKEM768',       name: 'ML-KEM-768 + P-256',     type: 'IETF Standard',  pq: 'ML-KEM-768',   classical: 'P-256',  description: 'IETF Standard Hybrid (P-256 + ML-KEM-768)',    supported: isSupported('SecP256r1MLKEM768') },
    { id: 'SecP384r1MLKEM1024',      name: 'ML-KEM-1024 + P-384',    type: 'IETF Standard',  pq: 'ML-KEM-1024',  classical: 'P-384',  description: 'IETF Standard Hybrid (P-384 + ML-KEM-1024)',   supported: isSupported('SecP384r1MLKEM1024') },
    { id: 'SecP256r1MLKEM1024',      name: 'ML-KEM-1024 + P-256',    type: 'IETF Standard',  pq: 'ML-KEM-1024',  classical: 'P-256',  description: 'IETF Standard Hybrid (P-256 + ML-KEM-1024)',   supported: isSupported('SecP256r1MLKEM1024') },
    { id: 'MLKEM768',               name: 'ML-KEM-768',              type: 'Pure PQC',       pq: 'ML-KEM-768',   classical: null,     description: 'Pure ML-KEM-768 (192-bit security)',           supported: isSupported('MLKEM768') },
    { id: 'MLKEM1024',              name: 'ML-KEM-1024',             type: 'Pure PQC',       pq: 'ML-KEM-1024',  classical: null,     description: 'Pure ML-KEM-1024 (256-bit security)',          supported: isSupported('MLKEM1024') },
  ];
}

export function PQCAnalysis({ result }: PQCAnalysisProps) {
  const algorithms = getAlgorithms(result.supportedGroups);
  const supportedCount = algorithms.filter(a => a.supported).length;

  const classicalGroups = [
    { name: 'x25519', supported: result.supportedGroups.some(g => g.toLowerCase() === 'x25519') },
    { name: 'secp256r1', supported: result.supportedGroups.some(g => g.toLowerCase() === 'secp256r1' || g.toLowerCase() === 'prime256v1') },
    { name: 'secp384r1', supported: result.supportedGroups.some(g => g.toLowerCase() === 'secp384r1') },
  ];

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* PQC Status Header */}
      <div className={`simple-card p-6 border-2 flex flex-col md:flex-row items-center justify-between gap-6 ${
        result.pqcSupported 
          ? 'border-green-500/30 bg-green-500/[0.02] shadow-[0_0_20px_rgba(16,185,129,0.06)]' 
          : 'border-primary/20 bg-primary/[0.02] shadow-[0_0_20px_rgba(1,118,211,0.04)]'
      }`}>
        <div className="flex items-center gap-5 text-center md:text-left flex-col md:flex-row">
          <div className={`p-4 rounded-2xl shrink-0 ${result.pqcSupported ? 'bg-green-500/10 text-green-500' : 'bg-primary/10 text-primary animate-pulse'}`}>
            <Shield className="w-8 h-8" />
          </div>
          <div>
            <h2 className="font-heading text-heading-3 leading-tight text-foreground/95">
              PQC Key Exchange {result.pqcSupported ? 'Enabled' : 'Disabled'}
            </h2>
            <p className="text-body-sm text-muted-foreground mt-1.5 font-semibold">
              {result.pqcSupported 
                ? `This server supports quantum-safe key exchange using ${result.primaryPqcAlgorithm || 'ML-KEM'}. ${supportedCount} groups detected.`
                : "This server is currently vulnerable to future quantum computer attacks."}
            </p>
          </div>
        </div>
        {result.pqcSupported && (
          <Badge className="bg-green-500 hover:bg-green-600 text-black font-bold px-5 py-2 rounded-full font-mono text-[10px] tracking-wider shrink-0 shadow-md">
            Quantum Protected
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Algorithms Tested */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="font-heading text-heading-3 flex items-center gap-2 mb-2 text-primary uppercase tracking-wider text-base">
            <Zap className="w-5 h-5" /> PQC Algorithms Checked
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {algorithms.map((algo) => (
              <div 
                key={algo.id} 
                className={`simple-card p-5 transition-all duration-300 hover:scale-[1.02] flex flex-col justify-between ${
                  algo.supported 
                    ? 'border-green-500/30 bg-green-500/[0.02] shadow-[0_0_15px_rgba(16,185,129,0.06)]' 
                    : 'border-border/50 opacity-60'
                }`}
              >
                <div>
                  <div className="flex justify-between items-start mb-2 gap-2">
                    <p className="font-mono text-[11px] font-bold text-foreground/80 break-all">{algo.id}</p>
                  </div>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    {algo.supported ? (
                      <Badge className="bg-green-500/20 text-green-500 hover:bg-green-500/30 text-[8px] px-2 py-0.5 rounded-full border-none font-bold">✓ Supported</Badge>
                    ) : (
                      <Badge variant="secondary" className="text-[8px] px-2 py-0.5 rounded-full opacity-60 border-none font-bold">✗ Not Supported</Badge>
                    )}
                    <span className="text-[9px] uppercase tracking-wider text-muted-foreground/80 font-bold font-mono">{algo.type}</span>
                  </div>
                </div>
                
                <div className="space-y-1.5 mt-5 pt-3 border-t border-border/10">
                  {algo.classical ? (
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[11px] font-bold text-primary">{algo.pq}</span>
                      <span className="text-[10px] text-muted-foreground/60 font-bold">+</span>
                      <span className="font-mono text-[11px] font-bold text-foreground/70">{algo.classical}</span>
                    </div>
                  ) : (
                    <span className="font-mono text-[11px] font-bold text-primary">{algo.pq}</span>
                  )}
                  <p className="text-[10px] text-muted-foreground leading-snug font-semibold">{algo.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar: Classical & Understanding */}
        <div className="space-y-10">
          {/* Classical Groups */}
          <div>
            <h3 className="font-heading text-heading-4 uppercase tracking-wider text-xs text-foreground/75 mb-4 flex items-center gap-2 font-bold">
              <Lock className="w-4 h-4 text-primary" /> Classical Groups
            </h3>
            <div className="space-y-3">
              {classicalGroups.map((group) => (
                <div key={group.name} className="flex items-center justify-between p-3.5 rounded-xl border border-border/60 bg-card/25 shadow-sm">
                  <span className="text-xs font-mono font-bold uppercase text-foreground/80">{group.name}</span>
                  {group.supported ? (
                    <CheckCircle2 className="w-4 h-4 text-green-500 shadow-[0_0_8px_rgba(16,185,129,0.2)]" />
                  ) : (
                    <XCircle className="w-4 h-4 text-muted-foreground/30" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Educational Content */}
          <div className="simple-card p-6 space-y-6 bg-primary/[0.02] border-primary/20">
            <h3 className="font-heading text-heading-4 uppercase tracking-wider text-xs text-foreground/80 flex items-center gap-2 font-bold">
              <Info className="w-4 h-4 text-primary" /> Understanding PQC
            </h3>
            
            <div className="space-y-5 divide-y divide-border/10">
              <div className="space-y-2">
                <h4 className="text-xs font-heading font-bold text-primary uppercase">Harvest Now, Decrypt Later</h4>
                <p className="text-[11px] text-muted-foreground leading-relaxed font-semibold">
                  Attackers can record encrypted traffic today and decrypt it once quantum computers become available. 
                  PQC protects against this by ensuring future quantum computers cannot break today's sessions.
                </p>
              </div>

              <div className="space-y-2 pt-4">
                <h4 className="text-xs font-heading font-bold text-primary uppercase">Hybrid Key Exchange</h4>
                <p className="text-[11px] text-muted-foreground leading-relaxed font-semibold">
                  Combines classical (X25519) and post-quantum (ML-KEM) algorithms. If either is broken, the 
                  other still provides protection, ensuring safety during the transition period.
                </p>
              </div>

              <div className="space-y-2 pt-4">
                <h4 className="text-xs font-heading font-bold text-primary uppercase">ML-KEM (Formerly Kyber)</h4>
                <p className="text-[11px] text-muted-foreground leading-relaxed font-semibold">
                  The NIST-standardized post-quantum key encapsulation mechanism used in X25519MLKEM768. 
                  It is currently the gold standard for post-quantum security.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
