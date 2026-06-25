'use client';

import { ScanResult } from '@/types/scan';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { TLSTable } from './tls-table';
import { ScoreCard } from './score-card';
import { DetailedSummary } from './detailed-summary';
import { PQCAnalysis } from './pqc-analysis';
import { CertificateDetails } from './certificate-details';
import { MigrationRoadmap } from './migration-roadmap';
import { Badge } from '@/components/ui/badge';
import { Copy, FileJson, History, Info, BarChart4, Terminal, Layout, Shield, ShieldCheck, FileText, BrainCircuit, Sparkles, Loader2, Scale, Compass } from 'lucide-react';
import { toast } from 'sonner';
import { DeepAnalysis } from './deep-analysis';
import { DeepAnalysisResult } from '@/types/scan';
import { useState } from 'react';

interface ResultCardProps {
  result: ScanResult;
}

export function ResultCard({ result }: ResultCardProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [deepAnalysis, setDeepAnalysis] = useState<DeepAnalysisResult | null>(null);
  const [analysisType, setAnalysisType] = useState<'web2' | 'web3' | 'protocol'>('web2');

  const runDeepAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          target: result.domain, 
          scanData: result,
          type: analysisType 
        }),
      });

      const data = await response.json();
      if (data.success) {
        setDeepAnalysis(data.analysis);
        toast.success('Deep AI analysis completed');
      } else {
        toast.error(data.error || 'Deep analysis failed');
      }
    } catch (error) {
      toast.error('Failed to connect to analysis API');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied output logs to clipboard');
  };

  return (
    <div className="flex flex-col gap-10 mt-6 pb-20">
      {/* Top Section: Basic Stats & Score */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <ScoreCard 
            score={result.score} 
            risk={result.risk} 
            isPQC={result.pqcSupported} 
            domain={result.domain}
          />
        </div>
        
        <div className="lg:col-span-2">
          <Card className="glass-card h-full flex flex-col justify-between border-border/80 shadow-[0_4px_30px_rgba(1,118,211,0.04)]">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border/20 py-5">
              <div>
                <CardTitle className="font-heading text-heading-3 text-foreground/95">Analysis Overview</CardTitle>
                <p className="text-[10px] font-mono font-bold text-muted-foreground uppercase mt-1 tracking-wider">Scanned Host: {result.domain}</p>
              </div>
              <Badge className={`font-mono text-[9px] tracking-wider px-3.5 py-1 rounded-full border-none shadow-sm font-bold ${
                result.pqcSupported 
                  ? 'bg-green-500/20 text-green-500' 
                  : 'bg-primary/10 text-primary'
              }`}>
                {result.pqcSupported ? 'Quantum Secure' : 'Classical Only'}
              </Badge>
            </CardHeader>
            
            <CardContent className="py-8 flex-1 flex flex-col justify-center">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <p className="font-mono text-[9px] text-muted-foreground uppercase font-bold tracking-widest mb-1.5">Target IP Address</p>
                    <p className="font-mono text-sm font-bold text-foreground/90">{result.ipAddress || '216.198.79.1'}</p>
                  </div>
                  <div>
                    <p className="font-mono text-[9px] text-muted-foreground uppercase font-bold tracking-widest mb-1.5">Certificate Issuer</p>
                    <p className="font-mono text-xs font-bold text-foreground/80 truncate">{result.certificate?.issuer || 'N/A'}</p>
                  </div>
                </div>
                
                <div className="space-y-6">
                  <div>
                    <p className="font-mono text-[9px] text-muted-foreground uppercase font-bold tracking-widest mb-1.5">TLS Connection Version</p>
                    <p className="font-mono text-sm font-bold text-primary">{result.tlsVersion || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="font-mono text-[9px] text-muted-foreground uppercase font-bold tracking-widest mb-1.5">Selected Cipher Suite</p>
                    <p className="font-mono text-xs font-bold text-foreground/80 truncate">{result.cipher || 'N/A'}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Tabs Section: Detailed Breakdown */}
      <Tabs defaultValue="summary" className="w-full">
        <div className="overflow-x-auto pb-4 scrollbar-thin">
          <TabsList className="glass p-1.5 bg-card/25 border-border/80 inline-flex min-w-max rounded-full shadow-inner gap-1">
            <TabsTrigger value="summary" className="data-[state=active]:bg-primary data-[state=active]:text-white rounded-full flex items-center gap-2 px-5 py-2.5 text-xs font-heading font-bold text-muted-foreground/80 hover:text-primary transition-all cursor-pointer">
              <Layout className="w-3.5 h-3.5" /> Summary
            </TabsTrigger>
            <TabsTrigger value="pqc" className="data-[state=active]:bg-primary data-[state=active]:text-white rounded-full flex items-center gap-2 px-5 py-2.5 text-xs font-heading font-bold text-muted-foreground/80 hover:text-primary transition-all cursor-pointer">
              <Shield className="w-3.5 h-3.5" /> PQC Analysis
            </TabsTrigger>
            <TabsTrigger value="cert" className="data-[state=active]:bg-primary data-[state=active]:text-white rounded-full flex items-center gap-2 px-5 py-2.5 text-xs font-heading font-bold text-muted-foreground/80 hover:text-primary transition-all cursor-pointer">
              <ShieldCheck className="w-3.5 h-3.5" /> Certificate
            </TabsTrigger>
            <TabsTrigger value="technical" className="data-[state=active]:bg-primary data-[state=active]:text-white rounded-full flex items-center gap-2 px-5 py-2.5 text-xs font-heading font-bold text-muted-foreground/80 hover:text-primary transition-all cursor-pointer">
              <BarChart4 className="w-3.5 h-3.5" /> Technical
            </TabsTrigger>
            <TabsTrigger value="roadmap" className="data-[state=active]:bg-primary data-[state=active]:text-white rounded-full flex items-center gap-2 px-5 py-2.5 text-xs font-heading font-bold text-muted-foreground/80 hover:text-primary transition-all cursor-pointer">
              <Compass className="w-3.5 h-3.5" /> Migration Roadmap
            </TabsTrigger>
            <TabsTrigger value="raw" className="data-[state=active]:bg-primary data-[state=active]:text-white rounded-full flex items-center gap-2 px-5 py-2.5 text-xs font-heading font-bold text-muted-foreground/80 hover:text-primary transition-all cursor-pointer">
              <Terminal className="w-3.5 h-3.5" /> Raw Log
            </TabsTrigger>
          </TabsList>
        </div>
        
        <TabsContent value="summary" className="mt-8 outline-none">
          <DetailedSummary result={result} />
        </TabsContent>

        <TabsContent value="pqc" className="mt-8 outline-none">
          <PQCAnalysis result={result} />
        </TabsContent>

        <TabsContent value="cert" className="mt-8 outline-none">
          <CertificateDetails result={result} />
        </TabsContent>

        <TabsContent value="technical" className="mt-8 outline-none">
          <Card className="glass-card border-border/80 shadow-md">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border/10 py-5">
              <CardTitle className="font-heading text-heading-3">TLS Parameters Configuration</CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <TLSTable result={result} />
              
              <div className="p-6 rounded-2xl bg-primary/[0.02] border border-primary/20 relative overflow-hidden group shadow-sm mt-4">
                <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                  <Shield className="w-32 h-32 text-primary" />
                </div>
                <h4 className="text-xs font-heading font-bold flex items-center gap-2 mb-3 text-primary uppercase tracking-wider">
                  <History className="w-4 h-4" /> Security Analyst Assessment Note
                </h4>
                <p className="text-xs text-muted-foreground leading-relaxed relative z-10 font-semibold">
                  {result.pqcSupported 
                    ? "Advanced protection detected. This server supports hybrid Post-Quantum Cryptography (X25519 + ML-KEM). This protects your users against 'Harvest Now, Decrypt Later' attacks where adversaries store encrypted traffic today to decrypt it with future quantum computers."
                    : "Quantum vulnerability detected. This server currently uses classical Elliptic Curve or RSA key exchange. While secure against current computers, it is vulnerable to future quantum threats. Recommendation: Implement hybrid PQC key exchange groups like Kyber (ML-KEM)."}
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="roadmap" className="mt-8 outline-none">
          <MigrationRoadmap result={result} />
        </TabsContent>
        
        <TabsContent value="raw" className="mt-8 outline-none">
          <Card className="glass-card border-border/80 shadow-md">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border/10 py-5">
              <CardTitle className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground font-bold">OpenSSL s_client Output</CardTitle>
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-8 px-4 border border-border/60 hover:bg-primary/10 hover:text-primary transition-all rounded-full font-mono text-[9px] font-bold cursor-pointer" 
                onClick={() => copyToClipboard(result.rawOutput || '')}
              >
                <Copy className="w-3.5 h-3.5 mr-2" /> COPY OUTPUT LOGS
              </Button>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl">
                {/* Terminal Header */}
                <div className="flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800/80">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-[#FF5F56] inline-block"></span>
                    <span className="w-3 h-3 rounded-full bg-[#FFBD2E] inline-block"></span>
                    <span className="w-3 h-3 rounded-full bg-[#27C93F] inline-block"></span>
                    <span className="text-[11px] font-mono text-slate-400 ml-2 font-semibold">openssl-s_client.log</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-mono text-slate-500 bg-slate-800/50 px-2 py-0.5 rounded border border-slate-800">UTF-8</span>
                    <span className="text-[9px] font-mono text-slate-500 bg-slate-800/50 px-2 py-0.5 rounded border border-slate-800">TLS v1.3</span>
                  </div>
                </div>
                {/* Terminal Content */}
                <pre className="text-[12px] font-mono text-slate-200 h-[480px] overflow-auto scrollbar-thin scrollbar-thumb-slate-800 p-6 leading-relaxed select-text bg-slate-950/40">
                  {result.rawOutput}
                </pre>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>
    </div>
  );
}
