import { spawn } from 'child_process';
import { parseOpenSSLOutput } from './parser';
import { calculateScore } from '../utils/scoring';
import { ScanResult } from '@/types/scan';
import dns from 'dns/promises';

/**
 * PQC groups to probe.
 *
 * - `opensslName`:  what OpenSSL 3.2+ expects in `-groups`
 * - `displayName`:  what we show in the UI / store in supportedGroups
 *
 * OpenSSL uses lowercase + underscores internally.
 * Different versions may use slightly different names, so we try both
 * the standard IANA name AND the OpenSSL internal name.
 */
const PQC_PROBES = [
  { opensslNames: ['x25519_mlkem768',  'X25519MLKEM768'],         displayName: 'X25519MLKEM768' },
  { opensslNames: ['x25519_mlkem1024', 'X25519MLKEM1024'],        displayName: 'X25519MLKEM1024' },
  { opensslNames: ['secp256r1_mlkem768', 'SecP256r1MLKEM768'],    displayName: 'SecP256r1MLKEM768' },
  { opensslNames: ['secp384r1_mlkem1024', 'SecP384r1MLKEM1024'],  displayName: 'SecP384r1MLKEM1024' },
  { opensslNames: ['secp256r1_mlkem1024', 'SecP256r1MLKEM1024'],  displayName: 'SecP256r1MLKEM1024' },
  { opensslNames: ['x25519_kyber768',  'X25519Kyber768Draft00'],  displayName: 'X25519Kyber768Draft00' },
  { opensslNames: ['x25519_kyber1024', 'X25519Kyber1024Draft00'], displayName: 'X25519Kyber1024Draft00' },
  { opensslNames: ['mlkem768',  'MLKEM768'],                      displayName: 'MLKEM768' },
  { opensslNames: ['mlkem1024', 'MLKEM1024'],                     displayName: 'MLKEM1024' },
];

/**
 * Try a single OpenSSL group name.
 * Returns true if the server completed a TLS 1.3 handshake using that group.
 */
function tryGroup(domain: string, groupName: string): Promise<boolean> {
  return new Promise((resolve) => {
    const timeout = setTimeout(() => resolve(false), 6000);

    const proc = spawn('openssl', [
      's_client',
      '-connect', `${domain}:443`,
      '-tls1_3',
      '-groups', groupName,
      '-servername', domain,
    ]);

    let stdout = '';
    let stderr = '';

    proc.stdout.on('data', (d) => { stdout += d.toString(); });
    proc.stderr.on('data', (d) => { stderr += d.toString(); });

    proc.on('close', (code) => {
      clearTimeout(timeout);

      // ── Must have completed a TLS 1.3 handshake ──
      const handshakeOk = stdout.includes('New, TLSv1.3');
      if (!handshakeOk) { resolve(false); return; }

      // ── Check that OpenSSL didn't fall back to a classical group ──
      // If we asked for a PQC group and the server negotiated it,
      // "Server Temp Key" will contain the PQC/hybrid key info.
      // If it fell back to plain X25519/ECDH, the group wasn't really supported.
      const tempKey = stdout.match(/Server Temp Key:\s*(.+)/i)?.[1]?.trim() || '';
      const tempKeyLower = tempKey.toLowerCase().replace(/[\s_-]+/g, '');
      const groupLower = groupName.toLowerCase().replace(/[\s_-]+/g, '');

      // Direct: the negotiated temp key contains our PQC algorithm name
      const isPQCNegotiated =
        tempKeyLower.includes('mlkem') ||
        tempKeyLower.includes('kyber') ||
        tempKeyLower.includes(groupLower.substring(0, 10));

      // If temp key is purely classical (x25519, ecdh, etc.), it's a fallback → not supported
      const isClassicalOnly =
        !isPQCNegotiated &&
        (tempKeyLower.startsWith('x25519') || tempKeyLower.startsWith('ecdh') || tempKeyLower.startsWith('x448'));

      if (isClassicalOnly) {
        resolve(false);
        return;
      }

      // If we got a handshake and it's not classical-only, consider it supported
      resolve(true);
    });

    proc.on('error', () => {
      clearTimeout(timeout);
      resolve(false);
    });

    proc.stdin.write('Q\n');
    proc.stdin.end();
  });
}

/**
 * Probe a single PQC entry — tries each OpenSSL name variant until one works.
 */
async function probeEntry(domain: string, entry: typeof PQC_PROBES[0]): Promise<boolean> {
  for (const name of entry.opensslNames) {
    const ok = await tryGroup(domain, name);
    if (ok) return true;
  }
  return false;
}

/**
 * Probe all PQC groups in parallel.
 */
async function probeAllPQCGroups(domain: string): Promise<string[]> {
  try {
    const results = await Promise.all(
      PQC_PROBES.map(async (entry) => {
        const supported = await probeEntry(domain, entry);
        console.log(`  🔬 ${entry.displayName}: ${supported ? '✅ Supported' : '❌ Not supported'}`);
        return { displayName: entry.displayName, supported };
      })
    );
    return results.filter(r => r.supported).map(r => r.displayName);
  } catch (err) {
    console.error('PQC group probing failed:', err);
    return [];
  }
}

// ─────────────────────────────────────────────────────
// Main scanner
// ─────────────────────────────────────────────────────

