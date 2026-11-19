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
      return NextResponse.json({ success: false, error: 'Invalid ID' }, { status: 400 });
    }

    const related = videoService.getRelatedVideos(parsedId.data, 8);
    return NextResponse.json({
      success: true,
      data: related
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch related videos' },
      { status: 500 }
    );
  }
}
