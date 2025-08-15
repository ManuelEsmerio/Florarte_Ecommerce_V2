
'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import { useForm, useFieldArray, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { SortableItem } from '@/components/SortableItem';
import { GripVertical, Trash2, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Product, ProductCategory, Occasion, ProductVariant } from '@/lib/definitions';
import { Stepper, useStepper } from '@/components/ui/stepper';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { Card } from '@/components/ui/card';


const variantSchema = z.object({
  id: z.number().optional(),
  name: z.string().min(1, 'El nombre es requerido.'),
  price: z.coerce.number().min(0, 'El precio no puede ser negativo.'),
  sale_price: z.coerce.number().optional().nullable(),
  stock: z.coerce.number().int().min(0, 'El stock no puede ser negativo.'),
  code: z.string().optional(),
});

const productSchema = z.object({
  name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
  description: z.string().min(10, 'La descripción es muy corta.'),
  code: z.string().optional(),
  has_variants: z.boolean(),
  price: z.coerce.number().optional(),
  sale_price: z.coerce.number().optional().nullable(),
  stock: z.coerce.number().optional(),
  variants: z.array(variantSchema).optional(),
  category_id: z.coerce.number({ required_error: 'Debes seleccionar una categoría.' }),
  tags: z.array(z.string()).optional(),
  occasion_ids: z.array(z.number()).optional(),
  images: z.array(z.object({
    id: z.number().optional(),
    file: z.instanceof(File).optional(),
    src: z.string(),
    alt: z.string(),
    is_primary: z.boolean(),
  })).min(1, 'Debes subir al menos una imagen.'),
}).superRefine((data, ctx) => {
    if (!data.has_variants) {
        if (data.price === undefined || data.price === null || data.price < 0) {
            ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'El precio es requerido.', path: ['price'] });
        }
        if (data.stock === undefined || data.stock === null || data.stock < 0) {
            ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'El stock es requerido.', path: ['stock'] });
        }
    } else {
        if (!data.variants || data.variants.length === 0) {
            ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Debes añadir al menos una variante.', path: ['variants'] });
        }
    }
});

type ProductFormValues = z.infer<typeof productSchema>;

const steps = [
  { label: "Información" },
  { label: "Precio y Stock" },
  { label: "Organización" },
  { label: "Imágenes" }
];

const stepFields = [
  ['name', 'description', 'code'],
  ['has_variants', 'price', 'sale_price', 'stock', 'variants'],
  ['category_id', 'occasion_ids', 'tags'],
  ['images']
];

interface ProductFormProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSave: (data: ProductFormValues, imageFiles: File[], id?: number) => void;
  product: Product | null;
  categories: ProductCategory[];
  occasions: Occasion[];
  isSaving: boolean;
}

