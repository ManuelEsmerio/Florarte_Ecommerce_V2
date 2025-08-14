
'use client';

import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray, FormProvider } from 'react-hook-form';
import * as z from 'zod';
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
import type { Product, ProductCategory, Occasion } from '@/lib/definitions';
import { DollarSign, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { useAuth } from '@/context/AuthContext';
import { Stepper, useStepper } from '@/components/ui/stepper';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, rectSortingStrategy } from '@dnd-kit/sortable';
import { SortableItem } from '@/components/SortableItem';
import { Badge } from '@/components/ui/badge';

const variantSchema = z.object({
  id: z.number().optional(),
  name: z.string().min(1, 'El nombre de la variante es requerido.'),
  price: z.coerce.number().positive('El precio debe ser positivo.'),
  sale_price: z.coerce.number().positive().optional().nullable(),
  stock: z.coerce.number().int().min(0, 'El stock no puede ser negativo.'),
  code: z.string().optional().nullable(),
  dimensions: z.string().optional().nullable(),
});

const productSchema = z.object({
  id: z.number().optional(),
  name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
  description: z.string().optional(),
  tags: z.string().optional(),
  care: z.string().optional(),
  category_id: z.coerce.number({ required_error: 'Debes seleccionar una categoría.' }).positive('Debes seleccionar una categoría.'),
  status: z.enum(['publicado', 'oculto', 'borrador'], { required_error: 'Debes seleccionar un estado.' }),
  variants: z.array(variantSchema).min(1, 'Se requiere al menos una variante.'),
  occasion_ids: z.array(z.number()).optional(),
  images: z.array(z.object({
    src: z.string(),
    is_primary: z.boolean(),
  })).optional(),
});

type ProductFormValues = z.infer<typeof productSchema>;

interface ProductFormProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSave: (product: any, originalSlug?: string) => void;
  product: Product | null;
  categories: ProductCategory[];
  occasions: Occasion[];
  isSaving: boolean;
}

