
'use client';

import { useEffect, useState, useCallback } from 'react';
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
  DialogClose,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { Product, ProductCategory, Occasion, ProductVariant } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { DollarSign, Trash2, PlusCircle, GripVertical } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { DndContext, closestCenter, DragEndEvent, useSensor, PointerSensor } from '@dnd-kit/core';
import { arrayMove, SortableContext, verticalListSortingStrategy, horizontalListSortingStrategy } from '@dnd-kit/sortable';
import { SortableItem, useSortableItem } from '@/components/SortableItem';
import { Badge } from '@/components/ui/badge';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';


// Esquemas de Zod
const variantSchema = z.object({
  id: z.number().optional(),
  name: z.string().min(1, 'El nombre es requerido.'),
  price: z.coerce.number().positive('El precio debe ser positivo.'),
  sale_price: z.union([z.coerce.number().positive('Debe ser positivo.'), z.literal(null), z.literal(undefined), z.literal('')]),
  stock: z.coerce.number().int().min(0, 'El stock no puede ser negativo.'),
  code: z.string().optional(),
});

const productSchema = z.object({
  name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
  code: z.string().min(3, 'El código debe tener al menos 3 caracteres.'),
  description: z.string().optional(),
  category_id: z.string().pipe(z.coerce.number({ required_error: 'Debes seleccionar una categoría.' })),
  occasion_ids: z.array(z.number()).optional(),
  tags: z.string().optional(),
  has_variants: z.boolean(),
  price: z.coerce.number().optional(),
  sale_price: z.union([z.coerce.number().positive('Debe ser positivo.'), z.literal(null), z.literal(undefined), z.literal('')]),
  stock: z.coerce.number().int().optional(),
  variants: z.array(variantSchema).optional(),
  care: z.string().optional(),
  includes: z.string().optional(),
  dimensions: z.string().optional(),
}).superRefine((data, ctx) => {
    if (data.has_variants) {
        if (!data.variants || data.variants.length === 0) {
            ctx.addIssue({ code: 'custom', message: 'Debe haber al menos una variante.', path: ['variants'] });
        }
    } else {
        if (typeof data.price !== 'number' || data.price <= 0) {
            ctx.addIssue({ code: 'custom', message: 'El precio es requerido y debe ser positivo.', path: ['price'] });
        }
        if (typeof data.stock !== 'number' || data.stock < 0) {
            ctx.addIssue({ code: 'custom', message: 'El stock es requerido.', path: ['stock'] });
        }
    }
});


type ProductFormValues = z.infer<typeof productSchema>;

interface ProductFormProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSave: (productData: ProductFormValues, imageFiles: File[], id?: number) => void;
  product: Product | null;
  categories: ProductCategory[];
  occasions: Occasion[];
  isSaving: boolean;
}

const renderPriceInput = (field: any) => (
    <div className="relative">
      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <FormControl>
        <Input type="number" step="0.01" className="pl-8" {...field} />
      </FormControl>
    </div>
);

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
    <h3 className="text-lg font-semibold border-b pb-2 mb-4">{children}</h3>
);