export function ProductForm({
  isOpen,
  onOpenChange,
  onSave,
  product,
  categories,
  occasions,
  isSaving,
}: ProductFormProps) {
    const { toast } = useToast();
    const [openOcassions, setOpenOcassions] = useState(false);
    const [tagInput, setTagInput] = useState('');

    const form = useForm<ProductFormValues>({
        resolver: zodResolver(productSchema),
        defaultValues: {
            name: '',
            description: '',
            code: '',
            has_variants: false,
            price: 0,
            sale_price: undefined,
            stock: 0,
            variants: [],
            category_id: undefined,
            tags: [],
            occasion_ids: [],
            images: [],
        },
    });

    const { fields: variantFields, append: appendVariant, remove: removeVariant } = useFieldArray({
        control: form.control,
        name: "variants",
    });
    const { fields: imageFields, append: appendImage, move: moveImage, remove: removeImage } = useFieldArray({
        control: form.control,
        name: 'images',
    });
    
    const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
    const imageIds = useMemo(() => imageFields.map((_, index) => index), [imageFields]);


    useEffect(() => {
        if (isOpen) {
            if (product) {
                form.reset({
                    name: product.name || '',
                    description: product.description || '',
                    code: product.code || '',
                    has_variants: product.has_variants || false,
                    price: product.price || 0,
                    sale_price: product.sale_price,
                    stock: product.stock || 0,
                    variants: product.variants?.map(v => ({ ...v, sale_price: v.sale_price || undefined })) || [],
                    category_id: product.category?.id,
                    tags: product.tags || [],
                    occasion_ids: product.occasions?.map(o => o.id) || [],
                    images: product.images?.map(img => ({ ...img, file: undefined })) || [],
                });
            } else {
                form.reset({
                    name: '',
                    description: '',
                    code: '',
                    has_variants: false,
                    price: 0,
                    sale_price: undefined,
                    stock: 0,
                    variants: [],
                    category_id: undefined,
                    tags: [],
                    occasion_ids: [],
                    images: [],
                });
            }
        }
    }, [product, isOpen, form]);
    
    useEffect(() => {
      return () => {
        imageFields.forEach(image => {
          if (image.src.startsWith('blob:')) {
            URL.revokeObjectURL(image.src);
          }
        });
      };
    }, [imageFields]);

    const hasVariants = form.watch('has_variants');
    const tags = form.watch('tags', []);

    const handleAddVariant = () => {
        appendVariant({ name: '', price: 0, stock: 0, sale_price: undefined });
    };

    const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && tagInput.trim()) {
            e.preventDefault();
            const newTags = [...(tags || []), tagInput.trim()];
            form.setValue('tags', newTags, { shouldValidate: true });
            setTagInput('');
        }
    };

    const handleRemoveTag = (tagToRemove: string) => {
        const newTags = tags?.filter(tag => tag !== tagToRemove);
        form.setValue('tags', newTags);
    };
    
    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        files.forEach(file => {
            const newImage = {
                file: file,
                src: URL.createObjectURL(file),
                alt: file.name,
                is_primary: imageFields.length === 0,
            };
            appendImage(newImage);
        });
        e.target.value = ''; // Reset file input
    };

    const handleImageDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (over && active.id !== over.id) {
            const oldIndex = imageFields.findIndex((_, index) => index === active.id);
            const newIndex = imageFields.findIndex((_, index) => index === over.id);
            moveImage(oldIndex, newIndex);
        }
    };

    const onSubmit = (data: ProductFormValues) => {
        const imageFiles = data.images.map(img => img.file).filter((file): file is File => !!file);
        onSave(data, imageFiles, product?.id);
    };
    
    const handleOpenChange = useCallback((open: boolean) => {
        if (isSaving) return;
        onOpenChange(open);
    }, [isSaving, onOpenChange]);


  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent 
        className="max-w-3xl h-[90vh] flex flex-col"
        onInteractOutside={(e) => { if(isSaving) e.preventDefault() }}
        onEscapeKeyDown={(e) => { if(isSaving) e.preventDefault() }}
      >
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">{product ? 'Editar Producto' : 'Crear Producto'}</DialogTitle>
          <DialogDescription>{product ? 'Modifica los detalles del producto.' : 'Completa el formulario para crear un nuevo producto.'}</DialogDescription>
        </DialogHeader>
         <FormProvider {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col flex-1 overflow-hidden">
                <Stepper initialStep={0} steps={steps}>
                {({ activeStep, prevStep, nextStep, isLastStep, isFirstStep }) => (
                <>
                    <div className="py-4">
                        <Stepper.Navigation />
                    </div>
                    <Separator />
                    <div className="flex-1 overflow-y-auto pr-2 -mr-4 py-6">
                        <Stepper.Step index={0}>
                            <div className="space-y-4">
                                <FormField control={form.control} name="name" render={({ field }) => (<FormItem><FormLabel>Nombre del Producto</FormLabel><FormControl><Input placeholder="Ej: Ramo de Girasoles" {...field} /></FormControl><FormMessage /></FormItem>)} />
                                <FormField control={form.control} name="description" render={({ field }) => (<FormItem><FormLabel>Descripción</FormLabel><FormControl><Textarea placeholder="Describe el producto, sus características, etc." {...field} rows={4} /></FormControl><FormMessage /></FormItem>)} />
                                <FormField control={form.control} name="code" render={({ field }) => (<FormItem><FormLabel>Código (SKU)</FormLabel><FormControl><Input placeholder="Opcional, ej: ARR-GIR-01" {...field} /></FormControl><FormMessage /></FormItem>)} />
                            </div>
                        </Stepper.Step>
                         <Stepper.Step index={1}>
                            <div className="space-y-4">
                                <FormField control={form.control} name="has_variants" render={({ field }) => (<FormItem className="flex flex-row items-center justify-between rounded-lg border p-4"><div className="space-y-0.5"><FormLabel className="text-base">¿Este producto tiene múltiples variantes?</FormLabel><FormDescription>Activa esto si el producto tiene diferentes tamaños o precios (ej: 50, 100, 200 rosas).</FormDescription></div><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl></FormItem>)} />
                                <Separator />
                                {hasVariants ? (
                                    <div className="space-y-4">
                                        {variantFields.map((field, index) => (
                                            <Card key={field.id} className="p-4 relative">
                                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-start">
                                                    <FormField control={form.control} name={`variants.${index}.name`} render={({ field }) => (<FormItem><FormLabel>Nombre Variante</FormLabel><FormControl><Input placeholder="Ej: 50 Rosas" {...field} /></FormControl><FormMessage /></FormItem>)} />
                                                    <FormField control={form.control} name={`variants.${index}.price`} render={({ field }) => (<FormItem><FormLabel>Precio</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                                                    <FormField control={form.control} name={`variants.${index}.sale_price`} render={({ field }) => (<FormItem><FormLabel>Precio Oferta</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                                                    <FormField control={form.control} name={`variants.${index}.stock`} render={({ field }) => (<FormItem><FormLabel>Stock</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                                                </div>
                                                <Button type="button" variant="ghost" size="icon" className="absolute top-2 right-2 text-muted-foreground hover:bg-transparent hover:text-destructive" onClick={() => removeVariant(index)}><Trash2 className="h-4 w-4" /></Button>
                                            </Card>
                                        ))}
                                        <Button type="button" variant="outline" onClick={handleAddVariant}>Añadir Variante</Button>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <FormField control={form.control} name="price" render={({ field }) => (<FormItem><FormLabel>Precio</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                                        <FormField control={form.control} name="sale_price" render={({ field }) => (<FormItem><FormLabel>Precio de Oferta (Opcional)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                                        <FormField control={form.control} name="stock" render={({ field }) => (<FormItem><FormLabel>Existencia (Stock)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                                    </div>
                                )}
                            </div>
                        </Stepper.Step>
                         <Stepper.Step index={2}>
                             <div className="space-y-6">
                                <FormField control={form.control} name="category_id" render={({ field }) => (
                                    <FormItem><FormLabel>Categoría</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value?.toString()}>
                                        <FormControl><SelectTrigger><SelectValue placeholder="Selecciona una categoría" /></SelectTrigger></FormControl>
                                        <SelectContent>
                                            {categories.filter(c=> c.slug !== 'complemento').map(cat => (
                                                 <SelectItem key={cat.id} value={String(cat.id)}>{cat.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                    </FormItem>
                                )} />
                                <FormField control={form.control} name="occasion_ids" render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Ocasiones (Opcional)</FormLabel>
                                    <Popover open={openOcassions} onOpenChange={setOpenOcassions}><PopoverTrigger asChild><FormControl>
                                        <Button variant="outline" role="combobox" className={cn("w-full justify-between", !field.value?.length && "text-muted-foreground")}><span className="truncate">{field.value?.length ? `${field.value.length} seleccionada(s)` : "Selecciona ocasiones"}</span><ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" /></Button>
                                    </FormControl></PopoverTrigger>
                                        <PopoverContent className="w-[--radix-popover-trigger-width] p-0"><Command>
                                            <CommandInput placeholder="Buscar ocasión..." />
                                            <CommandEmpty>No se encontró la ocasión.</CommandEmpty>
                                            <CommandList><CommandGroup>
                                            {occasions.map((occasion) => (
                                                <CommandItem value={occasion.name} key={occasion.id} onSelect={() => {
                                                    const currentValues = field.value || [];
                                                    const newValue = currentValues.includes(occasion.id)
                                                        ? currentValues.filter((id) => id !== occasion.id)
                                                        : [...currentValues, occasion.id];
                                                    field.onChange(newValue);
                                                }}>
                                                <Check className={cn("mr-2 h-4 w-4", (field.value || []).includes(occasion.id) ? "opacity-100" : "opacity-0")} />
                                                {occasion.name}
                                                </CommandItem>
                                            ))}
                                            </CommandGroup></CommandList>
                                        </Command></PopoverContent>
                                    </Popover>
                                    <FormMessage />
                                    </FormItem>
                                )} />
                                <FormItem>
                                    <FormLabel>Etiquetas (Opcional)</FormLabel>
                                    <FormControl><Input placeholder="Presiona Enter para añadir (ej: más vendido)" value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={handleAddTag} /></FormControl>
                                    <div className="flex flex-wrap gap-2 pt-2">
                                    {tags?.map(tag => (
                                        <Badge key={tag} variant="secondary" className="flex items-center gap-1">{tag} <button type="button" onClick={() => handleRemoveTag(tag)} className="rounded-full hover:bg-muted-foreground/20 p-0.5"><X className="h-3 w-3" /></button></Badge>
                                    ))}
                                    </div>
                                    <FormMessage />
                                </FormItem>
                             </div>
                        </Stepper.Step>
                         <Stepper.Step index={3}>
                            <div className="space-y-4">
                                <FormItem>
                                    <FormLabel>Imágenes del Producto</FormLabel>
                                    <FormControl><Input type="file" multiple onChange={handleImageUpload} accept="image/png, image/jpeg, image/webp" /></FormControl>
                                    <FormMessage />
                                </FormItem>
                                 <div className="text-sm text-muted-foreground">Arrastra las imágenes para reordenarlas. La primera imagen será la principal.</div>
                                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleImageDragEnd}>
                                    <SortableContext items={imageIds} strategy={verticalListSortingStrategy}>
                                    <div className="space-y-2">
                                        {imageFields.map((field, index) => (
                                        <SortableItem key={field.id} id={index}>
                                            {(attributes, listeners) => (
                                            <div className="flex items-center gap-2 p-2 border rounded-md bg-card">
                                                <button type="button" {...listeners} {...attributes} className="p-1 text-muted-foreground cursor-grab active:cursor-grabbing"><GripVertical /></button>
                                                <Image src={field.src} alt={field.alt} width={60} height={60} className="rounded-md object-cover aspect-square" />
                                                <div className="flex-1 truncate text-sm">{field.alt}</div>
                                                {index === 0 && <Badge>Principal</Badge>}
                                                <Button type="button" variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-transparent" onClick={() => removeImage(index)}><Trash2 className="h-4 w-4" /></Button>
                                            </div>
                                            )}
                                        </SortableItem>
                                        ))}
                                    </div>
                                    </SortableContext>
                                </DndContext>
                            </div>
                        </Stepper.Step>
                    </div>
                     <DialogFooter>
                        {!isFirstStep && (
                            <Button type="button" variant="outline" onClick={prevStep}>Atrás</Button>
                        )}
                        <div className='flex-grow' />
                        <Button type="button" variant="secondary" onClick={() => onOpenChange(false)} disabled={isSaving}>Cancelar</Button>
                        {isLastStep ? 
                          <Button type="submit" loading={isSaving}>Guardar Producto</Button> : 
                          <Button type="button" onClick={async () => {
                              const isValid = await form.trigger(stepFields[activeStep] as any);
                              if (isValid) nextStep();
                          }}>Siguiente</Button>
                        }
                    </DialogFooter>
                </>
                )}
            </Stepper>
            </form>
         </FormProvider>
      </DialogContent>
    </Dialog>
  );
}

