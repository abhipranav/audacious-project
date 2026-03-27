import { NextRequest, NextResponse } from 'next/server';
import { recordClick } from '../../../../utils/analytics';

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const { clickId, productName, network, pageSlug, position, userAgent, referrer } = body;

    // Validate required fields
    if (!clickId || !productName) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get IP from headers (NextRequest doesn't have .ip property directly)
    const ip = request.headers.get('x-forwarded-for') || 
               request.headers.get('x-real-ip') || 
               'unknown';

    // Record the click
    await recordClick({
      clickId,
      productName,
      network: network || 'none',
      pageSlug: pageSlug || 'unknown',
      position: position || 'unknown',
      timestamp: new Date().toISOString(),
      userAgent: userAgent || 'unknown',
      referrer: referrer || '',
      ip,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to record click:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
