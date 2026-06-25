'use client';

import { DeepAnalysisResult } from '@/types/scan';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  CheckCircle2, 
  AlertTriangle, 
  ShieldCheck, 
  TrendingUp, 
  ListChecks, 
  BrainCircuit,
  AlertOctagon
} from 'lucide-react';
import { motion } from 'framer-motion';

interface DeepAnalysisProps {
  data: DeepAnalysisResult;
}

export function DeepAnalysis({ data }: DeepAnalysisProps) {
  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low': return 'text-green-400 bg-green-500/10 border-green-500/20';
      case 'medium': return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20';
      case 'high': return 'text-orange-400 bg-orange-500/10 border-orange-500/20';
      case 'critical': return 'text-red-400 bg-red-500/10 border-red-500/20';
      default: return 'text-primary bg-primary/10 border-primary/20';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 50) return 'text-yellow-500';
    return 'text-red-500';
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* AI Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-primary/10 text-primary">
          <BrainCircuit className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-xl font-bold">Deep PQC Readiness Intelligence</h2>
          <p className="text-xs text-muted-foreground uppercase tracking-widest">Powered by GPT-4o Advanced Reasoning</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Score & Risk Summary */}
        <div className="lg:col-span-1 space-y-6">
          <div className="simple-card p-8 flex flex-col items-center justify-center text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <ShieldCheck className="w-24 h-24" />
            </div>
            
            <p className="text-sm font-medium text-muted-foreground mb-2">Readiness Score</p>
            <div className={`text-6xl font-black mb-4 ${getScoreColor(data.readinessScore)}`}>
              {data.readinessScore}<span className="text-2xl text-muted-foreground/50">/100</span>
            </div>
            
            <Badge className={`uppercase tracking-tighter px-4 py-1 font-bold ${getRiskColor(data.riskLevel)}`}>
              {data.riskLevel} RISK
            </Badge>
          </div>

          <div className="simple-card p-6 bg-secondary/5 border-secondary/20">
            <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" /> Assessment Summary
            </h4>
            <p className="text-[13px] leading-relaxed text-foreground/90 italic">
              "{data.detailedAnalysis.substring(0, 200)}..."
            </p>
          </div>
        </div>

        {/* Strengths & Weaknesses */}
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Strengths */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold flex items-center gap-2 text-green-400 uppercase tracking-widest">
              <CheckCircle2 className="w-4 h-4" /> Key Strengths
            </h3>
            <div className="space-y-2">
              {data.strengths.map((s, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-xl border border-green-500/10 bg-green-500/5">
                  <div className="mt-1"><ShieldCheck className="w-3.5 h-3.5 text-green-500" /></div>
                  <p className="text-[13px] text-foreground/80">{s}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Weaknesses */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold flex items-center gap-2 text-red-400 uppercase tracking-widest">
              <AlertTriangle className="w-4 h-4" /> Critical Gaps
            </h3>
            <div className="space-y-2">
              {data.weaknesses.map((w, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-xl border border-red-500/10 bg-red-500/5">
                  <div className="mt-1"><AlertOctagon className="w-3.5 h-3.5 text-red-500" /></div>
                  <p className="text-[13px] text-foreground/80">{w}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Recommendations Card */}
          <div className="md:col-span-2">
            <div className="simple-card p-6 bg-primary/5 border-primary/20">
              <h3 className="text-sm font-bold flex items-center gap-2 text-primary uppercase tracking-widest mb-4">
                <ListChecks className="w-4 h-4" /> Migration Roadmap
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.recommendations.map((r, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                      {i + 1}
                    </div>
                    <p className="text-[13px] text-muted-foreground">{r}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