export async function scanDomain(domain: string): Promise<ScanResult> {
  // Simulation mode for testing without Docker/OpenSSL 3.5
  if (domain === 'pqc-test.com') {
    return {
      domain,
      success: true,
      pqcSupported: true,
      hybridSupported: true,
      supportedGroups: ['X25519MLKEM768', 'MLKEM1024'],
      primaryPqcAlgorithm: 'X25519MLKEM768',
      tlsVersion: 'TLSv1.3',
      cipher: 'TLS_AES_256_GCM_SHA384',
      ipAddress: '127.0.0.1',
      certificate: {
        issuer: 'SuperQ PQC Test CA',
        subject: 'pqc-test.com',
        validFrom: 'Jan 1 00:00:00 2024 GMT',
        validTo: 'Jan 1 00:00:00 2030 GMT',
        daysRemaining: 2000,
        keySize: 'ECDSA 256-bit',
      },
      score: 95,
      risk: 'Low',
      keyExchangeType: 'hybrid-pq',
      pqAlgorithm: 'mlkem768',
      classicalAlgorithm: 'x25519',
      rawOutput: 'Simulation: IETF Hybrid PQC Handshake (X25519 + ML-KEM-768)',
    };
  }

  // ─── Step 1: DNS resolve ───
  let resolvedIp: string | undefined;
  try {
    const lookup = await dns.lookup(domain);
    resolvedIp = lookup.address;
  } catch {}

  // ─── Step 2: Base TLS scan ───
  const baseResult = await runBaseScan(domain);

  // ─── Step 3: Probe PQC groups ───
  console.log(`\n🧪 Probing PQC groups for ${domain}...`);
  const supportedPQCGroups = await probeAllPQCGroups(domain);
  console.log(`✅ PQC probe complete: ${supportedPQCGroups.length} group(s) supported\n`);

  // ─── Step 4: Merge ───
  const allGroups = [...new Set([
    ...(baseResult.supportedGroups || []),
    ...supportedPQCGroups,
  ])];

  const pqcSupported = supportedPQCGroups.length > 0;
  const hybridGroups = supportedPQCGroups.filter(g => {
    const lower = g.toLowerCase();
    return lower.includes('x25519') || lower.includes('secp') || lower.includes('p256') || lower.includes('p384');
  });

  const mergedResult: Partial<ScanResult> = {
    ...baseResult,
    supportedGroups: allGroups,
    pqcSupported,
    hybridSupported: hybridGroups.length > 0,
    primaryPqcAlgorithm: supportedPQCGroups[0] || undefined,
    ipAddress: baseResult.ipAddress || resolvedIp,
  };

  if (pqcSupported) {
    mergedResult.keyExchangeType = hybridGroups.length > 0 ? 'hybrid-pq' : 'pure-pq';
  }

  // ─── Step 5: Score ───
  const scored = calculateScore(mergedResult);

  return {
    ...mergedResult,
    ...scored,
    domain,
    success: true,
  } as ScanResult;
}

// ─────────────────────────────────────────────────────
// Base TLS scan (default negotiation)
// ─────────────────────────────────────────────────────

/**
 * Run a single OpenSSL s_client connection.
 */
function runSingleScan(domain: string, forceTLS13: boolean): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    const timeout = setTimeout(() => {
      resolve({ stdout: '', stderr: 'Scan timed out after 15 seconds' });
    }, 15000);

    const args = [
      's_client',
      '-connect', `${domain}:443`,
      '-servername', domain,
      '-alpn', 'h3,h2,http/1.1',
    ];
    if (forceTLS13) args.push('-tls1_3');

    const proc = spawn('openssl', args);

    let stdout = '';
    let stderr = '';

    proc.stdout.on('data', (d) => { stdout += d.toString(); });
    proc.stderr.on('data', (d) => { stderr += d.toString(); });

    proc.on('close', () => {
      clearTimeout(timeout);
      resolve({ stdout, stderr });
    });

    proc.on('error', (err: any) => {
      clearTimeout(timeout);
      resolve({
        stdout: '',
        stderr: err.code === 'ENOENT'
          ? 'OpenSSL binary not found. Please install OpenSSL and ensure it is in your PATH.'
          : `OpenSSL execution failed: ${err.message}`,
      });
    });

    proc.stdin.write('Q\n');
    proc.stdin.end();
  });
}

/**
 * Check if OpenSSL output represents a successful handshake.
 * "Cipher is (NONE)" or "no peer certificate" means the handshake FAILED.
 */
function isHandshakeSuccessful(stdout: string): boolean {
  if (stdout.includes('Cipher is (NONE)')) return false;
  if (stdout.includes('no peer certificate')) return false;
  if (!stdout.includes('Cipher is') && !stdout.includes('Protocol: TLS')) return false;
  return true;
}

/**
 * Run the base TLS scan with automatic TLS 1.2 fallback.
 */
async function runBaseScan(domain: string): Promise<Partial<ScanResult>> {
  // Attempt 1: Try TLS 1.3 first
  let scan = await runSingleScan(domain, true);

  // Attempt 2: If TLS 1.3 failed, retry without forcing it (allows TLS 1.2)
  if (!isHandshakeSuccessful(scan.stdout)) {
    console.log(`⚠️ TLS 1.3 handshake failed for ${domain}, retrying with TLS 1.2 fallback...`);
    scan = await runSingleScan(domain, false);
  }

  if (isHandshakeSuccessful(scan.stdout)) {
    // OpenSSL writes some info (verification, connect) to stderr
    // Merge both streams so the parser can extract all fields
    const fullOutput = scan.stdout + '\n' + scan.stderr;
    return parseOpenSSLOutput(fullOutput, domain);
  }

  return {
    domain,
    success: false,
    pqcSupported: false,
    hybridSupported: false,
    supportedGroups: [],
    score: 0,
    risk: 'High' as const,
    error: scan.stderr.split('\n')[0] || 'Failed to establish TLS connection',
    rawOutput: scan.stdout || scan.stderr,
  };
}
