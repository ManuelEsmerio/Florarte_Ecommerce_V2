
'use client';

import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { format, differenceInYears } from 'date-fns';
import { es } from 'date-fns/locale';
import { DateRange } from 'react-day-picker';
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
  FormDescription,
} from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon, Check, ChevronsUpDown, Dices } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Coupon, CouponScope, DiscountType } from '@/lib/coupon-data';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import type { User } from '@/lib/definitions';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useIsMobile } from '@/hooks/use-mobile';


const couponSchema = z.object({
  id: z.number().optional(),
  code: z.string().min(3, 'El código debe tener al menos 3 caracteres.'),
  description: z.string().min(10, 'La descripción es muy corta.'),
  discount_type: z.nativeEnum(DiscountType, { required_error: 'Debes seleccionar un tipo de descuento.'}),
  discount_value: z.coerce.number().positive('El valor del descuento debe ser positivo.'),
  validity: z.object({
    from: z.date({ required_error: 'Se requiere una fecha de inicio.' }),
    to: z.date({ required_error: 'Se requiere una fecha de vencimiento.' }),
  }),
  noExpiry: z.boolean().optional(),
  scope: z.nativeEnum(CouponScope, { required_error: 'Debes seleccionar un ámbito.'}),
  user_id: z.number().optional().nullable(),
  max_uses: z.union([z.coerce.number().int().min(0, 'El límite de usos no puede ser negativo.'), z.literal('')]).optional(),
}).superRefine((data, ctx) => {
    if (data.discount_type === 'percentage' && data.discount_value > 99) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'El descuento no puede ser mayor al 99%.',
            path: ['discount_value'],
        });
    }
});


type CouponFormValues = z.infer<typeof couponSchema>;

interface CouponFormProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSave: (coupon: Omit<Coupon, 'valid_from' | 'valid_until'> & {validity: {from: Date, to: Date}}, id?: number) => void;
  coupon: Coupon | null;
  isSaving: boolean;
  customers: User[];
}

