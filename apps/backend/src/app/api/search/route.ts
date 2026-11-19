import { NextRequest, NextResponse } from 'next/server';
import { videoService } from '@/lib/services/videoService';
import { searchQuerySchema } from '@/lib/validators/video';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q') || '';

    const parsed = searchQuerySchema.safeParse({ q });
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Query parameter q is required' },
        { status: 400 }
      );
    }

    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '24', 10);

    const result = videoService.getVideos({
      page,
      limit,
      search: parsed.data.q
    });

    return NextResponse.json({
      success: true,
      data: result.data,
      pagination: result.pagination
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Search execution failed' },
      { status: 500 }
    );
  }
}
