import axios from 'axios';
import { validateTargetUrl, extractWebContext } from './web-utils';
import { ScanResult } from '@/types/scan';

/**
 * Performs a deep PQC readiness analysis using OpenAI GPT-4o.
 * Combines technical scan data with website content analysis.
 * No database connection required.
 */
export async function performDeepPQCAnalysis(target: string, scanData?: Partial<ScanResult>, type: 'web2' | 'web3' | 'protocol' = 'web2') {
  try {
    // 1. Validate URL to prevent SSRF
    const validation = validateTargetUrl(target);
    if (!validation.isValid) {
      throw new Error(validation.error || 'Invalid target URL');
    }

    let pqcIndicators = '';
    let webSnippet = '';

    // 2. Passive Analysis: Fetch Website Content
    try {
      // Use a shorter timeout for the web fetch
      const response = await axios.get(target, { 
        headers: { 'User-Agent': 'SuperQ-PQC-Analyzer/1.0' },
        timeout: 8000 
      });

      if (response.data) {
        const { pqcFeatures, truncatedContent } = extractWebContext(response.data);
        webSnippet = truncatedContent;
        pqcIndicators = pqcFeatures.length > 0 
          ? pqcFeatures.map(f => `• ${f}`).join('\n') 
          : 'No specific PQC implementation indicators found in HTML metadata.';
      }
    } catch (e: any) {
      console.log(`Passive web fetch skipped or failed for ${target}: ${e.message}`);
      pqcIndicators = 'Could not fetch website content for passive analysis.';
    }

    // 3. Prepare technical context from previous scan (if available)
    const technicalContext = scanData ? `
Technical TLS Scan Data:
- TLS Version: ${scanData.tlsVersion || 'Unknown'}
- Cipher Suite: ${scanData.cipher || 'Unknown'}
- PQC Handshake Supported: ${scanData.pqcSupported ? 'YES' : 'NO'}
- Hybrid PQC Groups: ${scanData.supportedGroups?.join(', ') || 'None'}
- Rule-based Security Score: ${scanData.score || 0}/100
- Risk Level: ${scanData.risk || 'Unknown'}
` : 'No technical TLS scan data available for this target.';

    // 4. Construct AI Prompts
    const systemPrompt = `You are the world's leading expert in Post-Quantum Cryptography (PQC) and network security.
Your task is to provide a comprehensive PQC readiness assessment for a given target.
You must analyze both technical TLS configuration data and visible web implementation indicators.

SCORING GUIDELINES:
- Active PQC handshake support (Kyber/ML-KEM): 85-95 score, "low" risk.
- PQC meta tags/content but no handshake: 60-80 score, "medium" risk.
- Standard modern crypto (TLS 1.3/AES-256) only: 40-60 score, "high" risk.
- Weak/Legacy crypto: 0-40 score, "critical" risk.

Analysis Focus:
- Type: ${type}
${type === 'web3' ? '- Focus on blockchain consensus, smart contract signatures, and cross-chain bridge security.' : ''}
${type === 'protocol' ? '- Focus on network layer security, handshake protocols, and long-term data durability.' : ''}

IMPORTANT: You MUST respond with ONLY a valid JSON object. Do not include any text before or after the JSON.`;

    const userPrompt = `
Analyze the PQC readiness for: ${target}

${technicalContext}

Detected HTML PQC Indicators:
${pqcIndicators}

Relevant Web Content Snippet:
${webSnippet || 'N/A'}

Format your response exactly as this JSON structure:
{
  "readinessScore": <number 0-100>,
  "riskLevel": "low" | "medium" | "high" | "critical",
  "strengths": ["string", ...],
  "weaknesses": ["string", ...],
  "recommendations": ["string", ...],
  "detailedAnalysis": "string (markdown supported)"
}`;

    // 5. Call OpenAI API
    const aiResponse = await axios.post('https://api.openai.com/v1/chat/completions', {
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.2,
      max_tokens: 2000
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 45000
    });

    const result = JSON.parse(aiResponse.data.choices[0].message.content);

    // Final normalization
    return {
      success: true,
      target,
      analysis: result,
      timestamp: new Date().toISOString()
    };

  } catch (error: any) {
    console.error('Deep PQC Analysis Error:', error.message);
    throw new Error(error.response?.data?.error?.message || error.message || 'PQC Analysis failed');
  }
}
