
'use client';

import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, rectSortingStrategy } from '@dnd-kit/sortable';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Product, ProductCategory } from '@/lib/product-data';
import { DollarSign, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { useAuth } from '@/context/AuthContext';
import { SortableItem } from '@/components/SortableItem';

const productSchema = z.object({
  id: z.number().optional(),
  code: z.string().optional(),
  name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
  slug: z.string().optional(),
  description: z.string().optional(),
  price: z.coerce.number().positive('El precio debe ser un número positivo.'),
  sale_price: z.coerce.number().positive('El precio de oferta debe ser positivo.').optional().or(z.literal('')),
  stock: z.coerce.number().int().min(0, 'El stock no puede ser negativo.'),
  tags: z.string().optional(),
  dimensions: z.string().optional(),
  includes: z.string().optional(),
  care: z.string().optional(),
  color_description: z.string().optional(),
  quantity_description: z.string().optional(),
  category_id: z.coerce.number({ required_error: 'Debes seleccionar una categoría.'}).positive('Debes seleccionar una categoría.'),
  status: z.enum(['publicado', 'oculto', 'borrador'], { required_error: 'Debes seleccionar un estado.'}),
});

type ProductFormValues = z.infer<typeof productSchema>;

interface ImagePreview {
  id: string; // Unique ID for dnd-kit (can be URL or a generated ID)
  src: string;
  file?: File; // Store the original file for new uploads
}

interface ProductFormProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSave: (product: any, originalSlug?: string) => void;
  product: Product | null;
  categories: ProductCategory[];
  isSaving: boolean;
}

