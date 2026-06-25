/**
 * RFC-aware / future-proof TLS PQC group detection
 *
 * Features:
 * - Detects:
 *    - classical
 *    - pure PQ
 *    - hybrid PQ
 *    - experimental / unknown PQ
 * - Optimized for high-performance packet inspection
 * - OpenSSL / BoringSSL / OQS naming compatibility
 * - Future-proof normalization
 * - RFC + IETF draft friendly
 * - Zero dynamic regex allocation
 * - Suitable for DPI / TLS telemetry pipelines
 */

export enum KeyExchangeType {
  CLASSICAL = 'classical',
  PURE_PQ = 'pure-pq',
  HYBRID_PQ = 'hybrid-pq',
  UNKNOWN_EXPERIMENTAL = 'unknown-experimental',
}

export interface PQCDetectionResult {
  type: KeyExchangeType;

  isPQC: boolean;
  isHybrid: boolean;
  isClassical: boolean;
  isExperimental: boolean;

  pqAlgorithm?: string;
  classicalAlgorithm?: string;

  normalizedGroup: string;
}

/**
 * Known classical groups
 * RFC 8446 + common implementations
 */
const CLASSICAL_GROUPS = new Set([
  'x25519',
  'x448',

  'secp256r1',
  'secp384r1',
  'secp521r1',

  'prime256v1',

  'p256',
  'p384',
  'p521',
]);

/**
 * Known PQ algorithms
 * Extend as standards evolve.
 */
const PQ_ALGORITHMS = [
  'mlkem',
  'kyber',
  'frodo',
  'frodo640',
  'frodo976',
  'frodo1344',
  'bike',
  'hqc',
  'ntru',
  'saber',
  'firesaber',
  'lightsaber',
  'mceliece',
  'classicmceliece',
] as const;

/**
 * Experimental markers commonly seen in:
 * - IETF drafts
 * - OQS forks
 * - test providers
 */
const EXPERIMENTAL_MARKERS = [
  'draft',
  'experimental',
  'test',
  'temp',
  'oqs',
] as const;

/**
 * Fast normalization:
 * - lowercase
 * - remove separators
 * - remove spaces
 *
 * Examples:
 *   X25519MLKEM768Draft00
 *   x25519_mlkem768
 *   x25519-ml-kem-768
 *
 * =>
 *   x25519mlkem768draft00
 */
function normalizeGroup(group: string): string {
  return group
    .trim()
    .toLowerCase()
    .replace(/[\s_\-]+/g, '');
}

/**
 * Fast substring matcher
 */
function findFirstMatch(
  input: string,
  candidates: readonly string[],
): string | undefined {
  for (const candidate of candidates) {
    if (input.includes(candidate)) {
      return candidate;
    }
  }

  return undefined;
}

/**
 * Detect classical component
 */
function detectClassical(
  normalized: string,
): string | undefined {
  for (const group of CLASSICAL_GROUPS) {
    if (normalized.includes(group)) {
      return group;
    }
  }

  return undefined;
}

/**
 * Detect PQ algorithm
 */
function detectPQ(
  normalized: string,
): string | undefined {
  return findFirstMatch(normalized, PQ_ALGORITHMS);
}

/**
 * Detect experimental markers
 */
function isExperimental(
  normalized: string,
): boolean {
  for (const marker of EXPERIMENTAL_MARKERS) {
    if (normalized.includes(marker)) {
      return true;
    }
  }

  return false;
}

/**
 * Main detector
 */
export function detectPQC(
  group: string,
): PQCDetectionResult {
  if (!group || typeof group !== 'string') {
    return {
      type: KeyExchangeType.CLASSICAL,

      isPQC: false,
      isHybrid: false,
      isClassical: false,
      isExperimental: false,

      normalizedGroup: '',
    };
  }

  const normalized = normalizeGroup(group);

  const pqAlgorithm = detectPQ(normalized);
  const classicalAlgorithm = detectClassical(normalized);

  const pqDetected = Boolean(pqAlgorithm);
  const classicalDetected = Boolean(classicalAlgorithm);
  const experimental = isExperimental(normalized);

  let type: KeyExchangeType;

  if (pqDetected && classicalDetected) {
    type = KeyExchangeType.HYBRID_PQ;
  } else if (pqDetected) {
    type = KeyExchangeType.PURE_PQ;
  } else if (experimental) {
    type = KeyExchangeType.UNKNOWN_EXPERIMENTAL;
  } else {
    type = KeyExchangeType.CLASSICAL;
  }

  return {
    type,

    isPQC: pqDetected,
    isHybrid: type === KeyExchangeType.HYBRID_PQ,
    isClassical: type === KeyExchangeType.CLASSICAL,
    isExperimental: experimental,

    pqAlgorithm,
    classicalAlgorithm,

    normalizedGroup: normalized,
  };
}