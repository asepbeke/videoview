import { NextResponse } from 'next/server';
import { videoService } from '@/lib/services/videoService';

export async function GET() {
  try {
    const sources = videoService.getSources();
    return NextResponse.json({
      success: true,
      data: sources
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch sources' },
      { status: 500 }
    );
  }
}
