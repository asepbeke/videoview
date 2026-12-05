import { NextResponse } from 'next/server';
import { videoService } from '@/lib/services/videoService';

export async function GET() {
  try {
    const recent = videoService.getRecent(12);
    return NextResponse.json(
      {
        success: true,
        data: recent
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120'
        }
      }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch recent videos' },
      { status: 500 }
    );
  }
}