export function ProductForm({
  isOpen,
  onOpenChange,
  onSave,
  product,
  isSaving,
  categories,
}: ProductFormProps) {
  const { apiFetch } = useAuth();
  const { toast } = useToast();
  const [imagePreviews, setImagePreviews] = useState<ImagePreview[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
  });
  
  const { reset, control, watch, setValue } = form;

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    if (isOpen) {
        if (product) {
          reset({
            id: product.id,
            code: product.code,
            name: product.name,
            slug: product.slug,
            description: product.description || '',
            price: product.price,
            sale_price: product.sale_price ?? '',
            stock: product.stock,
            tags: product.tags?.join(', ') || '',
            dimensions: product.dimensions || '',
            includes: product.includes || '',
            care: product.care || '',
            color_description: product.color_description || '',
            quantity_description: product.quantity_description || '',
            category_id: product.category.id,
            status: product.status,
          });
          setImagePreviews(
            (product.images || [{ src: product.image, alt: product.name, is_primary: true }])
              .sort((a, b) => (a.is_primary ? -1 : 1)) // Ensure primary is first
              .map((img) => ({ id: img.src, src: img.src }))
          );
        } else {
          reset({
            id: undefined,
            code: '',
            name: '',
            slug: '',
            description: '',
            price: 0,
            sale_price: '',
            stock: 0,
            tags: '',
            dimensions: '',
            includes: '',
            care: '',
            color_description: '',
            quantity_description: '',
            category_id: undefined,
            status: 'oculto',
          });
           setImagePreviews([]);
        }
    }
  }, [product, isOpen, reset]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      
      const newPreviews: ImagePreview[] = files.map(file => {
          const newId = URL.createObjectURL(file);
          return { id: newId, src: newId, file };
      });
      // Replace previous selection with new selection
      setImagePreviews(newPreviews);
      // Reset the file input so the same files can be selected again if removed
      e.target.value = "";
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setImagePreviews((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const onSubmit = async (data: ProductFormValues) => {
    setIsUploading(true);
    try {
      const newFilesToUpload = imagePreviews.filter(p => !!p.file);
      let uploadedUrls: { [id: string]: string } = {};

      if (newFilesToUpload.length > 0) {
        const formData = new FormData();
        formData.append('productName', data.name);
        newFilesToUpload.forEach(preview => {
            if (preview.file) {
                formData.append('images', preview.file, preview.id); // Use blob URL as a temporary name
            }
        });

        const response = await apiFetch('/api/products/upload', {
          method: 'POST',
          body: formData,
        });

        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.message || 'Error al subir las imágenes.');
        }
        uploadedUrls = result.urls; // The API should return a map of tempId -> finalUrl
      }
      
      const finalImages = imagePreviews.map((preview, index) => ({
          src: uploadedUrls[preview.id] || preview.src, // Use new URL if uploaded, else old one
          alt: data.name,
          hint: '',
          is_primary: index === 0
      }));


      setIsUploading(false);

      if (finalImages.length === 0) {
          toast({
              title: 'Imágenes Requeridas',
              description: 'Debes seleccionar al menos una imagen para el producto.',
              variant: 'destructive',
          });
          return;
      }

      const finalData = {
        ...data,
        id: product?.id,
        tags: data.tags ? data.tags.split(',').map(tag => tag.trim()) : [],
        image: finalImages[0].src, // The first image is always the primary one
        images: finalImages,
      };

      onSave(finalData, product?.slug);
    } catch (error) {
       toast({
          title: 'Error al Guardar',
          description: error instanceof Error ? error.message : 'No se pudo guardar el producto.',
          variant: 'destructive',
        });
       setIsUploading(false);
    }
  };
  
  const primaryCategories = categories.filter(c => c.is_primary);
  const secondaryCategories = categories.filter(c => !c.is_primary);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">
            {product ? 'Editar Producto' : 'Crear Producto'}
          </DialogTitle>
          <DialogDescription>
            {product
              ? 'Modifica los detalles del producto.'
              : 'Completa el formulario para crear un nuevo producto.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4 max-h-[70vh] overflow-y-auto overflow-x-hidden px-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre del Producto</FormLabel>
                    <FormControl>
                      <Input placeholder="Ramo de Rosas" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                  control={form.control}
                  name="slug"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>URL (Slug)</FormLabel>
                      <FormControl>
                        <Input placeholder="Se genera automáticamente" {...field} readOnly />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
            </div>
             <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descripción</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Descripción detallada del producto..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Precio Original</FormLabel>
                       <div className="relative">
                          <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <FormControl>
                            <Input type="number" step="0.01" className="pl-8" {...field} />
                          </FormControl>
                       </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="sale_price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Precio de Oferta (Opcional)</FormLabel>
                       <div className="relative">
                          <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                           <FormControl>
                            <Input type="number" step="0.01" placeholder="Ej: 899.99" className="pl-8" {...field} />
                          </FormControl>
                       </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="stock"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cantidad en Existencia</FormLabel>
                      <FormControl>
                        <Input type="number" step="1" min="0" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                  control={control}
                  name="category_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Categoría</FormLabel>
                      <Select
                        onValueChange={(value) => field.onChange(Number(value))}
                        value={field.value ? String(field.value) : ''}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona una categoría" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {primaryCategories.length > 0 && (
                            <SelectGroup>
                              <SelectLabel>Categorías Principales</SelectLabel>
                              {primaryCategories.map((cat) => (
                                <SelectItem key={cat.id} value={String(cat.id)}>
                                  {cat.name}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          )}
                          {secondaryCategories.length > 0 && (
                             <SelectGroup>
                              <SelectLabel>Categorías Secundarias</SelectLabel>
                              {secondaryCategories.map((cat) => (
                                <SelectItem key={cat.id} value={String(cat.id)}>
                                  {cat.name}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          )}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Estado</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona un estado" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                           <SelectItem value="publicado">Publicado</SelectItem>
                           <SelectItem value="oculto">Oculto</SelectItem>
                           <SelectItem value="borrador">Borrador</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

             <div className="space-y-2">
                <FormLabel htmlFor="images">Imágenes del Producto</FormLabel>
                <FormControl>
                  <Input
                    id="images"
                    type="file"
                    multiple
                    onChange={handleImageChange}
                    accept="image/png, image/jpeg, image/webp"
                  />
                </FormControl>
                <FormDescription>
                  La primera imagen será la principal. Puedes arrastrar y soltar para reordenarlas. Si seleccionas nuevas imágenes, reemplazarán la selección anterior.
                </FormDescription>
                <FormMessage />
             </div>
             {imagePreviews.length > 0 && (
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                    <SortableContext items={imagePreviews} strategy={rectSortingStrategy}>
                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
                            {imagePreviews.map((preview, index) => (
                                <SortableItem key={preview.id} id={preview.id}>
                                    <div className="relative w-full aspect-square group">
                                        <Image
                                            src={preview.src}
                                            alt={`Previsualización ${index + 1}`}
                                            fill
                                            style={{ objectFit: 'cover' }}
                                            className="rounded-md"
                                        />
                                        {index === 0 && (
                                            <Badge className="absolute -top-2 -right-2 z-10">Principal</Badge>
                                        )}
                                    </div>
                                </SortableItem>
                            ))}
                        </div>
                    </SortableContext>
                </DndContext>
             )}
             <FormField
              control={form.control}
              name="quantity_description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descripción de Cantidad (Opcional)</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: 12 Rosas Premium" {...field} value={field.value ?? ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="dimensions"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dimensiones</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: 50cm de alto x 30cm de ancho" {...field} value={field.value ?? ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="color_description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descripción de Color (Opcional)</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: Rosas Rojas, Tulipanes Amarillos" {...field} value={field.value ?? ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="includes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Incluye</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Ej: 12 Rosas rojas, Follaje, Jarrón de cristal..." {...field} value={field.value ?? ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="care"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Promesa Florarte (Cuidados)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Ej: Flores frescas de la más alta calidad..." {...field} value={field.value ?? ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="tags"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Etiquetas</FormLabel>
                  <FormControl>
                    <Input placeholder="Más vendido, Nuevo, Popular" {...field} value={field.value ?? ''} />
                  </FormControl>
                   <p className="text-xs text-muted-foreground">
                    Separa las etiquetas con comas.
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />
             <DialogFooter className="pt-4 sticky bottom-0 bg-background">
              <DialogClose asChild>
                <Button type="button" variant="secondary" disabled={isUploading || isSaving}>
                  Cancelar
                </Button>
              </DialogClose>
              <Button type="submit" loading={isUploading || isSaving}>Guardar Producto</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
