import { NextResponse } from 'next/server';
import { videoService } from '@/lib/services/videoService';

export async function GET() {
  try {
    const featured = videoService.getFeatured(6);
    return NextResponse.json(
      {
        success: true,
        data: featured
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120'
        }
      }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch featured videos' },
      { status: 500 }
    );
  }
}
