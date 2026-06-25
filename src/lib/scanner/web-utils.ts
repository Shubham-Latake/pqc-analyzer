import { URL } from 'url';

/**
 * Validates a URL to prevent SSRF and ensures it's a public web address.
 */
export function validateTargetUrl(target: string): { isValid: boolean; error?: string } {
  try {
    const url = new URL(target.trim());
    
    // Only allow http/https
    if (!['http:', 'https:'].includes(url.protocol)) {
      return { isValid: false, error: 'Only HTTP and HTTPS protocols are allowed.' };
    }

    const hostname = url.hostname.toLowerCase();

    // Prevent internal/private access
    const internalHosts = [
      'localhost',
      '127.0.0.1',
      '0.0.0.0',
      '::1',
      'metadata.google.internal', // GCP
      '169.254.169.254', // AWS/GCP/Azure Metadata
    ];

    if (internalHosts.includes(hostname) || hostname.endsWith('.local') || hostname.endsWith('.internal')) {
      return { isValid: false, error: 'Access to internal or private hosts is prohibited.' };
    }

    // Optional: Add regex for private IP ranges (10.x, 172.16.x, 192.168.x)
    const privateIpRegex = /^(10\.|172\.(1[6-9]|2[0-9]|3[01])\.|192\.168\.)/;
    if (privateIpRegex.test(hostname)) {
        return { isValid: false, error: 'Access to private network IPs is prohibited.' };
    }

    return { isValid: true };
  } catch (err) {
    return { isValid: false, error: 'Invalid URL format.' };
  }
}

/**
 * Extracts only relevant PQC indicators and meta tags from HTML to save tokens.
 * Truncates the content to prevent prompt overflow.
 */
export function extractWebContext(html: string): { pqcFeatures: string[]; truncatedContent: string } {
  const pqcFeatures: string[] = [];
  
  // 1. Extract Meta Tags (the most reliable indicators)
  const metaPatterns = [
    { name: 'pqc-implementation', label: 'PQC Implementation' },
    { name: 'crypto-algorithms', label: 'Crypto Algorithms' },
    { name: 'security-features', label: 'Security Features' },
    { name: 'pqc-compliance', label: 'PQC Compliance' }
  ];

  for (const pattern of metaPatterns) {
    const regex = new RegExp(`name="${pattern.name}"\\s+content="([^"]+)"`, 'i');
    const match = html.match(regex);
    if (match) pqcFeatures.push(`${pattern.label}: ${match[1]}`);
  }

  // 2. Keyword checks (deduplicated)
  const keywords = [
    { key: 'quantum-resistant', label: 'Quantum-resistant/Post-quantum references' },
    { key: 'CRYSTALS-Kyber', label: 'CRYSTALS-Kyber detected' },
    { key: 'ML-KEM', label: 'ML-KEM (NIST Standard) detected' },
    { key: 'SHAKE-256', label: 'SHAKE-256 hashing references' },
    { key: 'lattice-based', label: 'Lattice-based cryptography mentions' },
    { key: 'NIST SP 800-208', label: 'NIST SP 800-208 compliance mentioned' },
    { key: 'PQCKeyManager', label: 'PQC Key Management detected' }
  ];

  for (const kw of keywords) {
    if (html.toLowerCase().includes(kw.key.toLowerCase())) {
      pqcFeatures.push(kw.label);
    }
  }

  // 3. Truncate HTML (Take first 5000 chars of <body> or the whole thing if smaller)
  // This prevents sending 100kb of junk to OpenAI
  let contentToAnalyze = html;
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  if (bodyMatch) {
    contentToAnalyze = bodyMatch[1];
  }
  
  // Clean up script tags and styles to save more tokens
  contentToAnalyze = contentToAnalyze
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ') // Strip remaining tags
    .replace(/\s+/g, ' ')     // Collapse whitespace
    .trim()
    .substring(0, 4000); // Max 4k characters

  return { 
    pqcFeatures: Array.from(new Set(pqcFeatures)), 
    truncatedContent: contentToAnalyze 
  };
}
