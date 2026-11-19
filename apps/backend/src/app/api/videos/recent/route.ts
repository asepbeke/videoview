import { NextResponse } from 'next/server';
import { videoService } from '@/lib/services/videoService';

export async function GET() {
  try {
    const recent = videoService.getRecent(12);
    return NextResponse.json({
      success: true,
      data: recent
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch recent videos' },
      { status: 500 }
    );
  }
}
