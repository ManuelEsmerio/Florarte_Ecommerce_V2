
'use client';

import * as React from 'react';
import { useEffect, useState, useMemo } from 'react';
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
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Product, ProductCategory, Occasion, ProductVariant } from '@/lib/definitions';
import { DollarSign, Trash2, PlusCircle, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { Switch } from '@/components/ui/switch';
import { Stepper, useStepper, Step } from '@/components/ui/stepper';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { SortableItem } from '@/components/SortableItem';
import { DndContext, closestCenter, DragEndEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';


const variantSchema = z.object({
  id: z.number().optional(),
  name: z.string().min(1, "El nombre de la variante es requerido."),
  price: z.coerce.number({ required_error: 'El precio es requerido.'}).positive("El precio debe ser mayor a 0."),
  sale_price: z.coerce.number().positive("Debe ser un número positivo.").optional().nullable().or(z.literal('')),
  stock: z.coerce.number({ required_error: 'El stock es requerido.'}).int().min(0, "El stock no puede ser negativo."),
  code: z.string().optional().nullable(),
});

const productSchema = z.object({
  name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
  description: z.string().optional(),
  care: z.string().optional(),
  includes: z.string().optional(),
  dimensions: z.string().optional(),
  has_variants: z.boolean(),
  price: z.coerce.number().optional(),
  sale_price: z.coerce.number().positive("Debe ser un número positivo.").optional().nullable().or(z.literal('')),
  stock: z.coerce.number().int().optional(),
  category_id: z.coerce.number({ required_error: 'Debes seleccionar una categoría.' }).positive('La categoría es requerida.'),
  tags: z.array(z.string()).optional(),
  occasion_ids: z.array(z.number()).optional(),
  variants: z.array(variantSchema).optional(),
}).superRefine((data, ctx) => {
    if (!data.has_variants) {
      if (data.price === undefined || data.price === null || data.price <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "El precio es requerido si no hay variantes.",
          path: ["price"],
        });
      }
      if (data.stock === undefined || data.stock === null || data.stock < 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "El stock es requerido si no hay variantes.",
          path: ["stock"],
        });
      }
    }
    if(data.has_variants && (!data.variants || data.variants.length === 0)) {
       ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Debes agregar al menos una variante.",
          path: ["variants"],
        });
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

