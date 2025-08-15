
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
import { Stepper, useStepper, Step, StepperFooter } from '@/components/ui/stepper';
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

const StepperForm = ({ categories, occasions }: { categories: ProductCategory[], occasions: Occasion[] }) => {
    const { control, formState, watch } = useFormContext<ProductFormValues>();
    const hasVariants = watch('has_variants');
    const [tagInput, setTagInput] = useState('');
    const [imagePreviews, setImagePreviews] = useState<string[]>([]);
    const [imageFiles, setImageFiles] = useState<File[]>([]);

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

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) {
        const files = Array.from(e.target.files);
        setImageFiles(files); // This should be lifted up
        const newPreviews = files.map(file => URL.createObjectURL(file));
        setImagePreviews(newPreviews);
      }
    };

    const removeImage = (index: number) => {
      const newFiles = [...imageFiles];
      const newPreviews = [...imagePreviews];
      newFiles.splice(index, 1);
      newPreviews.splice(index, 1);
      setImageFiles(newFiles); // Lift up
      setImagePreviews(newPreviews);
    };
    
    const handleTagInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setTagInput(e.target.value);
        control.setValue('tags', e.target.value.split(',').map(tag => tag.trim()).filter(Boolean));
    };

    const STEPS = [
        { label: "Detalles", fields: ["name", "category_id", "price", "stock", "description"] },
        ...(hasVariants ? [{ label: "Variantes", fields: ["variants"] }] : []),
        { label: "Imágenes y Ocasiones", fields: ["images", "occasion_ids", "tags", "care", "includes", "dimensions"] }
    ];

    return (
        <Stepper initialStep={0} steps={STEPS}>
            <div className="flex-grow overflow-y-auto px-1">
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
                                          <FormField control={control} name={`variants.${index}.name`} render={({ field }) => (<FormItem><FormLabel>Nombre *</FormLabel><FormControl><Input placeholder="Ej: Chico" {...field} /></FormControl><FormMessage /></FormItem>)} />
                                          <FormField control={control} name={`variants.${index}.code`} render={({ field }) => (<FormItem><FormLabel>SKU (Opcional)</FormLabel><FormControl><Input placeholder="EJ: P001-S" {...field} /></FormControl><FormMessage /></FormItem>)} />
                                      </div>
                                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                          <FormField control={control} name={`variants.${index}.price`} render={({ field }) => (<FormItem><FormLabel>Precio *</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>)} />
                                          <FormField control={control} name={`variants.${index}.sale_price`} render={({ field }) => (<FormItem><FormLabel>Oferta</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>)} />
                                          <FormField control={control} name={`variants.${index}.stock`} render={({ field }) => (<FormItem><FormLabel>Stock *</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                                      </div>
                                      <Button type="button" variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10" onClick={() => remove(index)}><Trash2 className="h-4 w-4 mr-2" />Quitar Variante</Button>
                                    </div>
                                  </SortableItem>
                                ))}
                                </SortableContext>
                            </DndContext>
                        </ScrollArea>
                        <Button type="button" variant="outline" size="sm" onClick={() => append({ name: '', price: undefined, stock: undefined, sale_price: '', code: '' })}><PlusCircle className="mr-2 h-4 w-4" />Agregar Variante</Button>
                        <FormField control={control} name="variants" render={({ field }) => ( <FormMessage /> )}/>
                    </div>
                  </Stepper.Step>
                )}
                <Stepper.Step index={hasVariants ? 2 : 1}>
                   <div className="space-y-4 py-4">
                      <div className="space-y-2">
                            <FormLabel htmlFor="images">Imágenes del Producto *</FormLabel>
                            <FormControl><Input id="images" type="file" multiple onChange={handleImageChange} accept="image/png, image/jpeg, image/webp" /></FormControl>
                            <FormDescription>La primera imagen será la principal. Sube al menos una.</FormDescription>
                            {imagePreviews.length > 0 && (
                            <div className="flex flex-wrap gap-4 pt-2">
                                {imagePreviews.map((preview, index) => (
                                <div key={index} className="relative w-24 h-24">
                                    <Image src={preview} alt={`Previsualización ${index + 1}`} fill className="rounded-md object-cover"/>
                                    {index === 0 && <Badge className="absolute -top-2 -right-2">Principal</Badge>}
                                    <Button type="button" variant="destructive" size="icon" className="absolute -top-2 -left-2 h-6 w-6 rounded-full" onClick={() => removeImage(index)}><X className="h-4 w-4" /></Button>
                                </div>
                                ))}
                            </div>
                            )}
                        </div>
                      <FormField
                        control={control}
                        name="occasion_ids"
                        render={({ field }) => (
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
                        <FormField control={control} name="tags" render={({ field }) => (
                            <FormItem><FormLabel>Etiquetas</FormLabel><FormControl><Input placeholder="Más vendido, Nuevo, Popular" value={tagInput} onChange={handleTagInputChange} /></FormControl><FormDescription>Separa las etiquetas con comas.</FormDescription><FormMessage /></FormItem>
                        )} />
                  </div>
                </Stepper.Step>
            </div>
        </Stepper>
    );
};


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
        sale_price: undefined,
        stock: undefined,
        tags: [],
        occasion_ids: [],
        variants: [],
    }
  });
  
  const hasVariants = form.watch('has_variants');
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  
  const steps = useMemo(() => [
    { label: "Detalles" },
    ...(hasVariants ? [{ label: "Variantes" }] : []),
    { label: "Imágenes y Ocasiones" }
  ], [hasVariants]);
  
  const { prevStep, nextStep, activeStep, isLastStep, isFirstStep, setStep } = useStepper();

  useEffect(() => {
    if (isOpen) {
      if (product) {
        const productOccasionIds = product.occasions?.map(o => o.id) || [];
        form.reset({
          name: product.name,
          description: product.description || '',
          price: product.price || undefined,
          sale_price: product.sale_price || undefined,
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
        setImageFiles([]);
      } else {
        form.reset({
            name: '',
            description: '',
            price: undefined,
            sale_price: undefined,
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
        setImageFiles([]);
      }
    }
  }, [product, isOpen, form]);

  const handleSave = (data: ProductFormValues) => {
    onSave(data, imageFiles, product?.id);
  }
  
  const handleNext = async () => {
      let fieldsToValidate: (keyof ProductFormValues)[] = [];
      const currentStepConfig = steps[activeStep];
      
      if (currentStepConfig.label === "Detalles") {
          fieldsToValidate.push('name', 'category_id');
          if (!form.getValues('has_variants')) {
              fieldsToValidate.push('price', 'stock');
          }
      } else if (currentStepConfig.label === "Variantes") {
          fieldsToValidate.push('variants');
      }

      const isValid = await form.trigger(fieldsToValidate);
      if (isValid) {
          nextStep();
      }
  };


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
            <form onSubmit={form.handleSubmit(handleSave)} className="flex-grow flex flex-col gap-4 overflow-hidden">
                 <Stepper initialStep={0} steps={steps}>
                    <div className="flex-grow overflow-y-auto px-1">
                        <Stepper.Step index={0}>
                          <div className="space-y-4 py-4">
                            <FormField control={form.control} name="name" render={({ field }) => (
                                <FormItem><FormLabel>Nombre del Producto *</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                            <FormField control={form.control} name="category_id" render={({ field }) => (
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
                            <FormField control={form.control} name="description" render={({ field }) => (
                                <FormItem><FormLabel>Descripción</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                            <FormField control={form.control} name="has_variants" render={({ field }) => (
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
                                    <FormField control={form.control} name="price" render={({ field }) => (
                                        <FormItem><FormLabel>Precio *</FormLabel><div className="relative"><DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><FormControl><Input type="number" step="0.01" className="pl-8" {...field} /></FormControl></div><FormMessage /></FormItem>
                                    )} />
                                    <FormField control={form.control} name="sale_price" render={({ field }) => (
                                        <FormItem><FormLabel>Precio de Oferta</FormLabel><div className="relative"><DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><FormControl><Input type="number" step="0.01" className="pl-8" {...field} /></FormControl></div><FormMessage /></FormItem>
                                    )} />
                                    <FormField control={form.control} name="stock" render={({ field }) => (
                                        <FormItem><FormLabel>Stock *</FormLabel><FormControl><Input type="number" step="1" {...field} /></FormControl><FormMessage /></FormItem>
                                    )} />
                                </div>
                            )}
                          </div>
                        </Stepper.Step>
                        {hasVariants && (
                          <Stepper.Step index={1}>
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
                                                  <FormField control={form.control} name={`variants.${index}.name`} render={({ field }) => (<FormItem><FormLabel>Nombre *</FormLabel><FormControl><Input placeholder="Ej: Chico" {...field} /></FormControl><FormMessage /></FormItem>)} />
                                                  <FormField control={form.control} name={`variants.${index}.code`} render={({ field }) => (<FormItem><FormLabel>SKU (Opcional)</FormLabel><FormControl><Input placeholder="EJ: P001-S" {...field} /></FormControl><FormMessage /></FormItem>)} />
                                              </div>
                                              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                                  <FormField control={form.control} name={`variants.${index}.price`} render={({ field }) => (<FormItem><FormLabel>Precio *</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>)} />
                                                  <FormField control={form.control} name={`variants.${index}.sale_price`} render={({ field }) => (<FormItem><FormLabel>Oferta</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>)} />
                                                  <FormField control={form.control} name={`variants.${index}.stock`} render={({ field }) => (<FormItem><FormLabel>Stock *</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                                              </div>
                                              <Button type="button" variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10" onClick={() => remove(index)}><Trash2 className="h-4 w-4 mr-2" />Quitar Variante</Button>
                                            </div>
                                          </SortableItem>
                                        ))}
                                        </SortableContext>
                                    </DndContext>
                                </ScrollArea>
                                <Button type="button" variant="outline" size="sm" onClick={() => append({ name: '', price: undefined, stock: undefined, sale_price: '', code: '' })}><PlusCircle className="mr-2 h-4 w-4" />Agregar Variante</Button>
                                <FormField control={form.control} name="variants" render={() => ( <FormMessage /> )}/>
                            </div>
                          </Stepper.Step>
                        )}
                        <Stepper.Step index={hasVariants ? 2 : 1}>
                           <div className="space-y-4 py-4">
                              <div className="space-y-2">
                                    <FormLabel htmlFor="images">Imágenes del Producto</FormLabel>
                                    <FormControl><Input id="images" type="file" multiple onChange={handleImageChange} accept="image/png, image/jpeg, image/webp" /></FormControl>
                                    <FormDescription>La primera imagen será la principal.</FormDescription>
                                    {imagePreviews.length > 0 && (
                                    <div className="flex flex-wrap gap-4 pt-2">
                                        {imagePreviews.map((preview, index) => (
                                        <div key={index} className="relative w-24 h-24">
                                            <Image src={preview} alt={`Previsualización ${index + 1}`} fill className="rounded-md object-cover"/>
                                            {index === 0 && <Badge className="absolute -top-2 -right-2">Principal</Badge>}
                                            <Button type="button" variant="destructive" size="icon" className="absolute -top-2 -left-2 h-6 w-6 rounded-full" onClick={() => removeImage(index)}><X className="h-4 w-4" /></Button>
                                        </div>
                                        ))}
                                    </div>
                                    )}
                                </div>
                              <FormField
                                control={form.control}
                                name="occasion_ids"
                                render={({ field }) => (
                                    <FormItem>
                                    <div className="mb-4">
                                        <FormLabel className="text-base">Ocasiones</FormLabel>
                                        <FormDescription>Selecciona las ocasiones para las que este producto es adecuado.</FormDescription>
                                    </div>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                    {occasions.map((occasion) => (
                                        <FormField
                                        key={occasion.id}
                                        control={form.control}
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
                                  <FormField control={form.control} name="care" render={({ field }) => (<FormItem><FormLabel>Cuidados</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                                  <FormField control={form.control} name="includes" render={({ field }) => (<FormItem><FormLabel>Incluye</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                                </div>
                                <FormField control={form.control} name="tags" render={({ field }) => (
                                    <FormItem><FormLabel>Etiquetas</FormLabel><FormControl><Input placeholder="Más vendido, Nuevo, Popular" value={field.value?.join(', ') || ''} onChange={(e) => field.onChange(e.target.value.split(',').map(tag => tag.trim()))} /></FormControl><FormDescription>Separa las etiquetas con comas.</FormDescription><FormMessage /></FormItem>
                                )} />
                          </div>
                        </Stepper.Step>
                    </div>
                 </Stepper>
            </form>
        </FormProvider>
        <DialogFooter className="mt-auto border-t pt-4 bg-background z-10 sticky bottom-0">
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={isSaving}>Cancelar</Button>
          <div className="flex-grow" />
          {!isFirstStep && <Button type="button" variant="outline" onClick={prevStep}>Anterior</Button>}
          {isLastStep ? (
              <Button type="button" loading={isSaving} onClick={form.handleSubmit(handleSave)}>Guardar Producto</Button>
          ) : (
              <Button type="button" onClick={handleNext}>Siguiente</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
