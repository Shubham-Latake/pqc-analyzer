'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface DomainFormProps {
  onScan: (domain: string) => void;
  isLoading: boolean;
}

export function DomainForm({ onScan, isLoading }: DomainFormProps) {
  const [domain, setDomain] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (domain && !isLoading) {
      onScan(domain.trim().toLowerCase());
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="w-full max-w-2xl mx-auto"
    >
      <form 
        onSubmit={handleSubmit} 
        className="flex flex-col sm:flex-row gap-3 p-3 sm:p-2 rounded-2xl sm:rounded-[2rem] border border-white/10 bg-white/5 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.4)] hover:bg-white/10 focus-within:bg-white/10 focus-within:border-[#00e5ff]/50 focus-within:shadow-[0_0_30px_rgba(0,229,255,0.2)] transition-all duration-500 group"
      >
        <div className="relative w-full sm:flex-1">
          <Search className="absolute left-4 sm:left-5 top-1/2 -translate-y-1/2 text-white/50 w-5 h-5 transition-colors duration-300 group-focus-within:text-[#00e5ff]" />
          <Input
            type="text"
            placeholder="Enter domain to scan (e.g., cloudflare.com)..."
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            className="pl-11 sm:pl-14 pr-4 h-12 bg-transparent border-none focus-visible:ring-0 text-sm sm:text-base placeholder:text-white/40 font-medium text-white outline-none w-full"
          />
        </div>
        <Button 
          type="submit" 
          disabled={isLoading || !domain}
          className="w-full sm:w-auto h-12 px-6 sm:px-8 rounded-xl sm:rounded-full bg-gradient-to-r from-[#00e5ff] to-[#1a6fff] text-white hover:shadow-[0_0_20px_rgba(0,229,255,0.4)] transition-all active:scale-95 cursor-pointer shadow-md border-none font-bold text-sm sm:text-base flex justify-center items-center"
        >
          {isLoading ? (
            <div className="flex items-center gap-2 justify-center">
              <Loader2 className="h-4 w-4 animate-spin text-white" />
              <span>Scanning...</span>
            </div>
          ) : (
            'Scan Domain'
          )}
        </Button>
      </form>
    </motion.div>
  );
}
