export interface CertificateInfo {
  issuer: string;
  subject: string;
  validFrom: string;
  validTo: string;
  keySize?: string;
  signatureHash?: string;
  signatureAlgorithm?: string;
  daysRemaining?: number;
  // Enhanced fields
  serialNumber?: string;
  sans?: string[];           // Subject Alternative Names
  chainDepth?: number;       // Number of certs in chain
  ocspStapling?: boolean;
  signatureType?: string;    // ECDSA, RSA, etc.
  protocol?: string;         // TLSv1.2, TLSv1.3
  verified?: boolean;        // OpenSSL verification passed
}

export interface ScoreItem {
  label: string;
  score: number;
  maxScore: number;
  category: string;
  description: string;
}

export interface ScanResult {
  domain: string;
  success: boolean;
  ipAddress?: string;
  tlsVersion?: string;
  cipher?: string;
  pqcSupported: boolean;
  hybridSupported: boolean;
  supportedGroups: string[];
  primaryPqcAlgorithm?: string;
  certificate?: CertificateInfo;
  score: number;
  risk: 'Low' | 'Medium' | 'High';
  scoreItems?: ScoreItem[];
  recommendations?: string[];
  rawOutput?: string;
  error?: string;
  keyExchangeType?: string;
  isExperimental?: boolean;
  pqAlgorithm?: string;
  classicalAlgorithm?: string;
  alpnProtocol?: string;
  compliance?: { label: string; status: string }[];
}

export interface DeepAnalysisResult {
  readinessScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  detailedAnalysis: string;
}
