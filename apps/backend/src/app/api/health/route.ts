import { NextResponse } from 'next/server';
import { videoService } from '@/lib/services/videoService';

export async function GET() {
  try {
    const health = videoService.getHealth();
    return NextResponse.json({
      success: true,
      data: health
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Database health check failed'
      },
      { status: 500 }
    );
  }
}
