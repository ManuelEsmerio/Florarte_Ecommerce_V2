
'use client';

import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, FormProvider, useFormContext } from 'react-hook-form';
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
import { CalendarIcon, Check, ChevronsUpDown, Dices, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Coupon, User } from '@/lib/definitions';
import { CouponScope, DiscountType } from '@/lib/definitions';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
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
import { Stepper } from '@/components/ui/stepper';


const couponSchema = z.object({
  id: z.number().optional(),
  code: z.string().min(3, 'El código debe tener al menos 3 caracteres.'),
  description: z.string().min(10, 'La descripción es muy corta.'),
  discount_type: z.nativeEnum(DiscountType, { required_error: 'Debes seleccionar un tipo de descuento.'}),
  discount_value: z.coerce.number().positive('El valor del descuento debe ser positivo.'),
  validity: z.object({
    from: z.date({ required_error: 'Se requiere una fecha de inicio.' }),
    to: z.date({ required_error: 'Se requiere una fecha de vencimiento.' }),
  }).optional(),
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
     if (data.scope === 'specific_user' && !data.user_id) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Debes seleccionar un cliente.',
        path: ['user_id'],
      });
    }
    if (!data.noExpiry && !data.validity?.from) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Debes seleccionar un rango de fechas o marcar "Sin fecha de vencimiento".',
        path: ['validity'],
      });
    }
});


type CouponFormValues = z.infer<typeof couponSchema>;

interface CouponFormProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSave: (coupon: Omit<Coupon, 'valid_from' | 'valid_until'> & {validity?: {from: Date, to: Date}}, id?: number) => void;
  coupon: Coupon | null;
  isSaving: boolean;
  customers: User[];
}

const Step1 = () => {
    const { control, setValue, watch } = useFormContext<CouponFormValues>();
    const discountType = watch('discount_type');

    const generateCouponCode = () => {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let result = '';
        for (let i = 0; i < 6; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        setValue('code', result, { shouldValidate: true });
    };

    const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setValue('code', e.target.value.toUpperCase());
    };

    return (
        <div className="space-y-4">
            <FormField
              control={control}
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
              control={control}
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
                    control={control}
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
                    control={control}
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
        </div>
    )
}

