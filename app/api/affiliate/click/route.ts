import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '../../../../utils/supabase';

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

    // Get IP from headers
    const ip = request.headers.get('x-forwarded-for') || 
               request.headers.get('x-real-ip') || 
               'unknown';

    const supabase = getSupabaseClient();
    if (!supabase) {
      return NextResponse.json(
        { error: 'Database not configured' },
        { status: 500 }
      );
    }

    // Record the click in Supabase
    const { error } = await supabase.from('clicks').insert({
      id: clickId,
      product_name: productName,
      network: network || 'none',
      page_slug: pageSlug || 'unknown',
      position: position || 'unknown',
      timestamp: new Date().toISOString(),
      user_agent: userAgent || 'unknown',
      referrer: referrer || '',
      ip_address: ip,
      clicked_at: new Date().toISOString(),
    });

    if (error) {
      console.error('Supabase insert error:', error);
      return NextResponse.json(
        { error: 'Failed to record click' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to record click:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
