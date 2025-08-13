
'use client';

import { useEffect, useState, useRef } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ProductCategory } from '@/lib/product-data';
import { Checkbox } from '@/components/ui/checkbox';
import Image from 'next/image';

const categorySchema = z.object({
  name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
  prefix: z.string().optional(),
  description: z.string().min(10, 'La descripción es muy corta.'),
  image_url: z.string().optional(),
  is_primary: z.boolean().optional(),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

interface CategoryFormProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSave: (data: CategoryFormValues, imageFile: File | null, id?: number) => void;
  category: ProductCategory | null;
  isSaving: boolean;
}

export function CategoryForm({ isOpen, onOpenChange, onSave, category, isSaving }: CategoryFormProps) {
  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      is_primary: false,
    }
  });
  
  const { watch, setValue } = form;
  const nameValue = watch('name');

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (nameValue) {
      setValue('prefix', nameValue.substring(0, 3).toUpperCase());
    } else {
      setValue('prefix', '');
    }
  }, [nameValue, setValue]);
  
  useEffect(() => {
    if (isOpen) {
        if (category) {
            form.reset({
                name: category.name,
                prefix: category.prefix,
                description: category.description,
                image_url: category.image_url,
                is_primary: category.is_primary,
            });
            setImagePreview(category.image_url);
        } else {
            form.reset({ name: '', prefix: '', description: '', image_url: '', is_primary: false });
            setImagePreview(null);
        }
        setImageFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }
  }, [category, isOpen, form]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const onSubmit = (data: CategoryFormValues) => {
    onSave(data, imageFile, category?.id);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">{category ? 'Editar Categoría' : 'Crear Categoría'}</DialogTitle>
          <DialogDescription>{category ? 'Modifica los detalles de la categoría.' : 'Completa el formulario para crear una nueva categoría.'}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4 max-h-[70vh] overflow-y-auto px-2">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                    <FormItem className="md:col-span-2">
                    <FormLabel>Nombre</FormLabel>
                    <FormControl>
                        <Input placeholder="Arreglos florales" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                 <FormField
                control={form.control}
                name="prefix"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Prefijo</FormLabel>
                    <FormControl>
                        <Input placeholder="ARR" {...field} readOnly className="font-mono uppercase"/>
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
                    <Textarea placeholder="Breve descripción de la categoría..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="space-y-2">
              <FormLabel htmlFor="image">Imagen de la Categoría</FormLabel>
              {imagePreview && (
                <div className="relative w-full h-32">
                   <Image src={imagePreview} alt="Previsualización" layout="fill" objectFit="contain" className="rounded-md" />
                </div>
              )}
              <FormControl>
                 <Input 
                    id="image" 
                    type="file" 
                    onChange={handleImageChange}
                    accept="image/png, image/jpeg, image/webp"
                    ref={fileInputRef}
                />
              </FormControl>
              <FormMessage />
            </div>

            <FormField
              control={form.control}
              name="is_primary"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>
                      Categoría Principal
                    </FormLabel>
                    <FormDescription>
                      Marcar si esta categoría debe aparecer en la sección principal de la página de inicio.
                    </FormDescription>
                  </div>
                </FormItem>
              )}
            />
            <DialogFooter className="pt-4 sticky bottom-0 bg-background py-3 -mx-2 px-2">
              <DialogClose asChild>
                <Button type="button" variant="secondary" disabled={isSaving}>Cancelar</Button>
              </DialogClose>
              <Button type="submit" loading={isSaving}>Guardar</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
