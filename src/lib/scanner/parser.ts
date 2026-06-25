import { ScanResult, CertificateInfo } from '@/types/scan';
import { detectPQC } from './pq-detector';

/**
 * Parse OpenSSL s_client output into a structured ScanResult.
 *
 * Handles multiple OpenSSL output formats across providers:
 * - Google Trust Services, Let's Encrypt, DigiCert
 * - Comodo/Sectigo, Cloudflare, AWS ACM
 * - Standalone and inline date/subject/issuer formats
 */

/** Parse an OpenSSL date string safely. */
function parseOpenSSLDate(raw: string): Date | null {
  const normalized = raw.replace(/\s+/g, ' ').trim();
  const d = new Date(normalized);
  return isNaN(d.getTime()) ? null : d;
}

export function parseOpenSSLOutput(stdout: string, domain: string): Partial<ScanResult> {
  console.log('[PARSER] Parsing output for:', domain);
  console.log('[PARSER] Raw (first 600 chars):', stdout.substring(0, 600));

  const result: Partial<ScanResult> = {
    domain,
    success: true,
    supportedGroups: [],
    pqcSupported: false,
    hybridSupported: false,
    isExperimental: false,
  };

  // --- TLS Version ---
  const tlsMatch = stdout.match(/New, (TLSv[\d.]+)/i)
    || stdout.match(/Protocol:\s*(TLSv[\d.]+)/i);
  if (tlsMatch) result.tlsVersion = tlsMatch[1];

  // --- ALPN ---
  const alpnMatch = stdout.match(/ALPN protocol:\s*(.*)/i);
  if (alpnMatch) {
    const alpn = alpnMatch[1].trim();
    if (alpn && alpn !== '(none)' && !alpn.includes('No ALPN')) result.alpnProtocol = alpn;
  }

  // --- Cipher ---
  const cipherMatch = stdout.match(/Cipher\s+is\s+([\w_-]+)/i);
  if (cipherMatch && cipherMatch[1] !== '(NONE)') result.cipher = cipherMatch[1];

  // --- Server Temp Key (Key Exchange) ---
  const tempKeyMatch = stdout.match(/Server Temp Key:\s*([\w-]+)/i);
  if (tempKeyMatch) {
    const group = tempKeyMatch[1].trim();
    result.supportedGroups = [group];

    const detection = detectPQC(group);
    result.pqcSupported = detection.isPQC;
    result.hybridSupported = detection.isHybrid;
    result.isExperimental = detection.isExperimental ?? false;
    result.keyExchangeType = detection.type;
    result.pqAlgorithm = detection.pqAlgorithm ?? undefined;
    result.classicalAlgorithm = detection.classicalAlgorithm ?? undefined;

    if (detection.isPQC) {
      result.primaryPqcAlgorithm = detection.pqAlgorithm?.toUpperCase() || group;
    }
  }

  // --- Certificate Info ---
  const certInfo: CertificateInfo = {
    issuer: 'Unknown',
    subject: 'Unknown',
    validFrom: 'N/A',
    validTo: 'N/A',
  };

  // === SUBJECT (3 strategies) ===
  const subjectStandalone = stdout.match(/^subject\s*=\s*(.*)/im);
  if (subjectStandalone) {
    certInfo.subject = subjectStandalone[1].trim();
  }
  if (certInfo.subject === 'Unknown') {
    const chainSubject = stdout.match(/^\s*0\s+s:\s*(.*)/m);
    if (chainSubject) certInfo.subject = chainSubject[1].trim();
  }
  if (certInfo.subject === 'Unknown') {
    const depthSubject = stdout.match(/depth\s*=\s*0\s+(.*)/i);
    if (depthSubject) certInfo.subject = depthSubject[1].trim();
  }

  // === ISSUER (3 strategies) ===
  const issuerStandalone = stdout.match(/^issuer\s*=\s*(.*)/im);
  if (issuerStandalone) {
    certInfo.issuer = issuerStandalone[1].trim();
  }
  if (certInfo.issuer === 'Unknown') {
    const chainIssuer = stdout.match(/^\s*0\s+s:.*\n\s+i:\s*(.*)/m);
    if (chainIssuer) certInfo.issuer = chainIssuer[1].trim();
  }

  // === SIGNATURE ALGORITHM ===
  const sigAlgMatch = stdout.match(/sigalg:\s*([\w-]+)/i);
  if (sigAlgMatch) {
    certInfo.signatureAlgorithm = sigAlgMatch[1];
  }
  const sigDigestMatch = stdout.match(/Peer signing digest:\s*(\w+)/i);
  if (sigDigestMatch) {
    certInfo.signatureHash = sigDigestMatch[1];
    if (!certInfo.signatureAlgorithm) {
      const sigType = stdout.match(/Peer signature type:\s*(\w+)/i)?.[1] || '';
      certInfo.signatureAlgorithm = sigType
        ? `${sigDigestMatch[1]} with ${sigType}`
        : sigDigestMatch[1];
    }
  }

  // === DATES (4 strategies) ===
  let rawNotBefore: string | null = null;
  let rawNotAfter: string | null = null;

  // 1. Standalone: "notBefore=Apr 20 08:35:05 2026 GMT"
  const nbStd = stdout.match(/notBefore\s*=\s*(.*)/i);
  const naStd = stdout.match(/notAfter\s*=\s*(.*)/i);
  if (nbStd) rawNotBefore = nbStd[1].trim();
  if (naStd) rawNotAfter = naStd[1].trim();

  // 2. Inline: "v:NotBefore: Apr 20 ...; NotAfter: Jul 13 ..."
  if (!rawNotBefore || !rawNotAfter) {
    const inline = stdout.match(/v:\s*NotBefore:\s*([^;]+);\s*NotAfter:\s*(.*)/i);
    if (inline) {
      if (!rawNotBefore) rawNotBefore = inline[1].trim();
      if (!rawNotAfter) rawNotAfter = inline[2].trim();
    }
  }

  // 3. Verbose: "Not Before: ..." / "Not After : ..."
  if (!rawNotBefore || !rawNotAfter) {
    const nbV = stdout.match(/Not\s+Before\s*:\s*(.*)/i);
    const naV = stdout.match(/Not\s+After\s*:\s*(.*)/i);
    if (nbV && !rawNotBefore) rawNotBefore = nbV[1].trim();
    if (naV && !rawNotAfter) rawNotAfter = naV[1].trim();
  }

  if (rawNotBefore) certInfo.validFrom = rawNotBefore;
  if (rawNotAfter) certInfo.validTo = rawNotAfter;

  // Calculate days remaining
  if (rawNotAfter) {
    const expiry = parseOpenSSLDate(rawNotAfter);
    if (expiry) {
      certInfo.daysRemaining = Math.floor(
        (expiry.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
      );
    }
  }

  // 4. Fallback: trust OpenSSL verification
  if (!certInfo.daysRemaining || certInfo.daysRemaining <= 0) {
    if (stdout.includes('Verify return code: 0 (ok)')) {
      certInfo.daysRemaining = certInfo.daysRemaining && certInfo.daysRemaining > 0
        ? certInfo.daysRemaining
        : 1;
    }
  }

  // === KEY SIZE (4 strategies) ===
  let detectedAlgo: string | null = null;
  let detectedBits: string | null = null;

  const pkeyMatch = stdout.match(/a:PKEY:\s*([\w-]+),\s*(\d+)\s*\(bit\)/i);
  if (pkeyMatch) {
    const raw = pkeyMatch[1].toLowerCase();
    detectedBits = pkeyMatch[2];
    if (raw.includes('ec')) detectedAlgo = 'ECDSA';
    else if (raw.includes('rsa')) detectedAlgo = 'RSA';
    else if (raw.includes('ed25519') || raw.includes('ed448')) detectedAlgo = 'EdDSA';
    else detectedAlgo = raw.toUpperCase();
  }

  const pubKeyMatch = stdout.match(/Server public key is (\d+) bit/i);
  if (pubKeyMatch && !detectedBits) detectedBits = pubKeyMatch[1];

  const sigTypeMatch = stdout.match(/Peer signature type:\s*(\w+)/i);
  if (sigTypeMatch && !detectedAlgo) {
    const sig = sigTypeMatch[1].toUpperCase();
    if (sig === 'ECDSA' || sig === 'EC') detectedAlgo = 'ECDSA';
    else if (sig === 'RSA' || sig === 'RSA-PSS') detectedAlgo = 'RSA';
    else if (sig === 'ED25519' || sig === 'ED448') detectedAlgo = 'EdDSA';
    else detectedAlgo = sig;
  }

  if (!detectedAlgo && detectedBits) {
    const bits = parseInt(detectedBits);
    detectedAlgo = bits <= 521 ? 'ECDSA' : 'RSA';
  }

  if (detectedAlgo && detectedBits) {
    certInfo.keySize = `${detectedAlgo} ${detectedBits}-bit`;
  }

  // === ENHANCED FIELDS ===

  // Signature type
  if (detectedAlgo) certInfo.signatureType = detectedAlgo;

  // Serial number
  const serialMatch = stdout.match(/serial\s*[:=]\s*([A-Fa-f0-9:]+)/i);
  if (serialMatch) certInfo.serialNumber = serialMatch[1].trim().toUpperCase();

  // Subject Alternative Names (SANs)
  const sanSection = stdout.match(/X509v3 Subject Alternative Name:\s*\n?\s*(.*)/i);
  if (sanSection) {
    certInfo.sans = sanSection[1]
      .split(',')
      .map(s => s.trim().replace(/^DNS:/i, ''))
      .filter(s => s.length > 0)
      .slice(0, 20);
  }
  if (!certInfo.sans || certInfo.sans.length === 0) {
    const cnMatch = certInfo.subject.match(/CN\s*=\s*([^\s,/]+)/i);
    if (cnMatch) certInfo.sans = [cnMatch[1]];
  }

  // Certificate chain depth
  const chainEntries = stdout.match(/^\s*\d+\s+s:/gm);
  certInfo.chainDepth = chainEntries ? chainEntries.length : 1;

  // OCSP stapling
  certInfo.ocspStapling = stdout.includes('OCSP response:') &&
    !stdout.includes('OCSP response: no response sent');

  // Protocol
  certInfo.protocol = result.tlsVersion || undefined;

  // Verification - handle multiple OpenSSL output formats
  certInfo.verified =
    stdout.includes('Verify return code: 0 (ok)') ||
    stdout.includes('Verification: OK') ||
    stdout.includes('verify return:0') ||
    (stdout.includes('Verify return code: 0') && !stdout.includes('error'));

  result.certificate = certInfo;
  result.rawOutput = stdout;

  console.log('[PARSER] Result:', {
    subject: certInfo.subject,
    issuer: certInfo.issuer,
    keySize: certInfo.keySize,
    sigAlgo: certInfo.signatureAlgorithm,
    daysRemaining: certInfo.daysRemaining,
    chainDepth: certInfo.chainDepth,
    sans: certInfo.sans?.length,
    verified: certInfo.verified,
  });

  return result;
}