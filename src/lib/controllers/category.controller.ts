
import { NextRequest } from 'next/server';
import { categoryService } from '../services/category.service';
import { errorHandler, successResponse } from '../utils/api-utils';

export const getCategoryBySlug = async (slug: string) => {
    try {
        const category = await categoryService.getBySlug(slug);
        if (!category) {
            return errorHandler(new Error('Categoría no encontrada'), 404);
        }
        return successResponse(category);
    } catch (error) {
        return errorHandler(error);
    }
};
