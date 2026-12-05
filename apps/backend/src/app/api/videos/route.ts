import { NextRequest, NextResponse } from 'next/server';
import { videoService } from '@/lib/services/videoService';
import { videoQuerySchema } from '@/lib/validators/video';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const queryObj = {
      page: searchParams.get('page') || 1,
      limit: searchParams.get('limit') || 24,
      search: searchParams.get('search') || '',
      category: searchParams.get('category') || '',
      source: searchParams.get('source') || '',
      sort: searchParams.get('sort') || 'page_desc',
      order: searchParams.get('order') || undefined
    };

    const parsed = videoQuerySchema.safeParse(queryObj);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid query parameters',
          details: parsed.error.format()
        },
        { status: 400 }
      );
    }

    const result = videoService.getVideos(parsed.data);
    return NextResponse.json({
      success: true,
      data: result.data,
      pagination: result.pagination
    });
  } catch (error: any) {
    console.error('API Error in /api/videos:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch videos'
      },
      { status: 500 }
    );
  }
}
