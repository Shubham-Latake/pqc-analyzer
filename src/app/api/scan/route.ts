import { NextRequest, NextResponse } from 'next/server';
import { isValidDomain } from '@/lib/scanner/validator';
import { scanDomain } from '@/lib/scanner/openssl';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { domain } = body;

    if (!domain || typeof domain !== 'string' || !isValidDomain(domain)) {
      return NextResponse.json(
        { success: false, error: 'Invalid domain name provided' },
        { status: 400 }
      );
    }

    const result = await scanDomain(domain);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Scan API Error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error during scan execution' },
      { status: 500 }
    );
  }
}
