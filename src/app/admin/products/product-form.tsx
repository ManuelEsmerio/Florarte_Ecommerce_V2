
'use client';

import * as React from 'react';
import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray, FormProvider, useFormContext } from 'react-hook-form';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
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
import Image from 'next/image';
import { Stepper, Step, useStepper, StepperFooter } from '@/components/ui/stepper';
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
import { DndContext, DragEndEvent, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, rectSortingStrategy, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { SortableItem } from '@/components/SortableItem';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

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
  
  has_variants: z.boolean(),
  price: z.union([z.coerce.number().positive('El precio debe ser positivo.'), z.literal('')]).optional(),
  sale_price: z.union([z.coerce.number().positive(), z.literal('')]).optional().nullable(),
  stock: z.union([z.coerce.number().int().min(0, 'El stock no puede ser negativo.'), z.literal('')]).optional(),

  variants: z.array(variantSchema).optional(),
  occasion_ids: z.array(z.number()).optional(),
  images: z.array(z.object({
    id: z.number().optional(),
    src: z.string(),
    alt: z.string(),
    is_primary: z.boolean(),
    file: z.instanceof(File).optional(),
  })).optional(),
}).superRefine((data, ctx) => {
    if (data.has_variants) {
        if (!data.variants || data.variants.length === 0) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'Se requiere al menos una variante si la opción está activada.',
                path: ['variants'],
            });
        }
    } else {
        if (data.price === undefined || data.price === null || data.price === '') {
             ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'El precio es requerido para productos sin variantes.',
                path: ['price'],
            });
        }
         if (data.stock === undefined || data.stock === null || data.stock === '') {
             ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'La existencia es requerida para productos sin variantes.',
                path: ['stock'],
            });
        }
    }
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