const StepperForm = ({ categories, occasions }: { categories: ProductCategory[]; occasions: Occasion[] }) => {
  const form = useFormContext<ProductFormValues>();
  const { control, getValues } = form;

  const { fields, append, remove } = useFieldArray({
    control,
    name: "variants",
  });

  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const product = getValues('id') ? getValues() as any : null;

  useEffect(() => {
    if (product && product.images) {
      const sortedImages = product.images.sort((a: any, b: any) => a.is_primary ? -1 : b.is_primary ? 1 : 0);
      setImagePreviews(sortedImages.map((img: any) => img.src));
    }
  }, [product]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const newPreviews = files.map(file => URL.createObjectURL(file));
      setImagePreviews(prev => [...prev, ...newPreviews]);
      
      const currentImages = getValues('images') || [];
      const newImages = files.map((file, index) => ({
        src: newPreviews[index],
        file: file,
        is_primary: (currentImages.length + index) === 0,
      }));

      // This part is tricky. We need to manage files and previews.
      // Let's assume onSave will handle the upload and get final URLs.
      // For now, let's just update the form with blob URLs.
      const updatedImages = [...(currentImages.filter(img => !img.src.startsWith('blob:'))), ...newImages.map(f => ({src: f.src, is_primary: f.is_primary}))];
      form.setValue('images', updatedImages);
    }
  };

  const handleRemoveImage = (index: number) => {
    setImagePreviews(previews => previews.filter((_, i) => i !== index));
    const currentImages = getValues('images') || [];
    const updatedImages = currentImages.filter((_, i) => i !== index);
    form.setValue('images', updatedImages);
  };
  
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
        setImagePreviews((items) => {
            const oldIndex = items.findIndex((item) => item === active.id);
            const newIndex = items.findIndex((item) => item === over.id);
            return arrayMove(items, oldIndex, newIndex);
        });
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const primaryCategories = categories.filter(c => c.is_primary);
  const secondaryCategories = categories.filter(c => !c.is_primary);

  return (
    <>
      <Stepper.Step label="Detalles">
        <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto px-2">
            <FormField control={control} name="name" render={({ field }) => (<FormItem><FormLabel>Nombre del Producto</FormLabel><FormControl><Input placeholder="Ramo de Rosas" {...field} /></FormControl><FormMessage /></FormItem>)} />
            <FormField control={control} name="description" render={({ field }) => (<FormItem><FormLabel>Descripción</FormLabel><FormControl><Textarea placeholder="Descripción detallada del producto..." {...field} /></FormControl><FormMessage /></FormItem>)} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField control={control} name="category_id" render={({ field }) => (
                <FormItem>
                    <FormLabel>Categoría</FormLabel>
                    <Select onValueChange={(value) => field.onChange(Number(value))} value={field.value ? String(field.value) : ''}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Selecciona una categoría" /></SelectTrigger></FormControl>
                        <SelectContent>
                            {primaryCategories.length > 0 && <SelectGroup><SelectLabel>Principales</SelectLabel>{primaryCategories.map(cat => (<SelectItem key={cat.id} value={String(cat.id)}>{cat.name}</SelectItem>))}</SelectGroup>}
                            {secondaryCategories.length > 0 && <SelectGroup><SelectLabel>Secundarias</SelectLabel>{secondaryCategories.map(cat => (<SelectItem key={cat.id} value={String(cat.id)}>{cat.name}</SelectItem>))}</SelectGroup>}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                </FormItem>
              )} />
              <FormField control={control} name="status" render={({ field }) => (
                <FormItem>
                    <FormLabel>Estado</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecciona un estado" /></SelectTrigger></FormControl>
                        <SelectContent><SelectItem value="publicado">Publicado</SelectItem><SelectItem value="oculto">Oculto</SelectItem><SelectItem value="borrador">Borrador</SelectItem></SelectContent>
                    </Select>
                    <FormMessage />
                </FormItem>
              )} />
            </div>
            <FormField control={control} name="care" render={({ field }) => (<FormItem><FormLabel>Cuidados</FormLabel><FormControl><Textarea placeholder="Ej: Flores frescas de la más alta calidad..." {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>)} />
            <FormField control={control} name="tags" render={({ field }) => (<FormItem><FormLabel>Etiquetas</FormLabel><FormControl><Input placeholder="Más vendido, Nuevo, Popular" {...field} value={field.value ?? ''} /></FormControl><p className="text-xs text-muted-foreground">Separa las etiquetas con comas.</p><FormMessage /></FormItem>)} />
        </div>
      </Stepper.Step>
      <Stepper.Step label="Variantes">
        <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto px-2">
          {fields.map((field, index) => (
            <Card key={field.id} className="p-4 relative bg-muted/50">
              <div className="space-y-4">
                <FormField control={control} name={`variants.${index}.name`} render={({ field }) => (<FormItem><FormLabel>Nombre Variante</FormLabel><FormControl><Input placeholder="Ej: Chico, Mediano, Grande" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField control={control} name={`variants.${index}.price`} render={({ field }) => (<FormItem><FormLabel>Precio</FormLabel><div className="relative"><DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><FormControl><Input type="number" step="0.01" className="pl-8" {...field} /></FormControl></div><FormMessage /></FormItem>)} />
                  <FormField control={control} name={`variants.${index}.sale_price`} render={({ field }) => (<FormItem><FormLabel>Precio de Oferta (Opcional)</FormLabel><div className="relative"><DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><FormControl><Input type="number" step="0.01" className="pl-8" {...field} /></FormControl></div><FormMessage /></FormItem>)} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField control={control} name={`variants.${index}.stock`} render={({ field }) => (<FormItem><FormLabel>Existencia</FormLabel><FormControl><Input type="number" step="1" min="0" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={control} name={`variants.${index}.code`} render={({ field }) => (<FormItem><FormLabel>Código (SKU)</FormLabel><FormControl><Input placeholder="Opcional" {...field} /></FormControl><FormMessage /></FormItem>)} />
                </div>
                <FormField control={control} name={`variants.${index}.dimensions`} render={({ field }) => (<FormItem><FormLabel>Dimensiones</FormLabel><FormControl><Input placeholder="Ej: 50cm de alto x 30cm de ancho" {...field} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <Button type="button" variant="ghost" size="icon" className="absolute top-2 right-2" onClick={() => remove(index)}><X className="h-4 w-4" /></Button>
            </Card>
          ))}
          <Button type="button" variant="outline" onClick={() => append({ name: '', price: 0, stock: 0 })}>Agregar Variante</Button>
        </div>
      </Stepper.Step>
      <Stepper.Step label="Ocasiones e Imágenes">
        <div className="space-y-6 py-4 max-h-[60vh] overflow-y-auto px-2">
            <FormField control={control} name="occasion_ids" render={({ field }) => (
                <FormItem>
                    <FormLabel>Ocasiones</FormLabel>
                    <Popover><PopoverTrigger asChild><FormControl><Button variant="outline" role="combobox" className="w-full justify-between h-auto min-h-10">{field.value && field.value.length > 0 ? <div className="flex flex-wrap gap-1">{field.value.map(id => { const occasion = occasions.find(o => o.id === id); return occasion ? <Badge key={id} variant="secondary">{occasion.name}</Badge> : null; })}</div> : "Selecciona ocasiones..."}</Button></FormControl></PopoverTrigger>
                        <PopoverContent className="w-full p-0"><Command><CommandInput placeholder="Buscar ocasión..." /><CommandEmpty>No se encontró la ocasión.</CommandEmpty><CommandList><CommandGroup>
                            {occasions.map((occasion) => (<CommandItem value={occasion.name} key={occasion.id} onSelect={() => { const currentValues = field.value || []; const newValue = currentValues.includes(occasion.id) ? currentValues.filter(id => id !== occasion.id) : [...currentValues, occasion.id]; field.onChange(newValue); }}>
                                <Checkbox className="mr-2" checked={field.value?.includes(occasion.id)} />{occasion.name}</CommandItem>))}
                        </CommandGroup></CommandList></Command></PopoverContent>
                    </Popover>
                    <FormMessage />
                </FormItem>
            )} />
            <div className="space-y-2">
                <FormLabel htmlFor="images">Imágenes del Producto</FormLabel>
                <FormControl><Input id="images" type="file" multiple onChange={handleImageChange} accept="image/png, image/jpeg, image/webp" /></FormControl>
                <FormDescription>La primera imagen será la principal. Puedes arrastrar y soltar para reordenarlas.</FormDescription>
            </div>
            {imagePreviews.length > 0 && (
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                    <SortableContext items={imagePreviews} strategy={rectSortingStrategy}>
                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
                            {imagePreviews.map((preview, index) => (
                                <SortableItem key={preview} id={preview}>
                                    <div className="relative w-full aspect-square group">
                                        <Image src={preview} alt={`Previsualización ${index + 1}`} fill style={{ objectFit: 'cover' }} className="rounded-md" />
                                        {index === 0 && (<Badge className="absolute -top-2 -right-2 z-10">Principal</Badge>)}
                                        <Button type="button" variant="destructive" size="icon" className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => handleRemoveImage(index)}><X className="h-4 w-4" /></Button>
                                    </div>
                                </SortableItem>
                            ))}
                        </div>
                    </SortableContext>
                </DndContext>
            )}
        </div>
      </Stepper.Step>
    </>
  );
};

export function ProductForm({ isOpen, onOpenChange, onSave, product, isSaving, categories, occasions }: ProductFormProps) {
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      status: 'borrador',
      variants: [{ name: 'Estándar', price: 0, sale_price: undefined, stock: 0, code: '', dimensions: '' }],
      occasion_ids: [],
      images: [],
    }
  });

  const { reset, handleSubmit } = form;

  useEffect(() => {
    if (isOpen) {
      if (product) {
        reset({
          id: product.id,
          name: product.name,
          description: product.description || '',
          tags: product.tags?.join(', ') || '',
          care: product.care || '',
          category_id: product.category?.id,
          status: product.status,
          variants: product.variants?.map(v => ({ ...v, sale_price: v.sale_price ?? undefined })) || [],
          occasion_ids: product.occasions?.map(o => o.id) || [],
          images: product.images?.map(img => ({ src: img.src, is_primary: img.is_primary })) || [],
        });
      } else {
        reset({
          id: undefined,
          name: '',
          description: '',
          tags: '',
          care: '',
          category_id: undefined,
          status: 'borrador',
          variants: [{ name: 'Estándar', price: 0, sale_price: undefined, stock: 0, code: '', dimensions: '' }],
          occasion_ids: [],
          images: [],
        });
      }
    }
  }, [product, isOpen, reset]);

  const onSubmit = (data: ProductFormValues) => {
    onSave(data, product?.slug);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">{product ? 'Editar Producto' : 'Crear Producto'}</DialogTitle>
          <DialogDescription>{product ? 'Modifica los detalles del producto.' : 'Completa el formulario para crear un nuevo producto.'}</DialogDescription>
        </DialogHeader>
        <FormProvider {...form}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stepper initialStep={0} steps={[{ label: "Detalles" }, { label: "Variantes" }, { label: "Imágenes" }]}>
              <StepperForm categories={categories} occasions={occasions} />
              <DialogFooter className="pt-4">
                <DialogClose asChild><Button type="button" variant="secondary" disabled={isSaving}>Cancelar</Button></DialogClose>
                <Button type="submit" loading={isSaving}>Guardar Producto</Button>
              </DialogFooter>
            </Stepper>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
    