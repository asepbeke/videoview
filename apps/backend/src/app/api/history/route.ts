import { NextRequest, NextResponse } from 'next/server';
import { videoService } from '@/lib/services/videoService';
import { historyBodySchema } from '@/lib/validators/video';

export async function GET() {
  return NextResponse.json({
    success: true,
    data: [],
    message: 'Playback history managed client-side via LocalStorage'
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = historyBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid videoId', details: parsed.error.format() },
        { status: 400 }
      );
    }

    const video = videoService.getVideoById(parsed.data.videoId);
    if (!video) {
      return NextResponse.json({ success: false, error: 'Video not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: {
        ...video,
        progressSeconds: parsed.data.progressSeconds || 0,
        recordedAt: new Date().toISOString()
      }
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