const StepperForm = ({ categories, occasions }: { categories: ProductCategory[]; occasions: Occasion[]; }) => {
  const { control, getValues, watch, setValue } = useFormContext<ProductFormValues>();
  const hasVariants = watch('has_variants');

  const { fields, append, remove } = useFieldArray({
    control,
    name: "variants",
  });
  
  const images = watch('images', []);
  
  const imagesStepIndex = hasVariants ? 2 : 1;

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const newImagesPayload: any[] = [];
      
      files.forEach(file => {
          const url = URL.createObjectURL(file);
          newImagesPayload.push({
            src: url,
            alt: file.name,
            is_primary: false,
            file: file
          });
      });

      const currentImages = getValues('images') || [];
      const updatedImages = [...currentImages, ...newImagesPayload];
      
      setValue('images', updatedImages);
    }
  };

  const removeImage = (indexToRemove: number) => {
    const currentImages = getValues('images') || [];
    const updatedImages = currentImages.filter((_, index) => index !== indexToRemove);
    setValue('images', updatedImages, { shouldDirty: true });
  }

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
        const oldIndex = images.findIndex((item) => item.src === active.id);
        const newIndex = images.findIndex((item) => item.src === over.id);
        
        let movedImages = arrayMove(images, oldIndex, newIndex);
        
        setValue('images', movedImages, { shouldDirty: true });
    }
  };

  const mainCategories = categories.filter(c => !c.parent_id);
  const getSubcategories = (parentId: number) => categories.filter(c => c.parent_id === parentId);

  return (
    <>
      <Stepper.Step index={0}>
        <div className="space-y-4">
          <FormField control={control} name="name" render={({ field }) => (<FormItem><FormLabel>Nombre del Producto</FormLabel><FormControl><Input placeholder="Ramo de Rosas" {...field} /></FormControl><FormMessage /></FormItem>)} />
          <FormField control={control} name="description" render={({ field }) => (<FormItem><FormLabel>Descripción</FormLabel><FormControl><Textarea placeholder="Descripción detallada del producto..." {...field} /></FormControl><FormMessage /></FormItem>)} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField control={control} name="category_id" render={({ field }) => (
                <FormItem>
                    <FormLabel>Categoría</FormLabel>
                    <Select onValueChange={(value) => field.onChange(Number(value))} value={field.value ? String(field.value) : ''}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Selecciona una categoría" /></SelectTrigger></FormControl>
                        <SelectContent>
                            {mainCategories.map(cat => {
                                const subcategories = getSubcategories(cat.id);
                                return (
                                    <SelectGroup key={cat.id}>
                                        <SelectLabel>{cat.name}</SelectLabel>
                                        <SelectItem value={String(cat.id)}>{cat.name} (Principal)</SelectItem>
                                        {subcategories.map(sub => (
                                            <SelectItem key={sub.id} value={String(sub.id)} className="pl-8">{sub.name}</SelectItem>
                                        ))}
                                    </SelectGroup>
                                );
                            })}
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
          <FormField
            control={control}
            name="has_variants"
            render={({ field }) => (
                <FormItem className="flex items-center space-x-2 pt-2">
                <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                <FormLabel className="!mt-0">Este producto tiene múltiples variantes (ej. tamaños, colores)</FormLabel>
                </FormItem>
            )}
          />
          {!hasVariants && (
            <Card className="p-4 bg-muted/50 mt-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={control} name="price" render={({ field }) => (<FormItem><FormLabel>Precio</FormLabel><div className="relative"><DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><FormControl><Input type="number" step="0.01" className="pl-8" {...field} /></FormControl></div><FormMessage /></FormItem>)} />
                <FormField control={control} name="sale_price" render={({ field }) => (<FormItem><FormLabel>Precio de Oferta (Opcional)</FormLabel><div className="relative"><DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><FormControl><Input type="number" step="0.01" className="pl-8" {...field} /></FormControl></div><FormMessage /></FormItem>)} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={control} name="stock" render={({ field }) => (<FormItem><FormLabel>Existencia</FormLabel><FormControl><Input type="number" step="1" min="0" {...field} /></FormControl><FormMessage /></FormItem>)} />
                </div>
            </Card>
          )}
        </div>
      </Stepper.Step>
        
      {hasVariants && (
          <Stepper.Step index={1}>
              <div className="space-y-4">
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
                      <FormField control={control} name={`variants.${index}.code`} render={({ field }) => (<FormItem><FormLabel>Código (SKU)</FormLabel><FormControl><Input placeholder="Opcional" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>)} />
                      </div>
                      <FormField control={control} name={`variants.${index}.dimensions`} render={({ field }) => (<FormItem><FormLabel>Dimensiones</FormLabel><FormControl><Input placeholder="Ej: 50cm de alto x 30cm de ancho" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>)} />
                  </div>
                  <Button type="button" variant="ghost" size="icon" className="absolute top-2 right-2" onClick={() => remove(index)}><X className="h-4 w-4" /></Button>
                  </Card>
              ))}
              <Button type="button" variant="outline" onClick={() => append({ name: '', price: 0, sale_price: null, stock: 0, code: '', dimensions: '' })}>Agregar Variante</Button>
              </div>
          </Stepper.Step>
      )}
        
      <Stepper.Step index={imagesStepIndex}>
        <div className="space-y-6">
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
                <FormDescription>La primera imagen será la principal. Puedes arrastrar para reordenar.</FormDescription>
            </div>
            {images.length > 0 && (
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                    <SortableContext items={images.map(i => i.src)} strategy={rectSortingStrategy}>
                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
                            {images.map((image, index) => (
                                <SortableItem key={image.src} id={image.src}>
                                    <div className="relative w-full aspect-square group">
                                        <Image src={image.src} alt={`Previsualización ${index + 1}`} fill style={{ objectFit: 'cover' }} className="rounded-md" />
                                        {index === 0 && (<Badge className="absolute -top-2 -right-2 z-10">Principal</Badge>)}
                                         <Button type="button" variant="destructive" size="icon" className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => removeImage(index)}>
                                            <X className="h-4 w-4" />
                                         </Button>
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
  const isEditing = !!product;
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      description: '',
      tags: '',
      care: '',
      status: 'borrador',
      has_variants: false,
      price: '',
      sale_price: '',
      stock: '',
      variants: [],
      occasion_ids: [],
      images: [],
    }
  });

  const { reset, handleSubmit, watch, trigger, getValues } = form;
  const hasVariants = watch('has_variants');

  const steps = [
    { label: "Detalles" },
    ...(hasVariants ? [{ label: "Variantes" }] : []),
    { label: "Imágenes y Ocasiones" },
  ];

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
          has_variants: product.has_variants,
          price: product.price ?? '',
          sale_price: product.sale_price ?? '',
          stock: product.stock ?? '',
          variants: product.variants?.map(v => ({ ...v, sale_price: v.sale_price ?? null, code: v.code ?? '', dimensions: v.dimensions ?? '' })) || [],
          occasion_ids: product.occasions?.map(o => o.id) || [],
          images: product.images?.map(img => ({ ...img, file: undefined, alt: img.alt || '' })) || [],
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
          has_variants: false,
          price: '',
          sale_price: '',
          stock: '',
          variants: [],
          occasion_ids: [],
          images: [],
        });
      }
    }
  }, [product, isOpen, reset]);

  const onSubmit = (data: ProductFormValues) => {
    const finalData = {
        ...data,
        images: data.images?.map((img, index) => ({ ...img, is_primary: index === 0 })),
    };
    onSave(finalData, product?.slug);
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
        if (!open && isSaving) return;
        onOpenChange(open);
    }}>
      <DialogContent 
          className="sm:max-w-3xl flex flex-col max-h-[90vh]"
          onInteractOutside={(e) => {
            if (isSaving) e.preventDefault();
          }}
      >
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="font-headline text-2xl">{product ? 'Editar Producto' : 'Crear Producto'}</DialogTitle>
          <DialogDescription>{product ? 'Modifica los detalles del producto.' : 'Completa el formulario para crear un nuevo producto.'}</DialogDescription>
        </DialogHeader>
        <FormProvider {...form}>
            <form onSubmit={handleSubmit(onSubmit)} className="flex-grow flex flex-col overflow-y-hidden">
                 <div className="flex-grow overflow-y-auto px-6">
                    <Stepper initialStep={0} steps={steps} className="pb-4">
                        <StepperForm categories={categories} occasions={occasions} />
                    </Stepper>
                </div>
                 <DialogFooter className="sticky bottom-0 bg-background border-t p-4 z-10">
                    <StepperFooter>
                      {({ isLastStep, isFirstStep, prevStep, nextStep, activeStep }) => {
                          const handleNext = async () => {
                              let fieldsToValidate: (keyof ProductFormValues)[] = [];
                              if (activeStep === 0) {
                                  fieldsToValidate = ['name', 'category_id', 'status'];
                                  if (!getValues('has_variants')) {
                                      fieldsToValidate.push('price', 'stock');
                                  }
                              } else if (getValues('has_variants') && activeStep === 1) {
                                  fieldsToValidate = ['variants'];
                              }
                              
                              const isValid = await trigger(fieldsToValidate);
                              if (isValid) {
                                  nextStep();
                              }
                          };

                          return (
                              <div className="flex w-full items-center justify-between">
                                  <div>
                                      {!isFirstStep && (
                                          <Button id="stepper-back-button" type="button" variant="outline" onClick={prevStep}>
                                              Atrás
                                          </Button>
                                      )}
                                  </div>
                                  <div className="flex items-center gap-2">
                                      <Button id="stepper-cancel-button" type="button" variant="secondary" onClick={() => onOpenChange(false)} disabled={isSaving}>
                                          Cancelar
                                      </Button>
                                      {isLastStep ? (
                                          <Button type="submit" loading={isSaving}>
                                              Guardar Producto
                                          </Button>
                                      ) : (
                                          <Button id="stepper-next-button" type="button" onClick={handleNext}>
                                              Siguiente
                                          </Button>
                                      )}
                                  </div>
                              </div>
                          );
                      }}
                    </StepperFooter>
                </DialogFooter>
            </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
