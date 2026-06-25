'use client';

import { ScanResult } from '@/types/scan';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Calendar, ShieldCheck, FileText, Globe, Clock,
  CheckCircle2, AlertTriangle, XCircle, Link2,
  Layers, Fingerprint, Lock, Server
} from 'lucide-react';

interface CertificateDetailsProps {
  result: ScanResult;
}

export function CertificateDetails({ result }: CertificateDetailsProps) {
  const cert = result.certificate;
  const isValid = (cert?.daysRemaining ?? 0) > 0;
  const isExpiringSoon = (cert?.daysRemaining ?? 0) > 0 && (cert?.daysRemaining ?? 0) < 30;

  const validityColor = !isValid
    ? 'text-red-500 bg-red-500/10 border-red-500/20'
    : isExpiringSoon
      ? 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20'
      : 'text-green-500 bg-green-500/10 border-green-500/20';

  const validityIcon = !isValid ? XCircle : isExpiringSoon ? AlertTriangle : CheckCircle2;
  const ValidityIcon = validityIcon;

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

        {/* Main Certificate Info */}
        <div className="lg:col-span-2 space-y-8">
          <Card className="glass-card overflow-hidden">
            <CardHeader className="bg-primary/[0.03] border-b border-border/40 py-6">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <CardTitle className="font-heading text-heading-3">Certificate Identity</CardTitle>
                    <p className="text-[11px] text-muted-foreground font-semibold mt-1">Verification of domain encryption identity</p>
                  </div>
                </div>
                <Badge className={`font-mono text-[9px] tracking-wider px-3.5 py-1 rounded-full border-none shadow-sm font-bold ${
                  cert?.verified
                    ? 'bg-green-500/20 text-green-500'
                    : 'bg-red-500/20 text-red-500'
                }`}>
                  {cert?.verified ? 'TRUSTED' : 'UNVERIFIED'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border/10">
                {[
                  { label: 'Subject / Common Name', value: cert?.subject, icon: Globe },
                  { label: 'Issuer Authority', value: cert?.issuer, icon: FileText },
                  { label: 'Signature Algorithm', value: cert?.signatureAlgorithm || cert?.signatureHash, icon: Fingerprint },
                  { label: 'Public Key Standard', value: cert?.keySize, icon: Lock },
                  { label: 'TLS Protocol Level', value: cert?.protocol || result.tlsVersion, icon: Server },
                  { label: 'TLS Cipher suite', value: result.cipher, icon: ShieldCheck },
                ].map((item, i) => (
                  <div key={i} className="p-5 flex items-start gap-4 hover:bg-primary/[0.02] transition-colors duration-200">
                    <div className="mt-1 p-2 rounded-lg bg-primary/5 text-primary shrink-0">
                      <item.icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground/80 font-bold mb-1">{item.label}</p>
                      <p className="font-mono text-xs font-semibold text-foreground break-all leading-normal">{item.value || 'N/A'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Validity Timeline */}
          <div className="simple-card p-6 space-y-6">
            <h3 className="font-heading text-heading-4 uppercase tracking-wider text-xs text-foreground/75 flex items-center gap-2 font-bold">
              <Calendar className="w-4 h-4 text-primary" /> Validity Period
            </h3>

            <div className="relative pt-2 pb-6 pl-2">
              <div className="absolute top-0 bottom-0 left-[19px] w-[2px] bg-border/40" />

              <div className="space-y-8 relative">
                <div className="flex items-start gap-5">
                  <div className="w-6 h-6 rounded-full border-2 border-primary bg-background flex items-center justify-center shrink-0 z-10 shadow-[0_0_8px_rgba(1,118,211,0.25)]">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                  </div>
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground/80 font-bold">Issued On</p>
                    <p className="font-mono text-xs font-bold mt-1 text-foreground/90">
                      {cert?.validFrom && cert.validFrom !== 'N/A'
                        ? new Date(cert.validFrom).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
                        : 'N/A'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-5">
                  <div className={`w-6 h-6 rounded-full border-2 bg-background flex items-center justify-center shrink-0 z-10 ${
                    isValid 
                      ? 'border-green-500 shadow-[0_0_8px_rgba(16,185,129,0.3)] text-green-500' 
                      : 'border-red-500 shadow-[0_0_8px_rgba(239,68,68,0.3)] text-red-500'
                  }`}>
                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  </div>
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground/80 font-bold">Expires On</p>
                    <p className="font-mono text-xs font-bold mt-1 text-foreground/90">
                      {cert?.validTo && cert.validTo !== 'N/A'
                        ? new Date(cert.validTo).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
                        : 'N/A'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className={`flex items-center gap-4 p-4 rounded-2xl border ${validityColor} shadow-[0_2px_10px_rgba(0,0,0,0.01)]`}>
              <ValidityIcon className="w-5 h-5 shrink-0" />
              <div>
                <p className="text-xs font-bold font-heading">
                  {!isValid
                    ? 'Certificate Expired or Invalid'
                    : isExpiringSoon
                      ? `Expiring Soon - Only ${cert?.daysRemaining} Days Remaining`
                      : `Valid Active - ${cert?.daysRemaining} Days Remaining`}
                </p>
                <p className="text-[11px] text-muted-foreground/90 mt-0.5 font-semibold">
                  {!isValid
                    ? 'This certificate needs immediate renewal.'
                    : isExpiringSoon
                      ? 'Consider renewing the certificate soon to avoid service disruption.'
                      : 'Certificate chain is healthy and does not require immediate action.'}
                </p>
              </div>
            </div>
          </div>

          {/* SANs Section */}
          {cert?.sans && cert.sans.length > 0 && (
            <div className="simple-card p-6 space-y-5">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-heading text-heading-4 uppercase tracking-wider text-xs text-foreground/75 flex items-center gap-2 font-bold">
                  <Link2 className="w-4 h-4 text-primary" /> DNS SAN Domains
                </h3>
                <Badge className="bg-primary/10 hover:bg-primary/20 text-primary border-none rounded-full px-3 font-mono text-[9px] font-bold">
                  {cert.sans.length} Domain{cert.sans.length > 1 ? 's' : ''}
                </Badge>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {cert.sans.map((san, i) => (
                  <div key={i} className="flex items-center gap-2.5 p-3 rounded-xl border border-border/40 bg-card/20 hover:scale-[1.01] transition-transform">
                    <Globe className="w-3.5 h-3.5 text-primary shrink-0 opacity-80" />
                    <span className="font-mono text-xs text-foreground/80 truncate font-semibold">{san}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-10">
          {/* Chain & Verification */}
          <div>
            <h3 className="font-heading text-heading-4 uppercase tracking-wider text-xs text-foreground/75 mb-4 flex items-center gap-2 font-bold">
              <Layers className="w-4 h-4 text-primary" /> Certificate Chain
            </h3>
            <div className="space-y-3">
              {[
                { label: 'Certificate Chain Depth', value: `${cert?.chainDepth || 1} CA Cert${(cert?.chainDepth || 1) > 1 ? 's' : ''}`, status: (cert?.chainDepth || 1) > 1 ? 'pass' : 'warn' },
                { label: 'Domain Validation', value: cert?.verified ? 'Verified' : 'Failed', status: cert?.verified ? 'pass' : 'fail' },
                { label: 'OCSP Stapling', value: cert?.ocspStapling ? 'Enabled' : 'Not Detected', status: cert?.ocspStapling ? 'pass' : 'warn' },
                { label: 'TLS Protocol Level', value: cert?.protocol || 'Unknown', status: cert?.protocol?.includes('1.3') ? 'pass' : 'warn' },
              ].map((v, i) => (
                <div key={i} className="flex items-center justify-between p-3.5 rounded-xl border border-border/60 bg-card/25 shadow-sm">
                  <span className="text-xs text-foreground/75 font-semibold">{v.label}</span>
                  <span className={`text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    v.status === 'pass' ? 'text-green-500 bg-green-500/10' :
                    v.status === 'fail' ? 'text-red-500 bg-red-500/10' : 'text-yellow-500 bg-yellow-500/10'
                  }`}>{v.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Serial Number */}
          {cert?.serialNumber && (
            <div className="simple-card p-5 space-y-2 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3 opacity-5">
                <FileText className="w-12 h-12" />
              </div>
              <p className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground/80 font-bold">Serial Number</p>
              <p className="font-mono text-[10px] text-foreground/70 break-all leading-normal font-bold">{cert.serialNumber}</p>
            </div>
          )}

          {/* Hardening Recommendations */}
          <div className="simple-card p-6 bg-yellow-500/[0.02] border-yellow-500/25">
            <h3 className="font-heading text-heading-4 uppercase tracking-wider text-xs text-yellow-500 flex items-center gap-2 mb-4 font-bold">
              <AlertTriangle className="w-4 h-4 shrink-0" /> Hardening Metrics
            </h3>
            <div className="space-y-4">
              <p className="text-xs text-muted-foreground leading-relaxed font-semibold">
                {cert?.keySize?.includes('2048')
                  ? 'Your RSA-2048 key provides ~112 bits of security. NIST recommends transitioning to RSA-3072 or ECDSA P-256.'
                  : cert?.keySize?.toLowerCase().includes('ecdsa')
                    ? 'ECDSA provides strong classical security. Consider adding PQC hybrid support for quantum resistance.'
                    : 'Review your key configuration to ensure it meets current NIST recommendations.'}
              </p>
              <ul className="space-y-3 pt-2">
                {[
                  ...(cert?.keySize?.includes('2048') ? ['Upgrade key length to RSA-3072 or ECDSA P-256'] : []),
                  ...(!result.pqcSupported ? ['Configure PQC hybrid key exchange groups'] : []),
                  ...(!cert?.ocspStapling ? ['Activate OCSP stapling on TLS termination'] : []),
                  'Add CAA DNS records for validation scoping',
                  'Verify Certificate Transparency is enforced',
                ].slice(0, 4).map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-[11px] text-foreground/80 font-semibold">
                    <div className="w-1.5 h-1.5 rounded-full bg-yellow-500 shrink-0 mt-1.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
