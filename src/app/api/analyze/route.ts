import { NextRequest, NextResponse } from 'next/server';
import { performDeepPQCAnalysis } from '@/lib/scanner/ai-analyzer';

export const runtime = 'nodejs';

/**
 * Endpoint for deep AI-driven PQC analysis.
 * Expects a POST body with { target: string, scanData?: Partial<ScanResult> }
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { target, scanData, type } = body;

    if (!target) {
      return NextResponse.json(
        { success: false, error: 'Target URL or domain is required' },
        { status: 400 }
      );
    }

    // Check for OpenAI API Key
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { success: false, error: 'OpenAI API Key is not configured on the server' },
        { status: 501 }
      );
    }

    const result = await performDeepPQCAnalysis(target, scanData, type || 'web2');

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Deep Analysis API Error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Internal server error during analysis' 
      },
      { status: 500 }
    );
  }
}
