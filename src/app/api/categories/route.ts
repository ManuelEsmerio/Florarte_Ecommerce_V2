
import { NextRequest } from 'next/server';
import { successResponse, errorHandler } from '@/lib/utils/api-utils';
import { categoryService } from '@/lib/services/category.service';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const isPrimaryParam = searchParams.get('is_primary');

    const options: { is_primary?: boolean } = {};
    if (isPrimaryParam !== null) {
      options.is_primary = isPrimaryParam === 'true';
    }

    const categories = await categoryService.getAll(options);
    return successResponse(categories);
  } catch (error) {
    return errorHandler(error);
  }
}
