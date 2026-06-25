'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ShieldCheck, ShieldAlert } from 'lucide-react';

interface ScoreCardProps {
  score: number;
  risk: 'Low' | 'Medium' | 'High';
  isPQC: boolean;
  domain: string;
}

export function ScoreCard({ score, risk, isPQC, domain }: ScoreCardProps) {
  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'Low': return 'text-green-500';
      case 'Medium': return 'text-yellow-500';
      case 'High': return 'text-red-500';
      default: return 'text-muted-foreground';
    }
  };

  const getStrokeColor = (risk: string) => {
    switch (risk) {
      case 'Low': return '#10B981';
      case 'Medium': return '#eab308';
      case 'High': return '#ef4444';
      default: return '#0176D3';
    }
  };

  return (
    <Card className="glass-card overflow-hidden h-full flex flex-col justify-between border-border/80 shadow-[0_4px_30px_rgba(1,118,211,0.04)]">
      <CardHeader className="pb-3 border-b border-border/20 bg-primary/[0.03] py-5">
        <div className="flex flex-col">
          <CardTitle className="font-heading text-[10px] font-bold text-muted-foreground uppercase tracking-[0.25em] mb-1">
            PQ Readiness Score
          </CardTitle>
          <p className="text-xs font-mono font-bold truncate text-primary/95">{domain}</p>
        </div>
      </CardHeader>
      
      <CardContent className="flex flex-col items-center gap-6 py-8 flex-1 justify-center">
        {/* Speedometer Ring */}
        <div className="relative flex items-center justify-center">
          <svg className="w-36 h-36 transform -rotate-90">
            {/* Background path with dashes */}
            <circle
              cx="72"
              cy="72"
              r="62"
              stroke="currentColor"
              strokeWidth="6"
              fill="transparent"
              strokeDasharray="6 3"
              className="text-muted/30"
            />
            {/* Animated active path */}
            <motion.circle
              cx="72"
              cy="72"
              r="62"
              stroke={getStrokeColor(risk)}
              strokeWidth="7"
              fill="transparent"
              strokeDasharray={389.5}
              initial={{ strokeDashoffset: 389.5 }}
              animate={{ strokeDashoffset: 389.5 - (389.5 * score) / 100 }}
              transition={{ duration: 1.8, ease: "easeOut" }}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-heading text-[42px] font-extrabold tracking-tighter leading-none">{score}</span>
            <span className="text-[10px] uppercase text-muted-foreground/80 font-mono tracking-wider font-semibold mt-1">Points</span>
          </div>
        </div>

        <div className="text-center space-y-1">
          <h3 className={`font-heading text-heading-3 leading-none ${getRiskColor(risk)}`}>
            {risk} Risk
          </h3>
          <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-mono font-bold">
            {isPQC ? 'Post-Quantum Protected' : 'Quantum Vulnerable'}
          </p>
        </div>

        <div className="flex gap-2 w-full px-2 mt-1">
          {isPQC ? (
            <div className="flex items-center justify-center gap-1.5 w-full py-2.5 rounded-full border border-green-500/30 bg-green-500/5 text-green-500 shadow-[0_0_15px_rgba(16,185,129,0.12)]">
              <ShieldCheck className="w-4 h-4" />
              <span className="font-mono text-[10px] font-bold tracking-wider uppercase">PQ SECURE</span>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-1.5 w-full py-2.5 rounded-full border border-red-500/30 bg-red-500/5 text-red-500 shadow-[0_0_15px_rgba(239,68,68,0.12)]">
              <ShieldAlert className="w-4 h-4" />
              <span className="font-mono text-[10px] font-bold tracking-wider uppercase">LEGACY TLS</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
