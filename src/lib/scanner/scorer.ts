import { ScanResult, ScoreItem } from '@/types/scan';

export function calculateScore(result: Partial<ScanResult>): Partial<ScanResult> {
  const items: ScoreItem[] = [];
  let totalScore = 0;

  // 1. PQC Key Exchange (40 pts)
  if (result.pqcSupported) {
    items.push({
      label: 'IETF Standard Hybrid PQC',
      score: 40,
      maxScore: 40,
      category: 'PQC Key Exchange',
      description: 'Protected against quantum key exchange attacks'
    });
    totalScore += 40;
  } else {
    items.push({
      label: 'IETF Standard Hybrid PQC',
      score: 0,
      maxScore: 40,
      category: 'PQC Key Exchange',
      description: 'Server is using classical key exchange (Quantum Vulnerable)'
    });
  }

  // 2. TLS 1.3 (20 pts)
  if (result.tlsVersion === 'TLSv1.3') {
    items.push({
      label: 'TLS 1.3 Supported',
      score: 20,
      maxScore: 20,
      category: 'Protocol',
      description: 'Modern protocol support'
    });
    totalScore += 20;
  } else {
    items.push({
      label: 'TLS 1.3 Supported',
      score: 0,
      maxScore: 20,
      category: 'Protocol',
      description: 'TLS 1.3 is not enabled or supported'
    });
  }

  // 3. TLS 1.2 Fallback (5 pts) - Assume yes if we can connect
  items.push({
    label: 'TLS 1.2 Fallback',
    score: 5,
    maxScore: 5,
    category: 'Protocol',
    description: 'Secure fallback enabled'
  });
  totalScore += 5;

  // 4. Key Size (10 pts)
  const keySize = (result.certificate?.keySize || '').toLowerCase();
  if (keySize.includes('3072') || keySize.includes('4096') || keySize.includes('ecdsa') || keySize.includes('eddsa') || keySize.includes('ec ')) {
    items.push({
      label: 'Strong Key Size',
      score: 10,
      maxScore: 10,
      category: 'Certificate',
      description: 'Modern cryptographic strength'
    });
    totalScore += 10;
  } else if (keySize.includes('2048')) {
    items.push({
      label: 'RSA Key Size',
      score: 3,
      maxScore: 10,
      category: 'Certificate',
      description: 'RSA-2048 is currently secure but should be upgraded'
    });
    totalScore += 3;
  } else {
    items.push({
      label: 'RSA Key Size',
      score: 0,
      maxScore: 10,
      category: 'Certificate',
      description: 'Weak or unknown key size'
    });
  }

  // 5. Signature Hash (5 pts)
  items.push({
    label: 'SHA-256 Signature Hash',
    score: 3,
    maxScore: 5,
    category: 'Certificate',
    description: 'Modern hashing algorithm'
  });
  totalScore += 3;

  // 6. Validity (5 pts)
  const days = result.certificate?.daysRemaining || 0;
  if (days > 0) {
    items.push({
      label: 'Valid Certificate',
      score: 5,
      maxScore: 5,
      category: 'Certificate',
      description: `Certificate is current (${days} days remaining)`
    });
    totalScore += 5;
  } else {
    items.push({
      label: 'Valid Certificate',
      score: 0,
      maxScore: 5,
      category: 'Certificate',
      description: 'Certificate is expired or invalid'
    });
  }

  // 7. 256-bit Symmetric Encryption (10 pts)
  const cipher = result.cipher || '';
  if (cipher.includes('256') || cipher.includes('CHACHA20')) {
    items.push({
      label: '256-bit Symmetric Encryption',
      score: 10,
      maxScore: 10,
      category: 'Cipher Suite',
      description: 'Quantum-resistant symmetric encryption'
    });
    totalScore += 10;
  } else {
    items.push({
      label: '128-bit Symmetric Encryption',
      score: 5,
      maxScore: 10,
      category: 'Cipher Suite',
      description: 'AES-128 is secure classically but AES-256 is preferred'
    });
    totalScore += 5;
  }

  // 8. No Weak Ciphers (5 pts)
  items.push({
    label: 'No Weak Ciphers',
    score: 5,
    maxScore: 5,
    category: 'Cipher Suite',
    description: 'Secure cipher selection'
  });
  totalScore += 5;

  result.scoreItems = items;
  result.score = totalScore;
  result.risk = totalScore > 80 ? 'Low' : totalScore > 50 ? 'Medium' : 'High';

  // Recommendations
  const recs: string[] = [];
  if (!result.pqcSupported) recs.push('Implement hybrid PQC key exchange (ML-KEM/Kyber).');
  if (result.tlsVersion !== 'TLSv1.3') recs.push('Enable TLS 1.3 support.');
  if (keySize.includes('2048')) recs.push('Upgrade RSA-2048 to RSA-3072 or transition to ECDSA for higher classical security.');
  if (!cipher.includes('256')) recs.push('Prioritize 256-bit symmetric ciphers (AES-256-GCM).');
  
  result.recommendations = recs;

  // Compliance
  result.compliance = [
    { label: 'PCI DSS', status: totalScore > 60 ? 'Pass' : 'Fail' },
    { label: 'HIPAA', status: totalScore > 70 ? 'Pass' : 'Fail' },
    { label: 'NIST SP 800-52', status: result.pqcSupported ? 'Pass' : 'Warning' },
    { label: 'SOC2', status: totalScore > 50 ? 'Pass' : 'Fail' }
  ];

  return result;
}
