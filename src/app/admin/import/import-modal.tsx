// src/app/admin/import/import-modal.tsx
'use client';

import { useState, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { UploadCloud, File, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/AuthContext';
import { handleApiResponse } from '@/utils/handleApiResponse';

const importSchema = z.object({
  dataType: z.string().min(1, 'Debes seleccionar un tipo de dato.'),
  file: z.any()
    .refine(file => file?.size > 0, 'Debes seleccionar un archivo CSV.')
    .refine(file => file instanceof File, 'El valor debe ser un archivo.'),
});

type ImportFormValues = z.infer<typeof importSchema>;

const importOptions = [
  { value: 'products', label: 'Productos' },
  { value: 'customers', label: 'Usuarios' },
  { value: 'coupons', label: 'Cupones' },
  { value: 'shipping_zones', label: 'Zonas de Envío' },
  { value: 'categories', label: 'Categorías' },
  { value: 'occasions', label: 'Ocasiones' },
  { value: 'tags', label: 'Etiquetas' },
  { value: 'peak_dates', label: 'Fechas Pico' },
  { value: 'ads', label: 'Anuncios' },
];

interface ImportModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function ImportModal({ isOpen, onOpenChange }: ImportModalProps) {
  const { toast } = useToast();
  const { apiFetch } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);

  const form = useForm<ImportFormValues>({
    resolver: zodResolver(importSchema),
    defaultValues: {
      file: null,
    }
  });

  const { control, handleSubmit, setValue, watch, reset } = form;
  const file = watch('file');

  const handleFileDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === 'text/csv') {
        setValue('file', droppedFile, { shouldValidate: true });
      } else {
        toast({ title: 'Archivo no válido', description: 'Por favor, selecciona un archivo .csv', variant: 'destructive' });
      }
    }
  }, [setValue, toast]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setValue('file', e.target.files[0], { shouldValidate: true });
    }
  }, [setValue]);

  const handleRemoveFile = () => {
    setValue('file', null, { shouldValidate: true });
  };
  
  const handleClose = () => {
    if (isProcessing) return;
    reset();
    onOpenChange(false);
  }

  const onSubmit = async (data: ImportFormValues) => {
    setIsProcessing(true);
    const formData = new FormData();
    formData.append('dataType', data.dataType);
    formData.append('file', data.file);
    
    try {
      // SIMULACIÓN: En una app real, aquí se haría la llamada a la API
      const response = await new Promise(resolve => setTimeout(() => resolve({ ok: true, json: () => Promise.resolve({ message: 'Archivo procesado con éxito (simulación).' }) }), 2000));
      // const response = await apiFetch('/api/admin/import', { method: 'POST', body: formData });
      // const result = await handleApiResponse(response);
      
      const result = await (response as Response).json();

      toast({
        title: "¡Éxito!",
        description: result.message,
        variant: "success"
      });
      handleClose();

    } catch (error: any) {
      toast({
        title: "Error al procesar el archivo",
        description: error.message || "Ocurrió un problema al subir o procesar el archivo CSV.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg" onInteractOutside={(e) => {
        if(isProcessing) e.preventDefault();
      }} hideCloseButton={isProcessing}>
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Carga Masiva de Datos</DialogTitle>
          <DialogDescription>
            Selecciona el tipo de dato y sube un archivo CSV para importar.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 py-4">
            <FormField
              control={control}
              name="dataType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo de Dato a Importar</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isProcessing}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona una opción..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {importOptions.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={control}
              name="file"
              render={({ field, fieldState }) => (
                <FormItem>
                  <FormLabel>Archivo CSV</FormLabel>
                  {file && file.size > 0 ? (
                    <div className="flex items-center justify-between p-3 border rounded-md bg-muted/50">
                        <div className="flex items-center gap-2 text-sm font-medium">
                            <File className="h-5 w-5 text-primary" />
                            <span className="truncate max-w-xs">{file.name}</span>
                        </div>
                         <Button type="button" variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive" onClick={handleRemoveFile} disabled={isProcessing}>
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                  ) : (
                    <FormControl>
                      <label
                        onDragOver={e => e.preventDefault()}
                        onDrop={handleFileDrop}
                        className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-card hover:bg-muted transition-colors"
                      >
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <UploadCloud className="w-8 h-8 mb-4 text-muted-foreground" />
                          <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click para subir</span> o arrastra</p>
                          <p className="text-xs text-muted-foreground">Solo archivos .CSV</p>
                        </div>
                        <input id="dropzone-file" type="file" className="hidden" onChange={handleFileSelect} accept=".csv" disabled={isProcessing}/>
                      </label>
                    </FormControl>
                  )}
                  <FormMessage>{fieldState.error?.message}</FormMessage>
                </FormItem>
              )}
            />
            <DialogFooter className="pt-4">
              <Button type="button" variant="secondary" onClick={handleClose} disabled={isProcessing}>
                Cancelar
              </Button>
              <Button type="submit" loading={isProcessing}>
                Procesar Archivo
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