function VariantItem({ index, onRemove }: { index: number, onRemove: (index: number) => void }) {
    const form = useFormContext<ProductFormValues>();
    const { ref, attributes, listeners } = useSortableItem(`variant-${index}`);
    
    return (
        <div ref={ref} className="flex items-start gap-2 rounded-md border p-4 bg-muted/50">
            <div className="flex-grow space-y-2">
                <FormField control={form.control} name={`variants.${index}.name`} render={({ field }) => (<FormItem><FormLabel>Nombre Variante</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <div className="grid grid-cols-2 gap-2">
                    <FormField control={form.control} name={`variants.${index}.price`} render={({ field }) => (<FormItem><FormLabel>Precio</FormLabel>{renderPriceInput(field)}<FormMessage /></FormItem>)} />
                    <FormField control={form.control} name={`variants.${index}.sale_price`} render={({ field }) => (<FormItem><FormLabel>Oferta</FormLabel>{renderPriceInput(field)}<FormMessage /></FormItem>)} />
                </div>
                <FormField control={form.control} name={`variants.${index}.stock`} render={({ field }) => (<FormItem><FormLabel>Stock</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
            </div>
            <div className="flex flex-col items-center gap-2 pt-2">
                 <Button type="button" variant="ghost" size="icon" {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing">
                    <GripVertical className="h-5 w-5" />
                </Button>
                <Button type="button" variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive hover:bg-transparent" onClick={() => onRemove(index)}>
                    <Trash2 className="h-5 w-5" />
                </Button>
            </div>
        </div>
    );
}

interface ImageObject {
  id: string;
  preview: string;
  file: File;
}

export function ProductForm({ isOpen, onOpenChange, onSave, product, categories, occasions, isSaving }: ProductFormProps) {
  const { toast } = useToast();
  const [imageObjects, setImageObjects] = useState<ImageObject[]>([]);
  const [isOccasionsPopoverOpen, setOccasionsPopoverOpen] = useState(false);
  const sensors = [useSensor(PointerSensor)];

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
        has_variants: false,
        variants: [],
    }
  });

  const { fields, append, remove, move } = useFieldArray({ control: form.control, name: "variants" });
  const hasVariants = form.watch('has_variants');

  useEffect(() => {
    if (isOpen) {
      if (product) {
        form.reset({
          name: product.name,
          code: product.code,
          description: product.description || '',
          category_id: String(product.category.id),
          occasion_ids: product.occasions?.map(o => o.id),
          tags: product.tags?.join(', ') || '',
          has_variants: product.has_variants,
          price: product.price,
          sale_price: product.sale_price,
          stock: product.stock,
          variants: product.variants || [],
          care: product.care || '',
          includes: product.includes || '',
          dimensions: product.dimensions || '',
        });
        const existingImages = product.images?.map((img, index) => ({
            id: `existing-${img.id || index}`,
            preview: img.src,
            file: new File([], ''), // Placeholder file
        })) || [];
        setImageObjects(existingImages);
      } else {
        form.reset({
            name: '', code: '', description: '', occasion_ids: [],
            tags: '', has_variants: false, price: 0, sale_price: undefined,
            stock: 0, variants: [], care: '', includes: '', dimensions: '',
        });
        setImageObjects([]);
      }
    }
  }, [product, isOpen, form]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const newImageObjects = files.map((file) => ({
        id: `new-${file.name}-${Date.now()}`,
        preview: URL.createObjectURL(file),
        file,
      }));
      setImageObjects(prev => [...prev, ...newImageObjects]);
    }
  };
  
  function handleVariantDragEnd(event: DragEndEvent) {
    const {active, over} = event;
    if (active.id !== over?.id) {
        const oldIndex = fields.findIndex(item => `variant-${item.id}` === active.id);
        const newIndex = fields.findIndex(item => `variant-${item.id}` === over!.id);
        move(oldIndex, newIndex);
    }
  }

  const handleImageDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
        const oldIndex = imageObjects.findIndex((img) => img.id === active.id);
        const newIndex = imageObjects.findIndex((img) => img.id === over.id);
        if (oldIndex !== -1 && newIndex !== -1) {
            setImageObjects((items) => arrayMove(items, oldIndex, newIndex));
        }
    }
  }

  const onSubmit = (data: ProductFormValues) => {
    const imageFiles = imageObjects.map(obj => obj.file).filter(file => file.size > 0);
    if (!product && imageFiles.length === 0) {
      toast({ title: 'Imágenes Requeridas', description: 'Debes subir al menos una imagen para crear un producto.', variant: 'destructive' });
      return;
    }
    onSave(data, imageFiles, product?.id);
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl h-[90vh] flex flex-col p-0">
        <DialogHeader className="p-6 pb-4 sticky top-0 bg-background z-10">
          <DialogTitle className="font-headline text-2xl">{product ? 'Editar Producto' : 'Crear Producto'}</DialogTitle>
          <DialogDescription>Completa los detalles del producto. Los campos marcados con * son obligatorios.</DialogDescription>
        </DialogHeader>
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex-1 overflow-y-auto px-6 space-y-6">
                
                {/* --- INFORMACIÓN BÁSICA --- */}
                <SectionTitle>Información Básica</SectionTitle>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField control={form.control} name="name" render={({ field }) => ( <FormItem className="md:col-span-2"><FormLabel>Nombre del Producto *</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
                    <FormField control={form.control} name="code" render={({ field }) => ( <FormItem><FormLabel>Código/SKU *</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
                </div>
                <FormField control={form.control} name="description" render={({ field }) => ( <FormItem><FormLabel>Descripción</FormLabel><FormControl><Textarea {...field} value={field.value ?? ''} rows={4} /></FormControl><FormMessage /></FormItem> )} />
                
                <Separator className="my-6" />

                {/* --- PRECIOS E INVENTARIO --- */}
                 <SectionTitle>Precio e Inventario</SectionTitle>
                <FormField control={form.control} name="has_variants" render={({ field }) => (<FormItem className="flex flex-row items-center justify-between rounded-lg border p-4"><div className="space-y-0.5"><FormLabel className="text-base">¿Este producto tiene múltiples variantes?</FormLabel><FormDescription>Activa esto si el producto tiene diferentes tamaños o precios (ej: 50, 100, 200 rosas).</FormDescription></div><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl></FormItem>)} />
                
                {hasVariants ? (
                    <div className="space-y-4">
                        <DndContext sensors={sensors} onDragEnd={handleVariantDragEnd} collisionDetection={closestCenter}>
                            <SortableContext items={fields.map(f => `variant-${f.id}`)} strategy={verticalListSortingStrategy}>
                                {fields.map((field, index) => (
                                    <VariantItem key={field.id} index={index} onRemove={remove} />
                                ))}
                            </SortableContext>
                        </DndContext>
                        <Button type="button" variant="outline" size="sm" onClick={() => append({ name: '', price: 0, sale_price: undefined, stock: 0 })}><PlusCircle className="mr-2 h-4 w-4" />Agregar Variante</Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <FormField control={form.control} name="price" render={({ field }) => ( <FormItem><FormLabel>Precio *</FormLabel>{renderPriceInput(field)}<FormMessage /></FormItem> )} />
                        <FormField control={form.control} name="sale_price" render={({ field }) => ( <FormItem><FormLabel>Precio de Oferta</FormLabel>{renderPriceInput(field)}<FormMessage /></FormItem> )} />
                        <FormField control={form.control} name="stock" render={({ field }) => ( <FormItem><FormLabel>Stock *</FormLabel><FormControl><Input type="number" step="1" {...field} /></FormControl><FormMessage /></FormItem> )} />
                    </div>
                )}

                <Separator className="my-6" />

                {/* --- ORGANIZACIÓN --- */}
                <SectionTitle>Organización</SectionTitle>
                <FormField control={form.control} name="category_id" render={({ field }) => (
                    <FormItem><FormLabel>Categoría *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecciona una categoría" /></SelectTrigger></FormControl>
                            <SelectContent>{categories.map((cat) => (<SelectItem key={cat.id} value={String(cat.id)}>{cat.name}</SelectItem>))}</SelectContent>
                        </Select><FormMessage />
                    </FormItem>
                )} />
                <FormField control={form.control} name="occasion_ids" render={({ field }) => (
                    <FormItem className="flex flex-col"><FormLabel>Ocasiones</FormLabel>
                        <Popover open={isOccasionsPopoverOpen} onOpenChange={setOccasionsPopoverOpen}><PopoverTrigger asChild><Button variant="outline" role="combobox" aria-expanded={isOccasionsPopoverOpen} className="justify-between">{field.value && field.value.length > 0 ? `${field.value.length} seleccionada(s)` : "Selecciona ocasiones..."}</Button></PopoverTrigger>
                            <PopoverContent className="w-[300px] p-0"><Command><CommandInput placeholder="Buscar ocasión..." />
                                <CommandList><CommandEmpty>No se encontró la ocasión.</CommandEmpty><CommandGroup>
                                    {occasions.map(occasion => (
                                        <CommandItem key={occasion.id} value={occasion.name} onSelect={() => {
                                            const selected = field.value || [];
                                            const isSelected = selected.includes(occasion.id);
                                            field.onChange(isSelected ? selected.filter(id => id !== occasion.id) : [...selected, occasion.id]);
                                        }}>
                                            <Check className={cn("mr-2 h-4 w-4", (field.value || []).includes(occasion.id) ? "opacity-100" : "opacity-0")} />
                                            {occasion.name}
                                        </CommandItem>
                                    ))}
                                </CommandGroup></CommandList>
                            </Command></PopoverContent>
                        </Popover><FormMessage />
                    </FormItem>
                )} />
                <FormField control={form.control} name="tags" render={({ field }) => ( <FormItem><FormLabel>Etiquetas</FormLabel><FormControl><Input placeholder="Ej: más vendido, nuevo, oferta" {...field} value={field.value ?? ''} /></FormControl><FormDescription>Separadas por comas.</FormDescription><FormMessage /></FormItem> )} />

                <Separator className="my-6" />

                {/* --- DETALLES ADICIONALES --- */}
                <SectionTitle>Detalles Adicionales</SectionTitle>
                 <FormField control={form.control} name="includes" render={({ field }) => ( <FormItem><FormLabel>Incluye</FormLabel><FormControl><Input placeholder="Ej: 12 rosas, follaje, listón..." {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem> )} />
                 <FormField control={form.control} name="dimensions" render={({ field }) => ( <FormItem><FormLabel>Dimensiones</FormLabel><FormControl><Input placeholder="Ej: Aprox. 60cm de alto" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem> )} />
                 <FormField control={form.control} name="care" render={({ field }) => ( <FormItem><FormLabel>Cuidados</FormLabel><FormControl><Textarea placeholder="Ej: Mantener en agua fresca..." {...field} value={field.value ?? ''} rows={3} /></FormControl><FormMessage /></FormItem> )} />

                <Separator className="my-6" />

                {/* --- MULTIMEDIA --- */}
                <SectionTitle>Imágenes</SectionTitle>
                 <div className="space-y-2">
                    <FormLabel htmlFor="images">Subir Imágenes *</FormLabel>
                    <FormControl><Input id="images" type="file" multiple onChange={handleImageChange} accept="image/png,image/jpeg,image/webp" /></FormControl>
                </div>
                {(imageObjects.length > 0) && (
                  <DndContext sensors={sensors} onDragEnd={handleImageDragEnd} collisionDetection={closestCenter}>
                    <SortableContext items={imageObjects.map(img => img.id)} strategy={horizontalListSortingStrategy}>
                      <div className="flex flex-wrap gap-4">
                        {imageObjects.map((imgObj, index) => (
                          <SortableItem key={imgObj.id} id={imgObj.id}>
                            {(attributes, listeners) => (
                              <div className="relative w-28 h-28 group">
                                <Image
                                  src={imgObj.preview}
                                  alt={`Preview ${index}`}
                                  fill
                                  className="rounded-md object-cover"
                                />
                                {index === 0 && (
                                  <Badge className="absolute -top-2 -right-2 z-10">Principal</Badge>
                                )}
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  {...attributes}
                                  {...listeners}
                                  className="absolute bottom-1 left-1 h-7 w-7 z-10 opacity-70 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing bg-background/50 hover:bg-background"
                                >
                                  <GripVertical className="h-5 w-5" />
                                </Button>
                              </div>
                            )}
                          </SortableItem>
                        ))}
                      </div>
                    </SortableContext>
                  </DndContext>
                )}
            </form>
        </FormProvider>
        <DialogFooter className="p-6 pt-4 mt-auto sticky bottom-0 bg-background z-10">
            <DialogClose asChild><Button type="button" variant="secondary" disabled={isSaving}>Cancelar</Button></DialogClose>
            <Button type="button" onClick={form.handleSubmit(onSubmit)} loading={isSaving}>Guardar Producto</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
