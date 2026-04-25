import { NextRequest, NextResponse } from 'next/server';
import { searchComparisons } from '../../../utils/supabase';

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q');

  if (!query) {
    return NextResponse.json({ comparisons: [] });
  }

  try {
    const comparisons = await searchComparisons(query);
    return NextResponse.json({ comparisons });
  } catch (error) {
    console.error('Search API error:', error);
    return NextResponse.json(
      { error: 'Search failed' },
      { status: 500 }
    );
  }
}