export function ProductForm({
  isOpen, onOpenChange, onSave, product, categories, occasions, isSaving
}: ProductFormProps) {
  
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
        name: '',
        description: '',
        care: '',
        includes: '',
        dimensions: '',
        has_variants: false,
        price: undefined,
        sale_price: '',
        stock: undefined,
        tags: [],
        occasion_ids: [],
        variants: [],
    }
  });

  const { control, watch, handleSubmit, trigger, getValues } = form;
  
  const hasVariants = watch('has_variants');
  const [tagInput, setTagInput] = useState('');
  
  // Use a state that can hold both Files and existing image URLs
  const [imageSources, setImageSources] = useState<(File | string)[]>([]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setImageSources(prev => [...prev, ...files]);
    }
  };

  const removeImage = (index: number) => {
    setImageSources(prev => prev.filter((_, i) => i !== index));
  };
    
  const handleTagInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setTagInput(e.target.value);
      form.setValue('tags', e.target.value.split(',').map(tag => tag.trim()).filter(Boolean));
  };

  const imagePreviews = useMemo(() => {
    return imageSources.map(source => 
        typeof source === 'string' ? source : URL.createObjectURL(source)
    );
  }, [imageSources]);
  
  useEffect(() => {
    if (isOpen) {
      if (product) {
        const productOccasionIds = product.occasions?.map(o => o.id) || [];
        form.reset({
          name: product.name,
          description: product.description || '',
          price: product.price || undefined,
          sale_price: product.sale_price || '',
          stock: product.stock,
          category_id: product.category.id,
          tags: product.tags || [],
          has_variants: product.has_variants,
          variants: product.variants || [],
          occasion_ids: productOccasionIds,
          care: product.care || '',
          includes: product.includes || '',
          dimensions: product.dimensions || '',
        });
        setTagInput(product.tags?.join(', ') || '');
        setImageSources(product.images?.map(img => img.src) || []);
      } else {
        form.reset({
            name: '',
            description: '',
            price: undefined,
            sale_price: '',
            stock: undefined,
            category_id: undefined,
            tags: [],
            has_variants: false,
            variants: [],
            occasion_ids: [],
            care: '',
            includes: '',
            dimensions: '',
        });
        setTagInput('');
        setImageSources([]);
      }
    }
  }, [product, isOpen, form]);

  const handleSave = (data: ProductFormValues) => {
    const imageFiles = imageSources.filter(source => source instanceof File) as File[];
    onSave(data, imageFiles, product?.id);
  };
  
  const steps = useMemo(() => [
    { label: "Detalles", fields: ['name', 'category_id', 'price', 'stock'] },
    ...(hasVariants ? [{ label: "Variantes", fields: ['variants'] }] : []),
    { label: "Imágenes y Ocasiones", fields: [] }
  ], [hasVariants]);


  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange} modal={true}>
      <DialogContent 
        className="sm:max-w-3xl h-[90vh] flex flex-col"
        onInteractOutside={(e) => { if (isSaving) e.preventDefault(); }}
      >
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">
            {product ? 'Editar Producto' : 'Crear Producto'}
          </DialogTitle>
          <DialogDescription>
            Sigue los pasos para configurar el producto. Los campos con * son requeridos.
          </DialogDescription>
        </DialogHeader>
        
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(handleSave)} className="flex-1 flex flex-col min-h-0">
             <Stepper steps={steps} className="border-b pb-4 mb-4">
                <div className="flex-1 overflow-y-auto min-h-0 pr-4 -mr-4">
                    <Stepper.Step index={0}>
                        <div className="space-y-4 py-4">
                        <FormField control={control} name="name" render={({ field }) => (
                            <FormItem><FormLabel>Nombre del Producto *</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={control} name="category_id" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Categoría *</FormLabel>
                                <Select onValueChange={(value) => field.onChange(Number(value))} value={String(field.value || '')}>
                                    <FormControl><SelectTrigger><SelectValue placeholder="Selecciona una categoría" /></SelectTrigger></FormControl>
                                    <SelectContent>
                                        {categories.map((cat) => (
                                            <SelectItem key={cat.id} value={String(cat.id)} disabled={!!cat.parent_id}>{cat.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <FormField control={control} name="description" render={({ field }) => (
                            <FormItem><FormLabel>Descripción</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={control} name="has_variants" render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                                <div className="space-y-0.5">
                                    <FormLabel>Este producto tiene múltiples variantes</FormLabel>
                                    <FormDescription> (Ej: diferentes tamaños o precios)</FormDescription>
                                </div>
                                <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                            </FormItem>
                        )}/>
                        {!hasVariants && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <FormField control={control} name="price" render={({ field }) => (
                                    <FormItem><FormLabel>Precio *</FormLabel><div className="relative"><DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><FormControl><Input type="number" step="0.01" className="pl-8" {...field} /></FormControl></div><FormMessage /></FormItem>
                                )} />
                                <FormField control={control} name="sale_price" render={({ field }) => (
                                    <FormItem><FormLabel>Precio de Oferta</FormLabel><div className="relative"><DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><FormControl><Input type="number" step="0.01" className="pl-8" {...field} /></FormControl></div><FormMessage /></FormItem>
                                )} />
                                <FormField control={control} name="stock" render={({ field }) => (
                                    <FormItem><FormLabel>Stock *</FormLabel><FormControl><Input type="number" step="1" {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                            </div>
                        )}
                        </div>
                    </Stepper.Step>
                    
                    {hasVariants && (
                        <Stepper.Step index={1}>
                            <ProductVariantsForm />
                        </Stepper.Step>
                    )}
                    
                    <Stepper.Step index={hasVariants ? 2 : 1}>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <FormLabel htmlFor="images">Imágenes del Producto</FormLabel>
                                <FormControl><Input id="images" type="file" multiple onChange={handleImageChange} accept="image/png, image/jpeg, image/webp" /></FormControl>
                                <FormDescription>La primera imagen será la principal. Arrastra para reordenar.</FormDescription>
                                {imagePreviews.length > 0 && (
                                <DndContext sensors={useSensors(useSensor(PointerSensor))} onDragEnd={({active, over}) => {
                                    if (over && active.id !== over.id) {
                                        setImageSources(arrayMove(imageSources, imageSources.findIndex(s => s === active.id), imageSources.findIndex(s => s === over.id)))
                                    }
                                }}>
                                    <SortableContext items={imageSources} strategy={verticalListSortingStrategy}>
                                    <div className="flex flex-wrap gap-4 pt-2">
                                        {imageSources.map((source, index) => (
                                            <SortableItem key={typeof source === 'string' ? source : source.name} id={source}>
                                                <div className="relative w-24 h-24">
                                                    <Image src={imagePreviews[index]} alt={`Previsualización ${index + 1}`} fill className="rounded-md object-cover"/>
                                                    {index === 0 && <Badge className="absolute -top-2 -right-2">Principal</Badge>}
                                                    <Button type="button" variant="destructive" size="icon" className="absolute -top-2 -left-2 h-6 w-6 rounded-full" onClick={() => removeImage(index)}><X className="h-4 w-4" /></Button>
                                                </div>
                                            </SortableItem>
                                        ))}
                                    </div>
                                    </SortableContext>
                                </DndContext>
                                )}
                            </div>
                            <FormField
                            control={control}
                            name="occasion_ids"
                            render={() => (
                                <FormItem>
                                <div className="mb-4">
                                    <FormLabel className="text-base">Ocasiones</FormLabel>
                                    <FormDescription>Selecciona las ocasiones para las que este producto es adecuado.</FormDescription>
                                </div>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                {occasions.map((occasion) => (
                                    <FormField
                                    key={occasion.id}
                                    control={control}
                                    name="occasion_ids"
                                    render={({ field }) => {
                                        return (
                                        <FormItem
                                            key={occasion.id}
                                            className="flex flex-row items-start space-x-3 space-y-0"
                                        >
                                            <FormControl>
                                            <Checkbox
                                                checked={field.value?.includes(occasion.id)}
                                                onCheckedChange={(checked) => {
                                                return checked
                                                    ? field.onChange([...(field.value || []), occasion.id])
                                                    : field.onChange(
                                                        field.value?.filter(
                                                        (value) => value !== occasion.id
                                                        )
                                                    )
                                                }}
                                            />
                                            </FormControl>
                                            <FormLabel className="font-normal">
                                            {occasion.name}
                                            </FormLabel>
                                        </FormItem>
                                        )
                                    }}
                                    />
                                ))}
                                </div>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField control={control} name="care" render={({ field }) => (<FormItem><FormLabel>Cuidados</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                                <FormField control={control} name="includes" render={({ field }) => (<FormItem><FormLabel>Incluye</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                            </div>
                            <FormField control={control} name="tags" render={() => (
                                <FormItem><FormLabel>Etiquetas</FormLabel><FormControl><Input placeholder="Más vendido, Nuevo, Popular" value={tagInput} onChange={handleTagInputChange} /></FormControl><FormDescription>Separa las etiquetas con comas.</FormDescription><FormMessage /></FormItem>
                            )} />
                        </div>
                    </Stepper.Step>
                </div>
            </Stepper>
             <DialogFooter className="mt-auto border-t pt-4 bg-background z-10">
                <StepperFooter onCancel={() => onOpenChange(false)} isSaving={isSaving} />
            </DialogFooter>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}


function ProductVariantsForm() {
    const { control } = useFormContext<ProductFormValues>();
    const { fields, append, remove, move } = useFieldArray({
        control: control,
        name: "variants",
    });

    const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (over && active.id !== over.id) {
            const oldIndex = fields.findIndex((item) => item.id === active.id);
            const newIndex = fields.findIndex((item) => item.id === over.id);
            move(oldIndex, newIndex);
        }
    };
    
    return (
        <div className="space-y-4 py-4">
            <FormLabel>Variantes del Producto *</FormLabel>
            <FormDescription>Define los diferentes tamaños, precios o estilos de este producto. Arrastra para reordenar.</FormDescription>
            <ScrollArea className="h-72 w-full rounded-md border p-4">
                <DndContext sensors={sensors} onDragEnd={handleDragEnd} collisionDetection={closestCenter}>
                    <SortableContext items={fields.map(f => f.id)} strategy={verticalListSortingStrategy}>
                    {fields.map((field, index) => (
                    <SortableItem key={field.id} id={field.id}>
                        <div className="p-3 mb-2 border rounded-lg bg-muted/50 space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                           <FormField control={control} name={`variants.${index}.name`} render={({ field }) => (
                            <FormItem>
                                <FormLabel>Nombre *</FormLabel>
                                <FormControl><Input placeholder="Ej: Chico" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                           )} />
                           <FormField control={control} name={`variants.${index}.code`} render={({ field }) => (
                                <FormItem>
                                    <FormLabel>SKU (Opcional)</FormLabel>
                                    <FormControl><Input placeholder="EJ: P001-S" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                           )} />
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                           <FormField control={control} name={`variants.${index}.price`} render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Precio *</FormLabel>
                                    <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                           )} />
                           <FormField control={control} name={`variants.${index}.sale_price`} render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Oferta</FormLabel>
                                    <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                           )} />
                            <FormField control={control} name={`variants.${index}.stock`} render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Stock *</FormLabel>
                                    <FormControl><Input type="number" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                        </div>
                        <Button type="button" variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10" onClick={() => remove(index)}><Trash2 className="h-4 w-4 mr-2" />Quitar Variante</Button>
                        </div>
                    </SortableItem>
                    ))}
                    </SortableContext>
                </DndContext>
            </ScrollArea>
            <Button type="button" variant="outline" size="sm" onClick={() => append({ name: '', price: undefined, stock: undefined, sale_price: '', code: '' })}><PlusCircle className="mr-2 h-4 w-4" />Agregar Variante</Button>
            <FormField control={control} name="variants" render={() => ( <FormMessage /> )}/>
        </div>
    );
}

const StepperFooter = ({
  onCancel,
  isSaving,
}: {
  onCancel: () => void;
  isSaving: boolean;
}) => {
  const { isLastStep, isFirstStep, prevStep, nextStep, activeStep, steps } = useStepper();
  const { trigger, getValues } = useFormContext<ProductFormValues>();
  
  const handleNext = async () => {
      let fieldsToValidate: (keyof ProductFormValues | `variants.${number}.name` | `variants.${number}.price` | `variants.${number}.stock`)[] = [];
      const currentStepConfig = steps[activeStep];
      
      if (currentStepConfig && currentStepConfig.label === "Detalles") {
          fieldsToValidate.push('name', 'category_id');
          if (!getValues('has_variants')) {
              fieldsToValidate.push('price', 'stock');
          }
      } else if (currentStepConfig && currentStepConfig.label === "Variantes") {
          fieldsToValidate.push('variants');
      }

      const isValid = await trigger(fieldsToValidate as any);
      if (isValid) {
          nextStep();
      }
  };

  return (
    <div className={cn("flex items-center justify-end gap-2 w-full")}>
      <Button type="button" variant="ghost" onClick={onCancel} disabled={isSaving}>
        Cancelar
      </Button>
      <div className="flex-grow" />
      {!isFirstStep && (
        <Button type="button" variant="outline" onClick={prevStep}>
          Anterior
        </Button>
      )}
      {isLastStep ? (
        <Button type="submit" loading={isSaving}>
          Guardar Producto
        </Button>
      ) : (
        <Button type="button" onClick={handleNext}>
          Siguiente
        </Button>
      )}
    </div>
  );
};