const Step2 = ({ customers }: { customers: User[] }) => {
    const { control, watch, setValue, getValues } = useFormContext<CouponFormValues>();
    const couponScope = watch('scope');
    const noExpiry = watch('noExpiry');
    const [isCustomerListOpen, setIsCustomerListOpen] = useState(false);
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);
    
    const handleDateSelect = (range: DateRange | undefined) => {
        if (range?.from) {
            setValue('validity', { from: range.from, to: range.to || range.from }, { shouldValidate: true });
            if (range.to) {
                setIsCalendarOpen(false);
            }
        } else {
            setValue('validity', undefined, { shouldValidate: true });
        }
    }
  
    useEffect(() => {
        const currentValidity = getValues('validity');
        if (noExpiry) {
            const fromDate = new Date();
            const toDate = new Date();
            toDate.setFullYear(toDate.getFullYear() + 10);
            setValue('validity', { from: fromDate, to: toDate });
        } else if (currentValidity && differenceInYears(currentValidity.to, currentValidity.from) >= 9) {
            setValue('validity', undefined);
        }
    }, [noExpiry, setValue, getValues]);
    
    return (
        <div className="space-y-4">
             <FormField
                control={control}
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
              control={control}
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
                                !field.value?.from && "text-muted-foreground"
                            )}
                        >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {field.value?.from ? (
                            field.value.to ? (
                                <>
                                {format(field.value.from, "LLL dd, y", { locale: es })} -{" "}
                                {format(field.value.to, "LLL dd, y", { locale: es })}
                                </>
                            ) : (
                                format(field.value.from, "LLL dd, y", { locale: es })
                            )
                            ) : (
                            <span>Selecciona un rango de fechas</span>
                            )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0 z-50" align="start">
                        <Calendar
                          initialFocus
                          mode="range"
                          defaultMonth={field.value?.from}
                          selected={field.value}
                          onSelect={handleDateSelect}
                          numberOfMonths={1}
                          locale={es}
                        />
                      </PopoverContent>
                    </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
                control={control}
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
              control={control}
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
                control={control}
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
                                    setValue("user_id", customer.id, { shouldValidate: true });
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
        </div>
    )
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

  useEffect(() => {
    if (isOpen) {
        if (coupon) {
            const isPermanent = differenceInYears(new Date(coupon.valid_until), new Date(coupon.valid_from)) >= 9;
            form.reset({
                id: coupon.id,
                code: coupon.code,
                description: coupon.description,
                discount_type: coupon.discount_type,
                discount_value: coupon.discount_value,
                validity: { from: new Date(coupon.valid_from), to: new Date(coupon.valid_until) },
                noExpiry: isPermanent,
                scope: coupon.scope,
                user_id: coupon.user_id,
                max_uses: coupon.max_uses ?? '',
            });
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
        }
    }
  }, [coupon, form, isOpen]);

  const onSubmit = (data: CouponFormValues) => {
    let finalData: any = { ...data };

    if (data.noExpiry) {
        const fromDate = new Date();
        const toDate = new Date();
        toDate.setFullYear(toDate.getFullYear() + 10);
        finalData.validity = { from: fromDate, to: toDate };
    }
    
    finalData = {
      ...finalData,
      id: data.id || 0,
      status: 'vigente' as const, 
      max_uses: data.max_uses === '' ? null : Number(data.max_uses),
      uses_count: coupon?.uses_count || 0,
    };
    
    onSave(finalData, data.id);
  };
  
  const steps = [ { label: "Detalles del Cupón" }, { label: "Reglas de Aplicación" }];

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl flex flex-col h-auto max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">
            {coupon ? 'Editar Cupón' : 'Crear Cupón'}
          </DialogTitle>
          <DialogDescription>
            {coupon
              ? 'Modifica los detalles del cupón.'
              : 'Completa los pasos para crear un nuevo cupón.'}
          </DialogDescription>
        </DialogHeader>
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex-1 flex flex-col min-h-0">
            <Stepper initialStep={0} steps={steps}>
              {(stepperProps) => (
                <>
                  <div className="px-6 pt-4 border-b">
                    <Stepper.Navigation />
                  </div>
                  <div className="flex-grow overflow-y-auto p-6 min-h-0">
                    <Stepper.Step index={0}>
                      <Step1 />
                    </Stepper.Step>
                    <Stepper.Step index={1}>
                      <Step2 customers={customers} />
                    </Stepper.Step>
                  </div>
                   <DialogFooter className="p-6 border-t flex-shrink-0 flex-col-reverse sm:flex-row sm:justify-between w-full gap-2">
                      <Button type="button" variant="secondary" onClick={() => onOpenChange(false)} disabled={isSaving} className="w-full sm:w-auto">Cancelar</Button>
                      <div className='flex flex-col-reverse sm:flex-row gap-2 w-full sm:w-auto'>
                          {!stepperProps.isFirstStep && <Button type="button" variant="outline" onClick={stepperProps.prevStep} disabled={isSaving} className="w-full sm:w-auto">Atrás</Button>}
                          
                          <Button
                              type={stepperProps.isLastStep ? "submit" : "button"}
                              loading={isSaving && stepperProps.isLastStep}
                              disabled={isSaving}
                              onClick={async () => {
                                  if (stepperProps.isLastStep) {
                                      // The button's type="submit" will handle this
                                      return;
                                  }
                                  let fieldsToValidate: (keyof CouponFormValues)[];
                                  if (stepperProps.activeStep === 0) {
                                      fieldsToValidate = ["code", "description", "discount_type", "discount_value"];
                                  } else {
                                      fieldsToValidate = ["max_uses", "validity", "scope", "user_id"];
                                  }
                                  const isValid = await form.trigger(fieldsToValidate);
                                  if (isValid) {
                                      stepperProps.nextStep();
                                  }
                              }}
                              className="w-full sm:w-auto"
                          >
                              {stepperProps.isLastStep ? (isSaving ? 'Guardando...' : 'Guardar Cupón') : 'Siguiente'}
                          </Button>
                      </div>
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
