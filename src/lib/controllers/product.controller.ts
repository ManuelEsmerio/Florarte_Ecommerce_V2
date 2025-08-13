

import { NextRequest } from 'next/server';
import { productService } from '../services/product.service';
import { z } from 'zod';
import { errorHandler, successResponse } from '../utils/api-utils';
import { getDecodedToken, DecodedToken, isAdmin } from '@/lib/utils/auth';
import slugify from 'slugify';

// Schema for creating/updating a product.
const productSchema = z.object({
  name: z.string().min(3, 'El nombre es requerido'),
  price: z.coerce.number().positive('El precio debe ser un número positivo.'),
  category_id: z.coerce.number({ required_error: 'Debes seleccionar una categoría.'}).positive('Debes seleccionar una categoría.'),
  status: z.enum(['publicado', 'oculto', 'borrador'], { required_error: 'Debes seleccionar un estado.'}),
  stock: z.coerce.number().int().min(0, 'El stock no puede ser negativo.'),
  slug: z.string().optional(),
  code: z.string().optional(),
  sale_price: z.union([z.coerce.number().positive(), z.literal('')]).optional().nullable(),
  description: z.string().optional().nullable(),
  dimensions: z.string().optional().nullable(),
  includes: z.string().optional().nullable(),
  care: z.string().optional().nullable(),
  tags: z.array(z.string()).optional(),
  image: z.string().optional(),
  images: z.array(z.object({ 
    src: z.string(), 
    alt: z.string(), 
    is_primary: z.union([z.boolean(), z.number()]).transform(val => !!val) // Accept boolean or number
  })).optional(),
  color_description: z.string().optional().nullable(),
  quantity_description: z.string().optional().nullable(),
});


export const getProductsBySlugs = async (slugs: string) => {
    try {
        const products = await productService.getBySlug(slugs);
        return successResponse(products);
    } catch (error) {
        return errorHandler(error);
    }
};

export const getProducts = async (req: NextRequest) => {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category') || undefined;
    const limitParam = searchParams.get('limit');
    const limit = limitParam ? Number(limitParam) : undefined;
    const slugsParam = searchParams.get('slugs');
    const name = searchParams.get('name') || undefined;
    const tagsParam = searchParams.get('tags');
    const slugs = slugsParam ? slugsParam.split(',') : undefined;
    const tags = tagsParam ? tagsParam.split(',') : undefined;
    const isComplement = searchParams.get('is_complement') === 'true';
    const isSecondary = searchParams.get('is_secondary') === 'true';
    const fetchAll = searchParams.get('all') === 'true';

    const isRequestFromAdmin = await isAdmin(req);

    if (isRequestFromAdmin && fetchAll) {
      const products = await productService.getAllForAdmin();
      return successResponse(products);
    }
    
    const publicProducts = await productService.getAllPublic({ 
      category, 
      limit, 
      name, 
      slugs, 
      is_complement: isComplement,
      is_secondary: isSecondary 
    });
    return successResponse(publicProducts);

  } catch (error) {
    return errorHandler(error);
  }
};


export const getProductBySlug = async (slug: string, decodedToken: DecodedToken | null) => {
    try {
        const isRequestFromAdmin = !!decodedToken && decodedToken.role === 'admin';
        const product = await productService.getBySlug(slug, isRequestFromAdmin);
        if (!product) {
            return new Response(JSON.stringify({ message: 'Producto no encontrado' }), { status: 404 });
        }
        return successResponse(product);
    } catch (error) {
        return errorHandler(error);
    }
};

export const createProduct = async (req: NextRequest) => {
  try {
    const decodedToken = await getDecodedToken(req);
    if (!decodedToken || !decodedToken.dbId) {
        return errorHandler(new Error('No autorizado'), 401);
    }
    const body = await req.json();
    const validation = productSchema.safeParse(body);
    if (!validation.success) {
      return errorHandler(validation.error, 400);
    }
    
    // Generate slug here
    const slug = slugify(validation.data.name, { lower: true, strict: true });
    const dataWithSlug = { ...validation.data, slug };

    const newProduct = await productService.create(dataWithSlug, decodedToken.dbId);
    return successResponse(newProduct, 201);
  } catch (error) {
    return errorHandler(error);
  }
};

export const updateProduct = async (slug: string, req: NextRequest) => {
    try {
        const decodedToken = await getDecodedToken(req);
        if (!decodedToken || !decodedToken.dbId) {
            return errorHandler(new Error('No autorizado'), 401);
        }
        const body = await req.json();
        const validation = productSchema.partial().safeParse(body);
        if (!validation.success) {
            return errorHandler(validation.error, 400);
        }
        
        let dataWithSlug = validation.data;
        if (validation.data.name) {
            const newSlug = slugify(validation.data.name, { lower: true, strict: true });
            dataWithSlug = { ...dataWithSlug, slug: newSlug };
        }

        const updatedProduct = await productService.update(slug, dataWithSlug, decodedToken.dbId);
        if (!updatedProduct) {
             return new Response(JSON.stringify({ message: 'Producto no encontrado' }), { status: 404 });
        }
        return successResponse(updatedProduct);
    } catch (error) {
        return errorHandler(error);
    }
};

export const deleteProduct = async (slug: string, req: NextRequest) => {
    try {
      const decodedToken = await getDecodedToken(req);
      if (!decodedToken || !decodedToken.dbId) {
        return errorHandler(new Error('No autorizado'), 401);
      }
        const success = await productService.delete(slug, decodedToken.dbId);
        if (!success) {
             return new Response(JSON.stringify({ message: 'Producto no encontrado' }), { status: 404 });
        }
        return new Response(null, { status: 204 });
    } catch (error) {
        return errorHandler(error);
    }
}