export function CouponForm({
  isOpen,
  onOpenChange,
  onSave,
  coupon,
  isSaving,
  customers,
}: CouponFormProps) {
  const form = useForm<CouponFormValues>({
    resolver: zodResolver(couponSchema),
    defaultValues: {
      code: '',
      description: '',
      discount_type: DiscountType.PERCENTAGE,
      discount_value: 10,
      scope: CouponScope.GLOBAL,
      user_id: null,
      max_uses: '',
      noExpiry: false,
    }
  });
  
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isCustomerListOpen, setIsCustomerListOpen] = useState(false);
  const isMobile = useIsMobile();
  
  const { watch, setValue } = form;
  const couponScope = watch('scope');
  const noExpiry = watch('noExpiry');
  const discountType = watch('discount_type');

  useEffect(() => {
    if (coupon) {
      // A coupon is "permanent" if its expiry is at least 9 years in the future.
      const isPermanent = differenceInYears(new Date(coupon.valid_until), new Date()) >= 9;
      const range = { from: new Date(coupon.valid_from), to: new Date(coupon.valid_until) };
      
      form.reset({
        id: coupon.id,
        code: coupon.code,
        description: coupon.description,
        discount_type: coupon.discount_type,
        discount_value: coupon.discount_value,
        validity: range,
        noExpiry: isPermanent,
        scope: coupon.scope,
        user_id: coupon.user_id,
        max_uses: coupon.max_uses ?? '',
      });
      
      setDateRange(range);

    } else {
      form.reset({
        code: '',
        description: '',
        discount_type: DiscountType.PERCENTAGE,
        discount_value: 10,
        validity: undefined,
        noExpiry: false,
        scope: CouponScope.GLOBAL,
        user_id: null,
        max_uses: '',
      });
      setDateRange(undefined);
    }
  }, [coupon, form, isOpen]);

  useEffect(() => {
      if (noExpiry) {
        const fromDate = new Date();
        const toDate = new Date();
        toDate.setFullYear(toDate.getFullYear() + 10);
        const tenYearRange = { from: fromDate, to: toDate };
        setDateRange(tenYearRange);
        setValue('validity', tenYearRange as { from: Date; to: Date });
      }
  }, [noExpiry, setValue]);
  
  const handleDateAccept = () => {
    if (dateRange?.from && dateRange?.to) {
        form.setValue('validity', dateRange as { from: Date; to: Date });
    }
    setIsCalendarOpen(false);
  }

  const handleClearDate = () => {
    setDateRange(undefined);
  }

  const onSubmit = (data: CouponFormValues) => {
    const couponToSave = {
      ...data,
      id: data.id || 0,
      status: 'vigente' as const, // The backend will determine the final status
      max_uses: data.max_uses === '' ? null : Number(data.max_uses),
      uses_count: coupon?.uses_count || 0,
    };
    
    onSave(couponToSave, data.id);
  };

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    form.setValue('code', e.target.value.toUpperCase());
  }
  
  const generateCouponCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    form.setValue('code', result, { shouldValidate: true });
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">
            {coupon ? 'Editar Cupón' : 'Crear Cupón'}
          </DialogTitle>
          <DialogDescription>
            {coupon
              ? 'Modifica los detalles del cupón.'
              : 'Completa el formulario para crear un nuevo cupón.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4 max-h-[70vh] overflow-y-auto px-2">
            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Código del Cupón</FormLabel>
                   <div className="relative">
                    <FormControl>
                        <Input 
                            placeholder="VERANO25" 
                            {...field}
                            onChange={handleCodeChange}
                            autoCapitalize="characters"
                            className="pr-10"
                        />
                    </FormControl>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute inset-y-0 right-0 h-full px-3 text-muted-foreground hover:bg-transparent hover:text-primary"
                        onClick={generateCouponCode}
                    >
                        <Dices className="h-4 w-4" />
                        <span className="sr-only">Generar código</span>
                    </Button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descripción</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Ej: 25% de descuento en toda la tienda."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <div className="grid grid-cols-2 gap-4">
                <FormField
                    control={form.control}
                    name="discount_type"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Tipo de Descuento</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecciona un tipo" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="percentage">Porcentaje (%)</SelectItem>
                                    <SelectItem value="fixed">Fijo (MXN)</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="discount_value"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Valor del Descuento</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            min="0"
                            max={discountType === 'percentage' ? "99" : undefined}
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
            </div>
             <FormField
                control={form.control}
                name="max_uses"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Límite de Usos</FormLabel>
                    <FormControl>
                      <Input type="number" min="0" placeholder="Ilimitado" {...field} />
                    </FormControl>
                     <FormDescription className="text-xs">
                        Dejar en blanco para usos ilimitados.
                      </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            <FormField
              control={form.control}
              name="validity"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Vigencia</FormLabel>
                   <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                      <PopoverTrigger asChild>
                        <Button
                            id="date"
                            variant={"outline"}
                            disabled={noExpiry}
                            className={cn(
                                "w-full justify-start text-left font-normal",
                                !dateRange && "text-muted-foreground"
                            )}
                        >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {form.getValues('validity.from') ? (
                            form.getValues('validity.to') ? (
                                <>
                                {format(form.getValues('validity.from'), "LLL dd, y", { locale: es })} -{" "}
                                {noExpiry ? "Indefinido (10 años)" : format(form.getValues('validity.to'), "LLL dd, y", { locale: es })}
                                </>
                            ) : (
                                format(form.getValues('validity.from'), "LLL dd, y", { locale: es })
                            )
                            ) : (
                            <span>Selecciona un rango de fechas</span>
                            )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0 max-h-[300px] overflow-y-auto z-50" align="start">
                        <Calendar
                          initialFocus
                          mode="range"
                          defaultMonth={dateRange?.from}
                          selected={dateRange}
                          onSelect={setDateRange}
                          numberOfMonths={isMobile ? 1 : 2}
                          locale={es}
                        />
                         <div className="flex justify-between items-center gap-2 p-2 border-t">
                            <Button type="button" variant="ghost" onClick={handleClearDate} size="sm">Limpiar</Button>
                            <div className="flex gap-2">
                                <Button type="button" variant="outline" onClick={() => setIsCalendarOpen(false)} size="sm">Cancelar</Button>
                                <Button type="button" onClick={handleDateAccept} size="sm">Aceptar</Button>
                            </div>
                        </div>
                      </PopoverContent>
                    </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
                control={form.control}
                name="noExpiry"
                render={({ field }) => (
                    <FormItem className="flex flex-row items-center space-x-2">
                    <FormControl>
                        <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                        <FormLabel>
                          Sin fecha de vencimiento
                        </FormLabel>
                         <FormDescription className="text-xs">
                            El cupón será válido por 10 años a partir de hoy.
                          </FormDescription>
                    </div>
                    </FormItem>
                )}
            />
            <FormField
              control={form.control}
              name="scope"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>Ámbito del Cupón</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex space-x-4"
                    >
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <RadioGroupItem value={CouponScope.GLOBAL} />
                        </FormControl>
                        <FormLabel className="font-normal">Global</FormLabel>
                      </FormItem>
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <RadioGroupItem value={CouponScope.SPECIFIC} />
                        </FormControl>
                        <FormLabel className="font-normal">Cliente Específico</FormLabel>
                      </FormItem>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {couponScope === CouponScope.SPECIFIC && (
              <FormField
                control={form.control}
                name="user_id"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Seleccionar Cliente</FormLabel>
                    <Popover open={isCustomerListOpen} onOpenChange={setIsCustomerListOpen}>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            role="combobox"
                            className={cn(
                              "w-full justify-between",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value
                              ? customers.find(
                                  (customer) => customer.id === field.value
                                )?.name
                              : "Selecciona un cliente"}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0">
                        <Command>
                          <CommandInput placeholder="Buscar cliente..." />
                          <CommandEmpty>No se encontró ningún cliente.</CommandEmpty>
                           <CommandList>
                            <CommandGroup>
                              {customers.map((customer) => (
                                <CommandItem
                                  value={customer.name}
                                  key={customer.id}
                                  onSelect={() => {
                                    form.setValue("user_id", customer.id);
                                    setIsCustomerListOpen(false);
                                  }}
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      customer.id === field.value
                                        ? "opacity-100"
                                        : "opacity-0"
                                    )}
                                  />
                                  {customer.name} ({customer.email})
                                </CommandItem>
                              ))}
                            </CommandGroup>
                           </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
             <DialogFooter className="pt-4 sticky -bottom-1 -mx-2 px-2 pb-2 bg-background">
              <DialogClose asChild>
                <Button type="button" variant="secondary" disabled={isSaving}>
                  Cancelar
                </Button>
              </DialogClose>
              <Button type="submit" loading={isSaving}>Guardar Cupón</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
