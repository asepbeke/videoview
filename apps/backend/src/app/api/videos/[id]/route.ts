import { NextRequest, NextResponse } from 'next/server';
import { videoService } from '@/lib/services/videoService';
import { idParamSchema } from '@/lib/validators/video';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const parsedId = idParamSchema.safeParse(resolvedParams.id);

    if (!parsedId.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid video ID parameter' },
        { status: 400 }
      );
    }

    const video = videoService.getVideoById(parsedId.data);
    if (!video) {
      return NextResponse.json(
        { success: false, error: 'Video not found' },
        { status: 404 }
      );
    }

    const related = videoService.getRelatedVideos(parsedId.data, 8, video);

    return NextResponse.json({
      success: true,
      data: {
        video,
        related
      }
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch video details' },
      { status: 500 }
    );
  }
}
