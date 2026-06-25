import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import { ScanResult } from '@/types/scan';
import { Shield, ShieldCheck, Lock, Globe } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface TLSTableProps {
  result: ScanResult;
}

export function TLSTable({ result }: TLSTableProps) {
  return (
    <div className="rounded-2xl overflow-hidden border border-border/80 bg-card/25 shadow-sm">
      <Table>
        <TableBody>
          <TableRow className="border-border/10 hover:bg-primary/[0.02]">
            <TableCell className="font-semibold text-muted-foreground w-1/3 py-4 pl-6">
              <div className="flex items-center gap-2.5">
                <Globe className="w-4 h-4 text-primary" /> 
                <span className="font-heading text-[10px] uppercase tracking-wider font-bold">TLS Protocol</span>
              </div>
            </TableCell>
            <TableCell className="font-mono text-primary text-xs font-bold py-4">{result.tlsVersion || 'Unknown'}</TableCell>
          </TableRow>
          
          <TableRow className="border-border/10 hover:bg-primary/[0.02]">
            <TableCell className="font-semibold text-muted-foreground py-4 pl-6">
              <div className="flex items-center gap-2.5">
                <Lock className="w-4 h-4 text-primary" /> 
                <span className="font-heading text-[10px] uppercase tracking-wider font-bold">Cipher Suite</span>
              </div>
            </TableCell>
            <TableCell className="font-mono text-[11px] font-bold text-foreground/80 py-4 pr-6 break-all leading-normal">{result.cipher || 'Unknown'}</TableCell>
          </TableRow>
          
          <TableRow className="border-border/10 hover:bg-primary/[0.02]">
            <TableCell className="font-semibold text-muted-foreground py-4 pl-6">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-primary" /> 
                <span className="font-heading text-[10px] uppercase tracking-wider font-bold">Key Exchange Groups</span>
              </div>
            </TableCell>
            <TableCell className="font-mono text-[11px] py-4 pr-6">
              {result.supportedGroups && result.supportedGroups.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {result.supportedGroups.map(g => (
                    <Badge 
                      key={g} 
                      className={`font-mono text-[9px] tracking-wider px-2 py-0.5 rounded-full border-none font-bold ${
                        result.pqcSupported 
                          ? 'bg-green-500/10 text-green-500' 
                          : 'bg-primary/10 text-primary'
                      }`}
                    >
                      {g}
                    </Badge>
                  ))}
                </div>
              ) : 'Unknown'}
            </TableCell>
          </TableRow>
          
          <TableRow className="border-border/10 hover:bg-primary/[0.02]">
            <TableCell className="font-semibold text-muted-foreground py-4 pl-6">
              <div className="flex items-center gap-2.5">
                <Shield className="w-4 h-4 text-primary" /> 
                <span className="font-heading text-[10px] uppercase tracking-wider font-bold">Quantum Status</span>
              </div>
            </TableCell>
            <TableCell className="py-4">
              {result.pqcSupported ? (
                <Badge className="bg-green-500/20 text-green-500 border-none font-mono text-[9px] tracking-wider font-bold px-3 py-1 rounded-full shadow-sm">
                  QUANTUM PROTECTED
                </Badge>
              ) : (
                <Badge variant="secondary" className="bg-muted text-muted-foreground/80 border-none font-mono text-[9px] tracking-wider font-bold px-3 py-1 rounded-full">
                  LEGACY CLASSICAL
                </Badge>
              )}
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
}
