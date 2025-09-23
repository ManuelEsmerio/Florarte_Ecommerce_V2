
// src/app/admin/products/product-detail-modal.tsx
'use client';

import React, { useEffect, useState, useMemo } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import type { Product, ProductVariant } from '@/lib/definitions';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/context/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableRow, TableHeader, TableHead } from '@/components/ui/table';

interface ProductDetailModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  product: Product | null;
}

const formatCurrency = (amount: number | null | undefined) => {
    if (amount === null || amount === undefined) return 'N/A';
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(amount);
}

const DetailRow = ({ label, value }: { label: string; value: React.ReactNode }) => {
    if (!value && typeof value !== 'number') return null;
    return (
        <div className="flex justify-between items-start text-sm">
            <dt className="text-muted-foreground font-medium">{label}</dt>
            <dd className="text-foreground text-right">{value}</dd>
        </div>
    )
};

const ProductDetailSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
            <Skeleton className="w-full aspect-square rounded-lg" />
            <Skeleton className="h-20 w-full" />
        </div>
        <div className="space-y-4">
            <div className="space-y-2"><Skeleton className="h-5 w-1/4" /><Skeleton className="h-5 w-1/2" /></div>
            <Skeleton className="h-px w-full" />
            <div className="space-y-2"><Skeleton className="h-5 w-1/4" /><Skeleton className="h-5 w-1/2" /></div>
            <Skeleton className="h-px w-full" />
            <div className="space-y-2"><Skeleton className="h-5 w-1/4" /><Skeleton className="h-5 w-1/2" /></div>
        </div>
    </div>
);

const SpecificationsTable = ({ specifications, className }: { specifications?: { key: string, value: string }[] | null, className?: string }) => {
    const groupedSpecs = useMemo(() => {
        if (!specifications || specifications.length === 0) return new Map<string, string[]>();
        
        return specifications.reduce((acc, spec) => {
            const values = acc.get(spec.key) || [];
            values.push(spec.value);
            acc.set(spec.key, values);
            return acc;
        }, new Map<string, string[]>());
    }, [specifications]);

    if (groupedSpecs.size === 0) return null;
    
    return (
        <Table className={className}>
            <TableBody>
                {Array.from(groupedSpecs.entries()).map(([key, values]) => (
                    <TableRow key={key}>
                        <TableCell className="font-medium">{key}</TableCell>
                        <TableCell>
                            {values.length > 1 ? (
                                <ul className="list-disc pl-5">
                                    {values.map((val, index) => <li key={index}>{val}</li>)}
                                </ul>
                            ) : (
                                values[0]
                            )}
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
};


export function ProductDetailModal({
  isOpen,
  onOpenChange,
  product,
}: ProductDetailModalProps) {

  const isLoading = !product;

  const imagesToShow = useMemo(() => {
    if (!product) return [];
    
    // Si hay imágenes principales, úsalas.
    if (product.images && product.images.length > 0) {
      return product.images;
    }
    
    // Si no, busca la primera variante con imágenes y úsalas como fallback.
    const firstVariantWithImages = product.variants?.find(v => v.images && v.images.length > 0);
    if (firstVariantWithImages) {
      return firstVariantWithImages.images!;
    }
    
    // Si no hay ninguna imagen, usa la imagen de placeholder del producto principal.
    return [{ src: product.image, alt: product.name, is_primary: true }];
  }, [product]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">{product?.name || 'Cargando...'}</DialogTitle>
          <DialogDescription>
            Detalles completos del producto <span className="font-mono">{product?.code}</span>
          </DialogDescription>
        </DialogHeader>
        <div className="flex-grow overflow-y-auto pr-4 -mr-4">
            {isLoading ? <ProductDetailSkeleton /> : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Left Column - Image */}
                    <div className="space-y-4">
                        <Carousel className="w-full">
                            <CarouselContent>
                                {imagesToShow.map((image, index) => (
                                <CarouselItem key={image?.id || index}>
                                    <div className="aspect-square relative rounded-lg overflow-hidden">
                                    <Image
                                        src={image.src}
                                        alt={image.alt}
                                        fill
                                        className="object-cover"
                                    />
                                    </div>
                                </CarouselItem>
                                ))}
                            </CarouselContent>
                            <CarouselPrevious className="absolute left-2 top-1/2 -translate-y-1/2"/>
                            <CarouselNext className="absolute right-2 top-1/2 -translate-y-1/2"/>
                        </Carousel>
                    </div>

                    {/* Right Column - Details */}
                    <div className="space-y-6">
                        <dl className="space-y-3">
                            {!product.has_variants && <DetailRow label="Precio" value={formatCurrency(product.price)} />}
                            {!product.has_variants && <DetailRow label="Precio de Oferta" value={formatCurrency(product.sale_price)} />}
                            {!product.has_variants && <DetailRow label="Stock" value={product.stock} />}
                            <DetailRow label="Estado" value={<Badge className="capitalize">{product.status}</Badge>} />
                            <DetailRow label="Categoría" value={product.category?.name} />
                            <DetailRow label="Slug" value={<span className="font-mono text-xs">{product.slug}</span>} />
                            <DetailRow label="SKU" value={<span className="font-mono text-xs">{product.code}</span>} />
                            <DetailRow 
                                label="Permite Foto" 
                                value={
                                    <span className="flex items-center gap-2 justify-end">
                                        <Badge variant={product.allow_photo ? "success" : "secondary"}>{product.allow_photo ? 'Sí' : 'No'}</Badge>
                                        {product.allow_photo && `(${formatCurrency(product.photo_price)})`}
                                    </span>
                                } 
                            />
                        </dl>
                        <Separator />
                        <div className="space-y-3">
                            <DetailRow label="Etiquetas" value={product.tags && product.tags.length > 0 ? (<div className="flex flex-wrap gap-1 justify-end">{product.tags.map(tag => <Badge key={tag.id} variant="secondary">{tag.name}</Badge>)}</div>) : 'N/A'} />
                            <DetailRow label="Ocasiones" value={product.occasions && product.occasions.length > 0 ? (<div className="flex flex-wrap gap-1 justify-end">{product.occasions.map(occ => <Badge key={occ.id} variant="outline">{occ.name}</Badge>)}</div>) : 'N/A'} />
                        </div>
                    </div>
                    {/* Full-width sections */}
                    <div className="md:col-span-2 space-y-6">
                        {product.short_description && (<div><h4 className="font-semibold text-foreground mb-1">Descripción Corta</h4><p className="text-sm text-muted-foreground">{product.short_description}</p></div>)}
                        {product.description && (<div><h4 className="font-semibold text-foreground mb-1">Descripción Completa</h4><p className="text-sm text-muted-foreground">{product.description}</p></div>)}
                        
                        {(product.specifications && product.specifications.length > 0) && (
                            <div>
                                <h4 className="font-semibold text-foreground mb-1">Especificaciones</h4>
                                <SpecificationsTable specifications={product.specifications} />
                            </div>
                        )}
                        
                        {product.care && (<div><h4 className="font-semibold text-foreground mb-1">Cuidados</h4><p className="text-sm text-muted-foreground">{product.care}</p></div>)}

                        {product.has_variants && product.variants && product.variants.length > 0 && (
                            <div>
                                <h4 className="font-semibold text-foreground mb-2">Variantes</h4>
                                <div className="space-y-2">
                                    {product.variants.map(variant => (
                                        <div key={variant.id} className="p-3 rounded-md border text-sm bg-muted/50">
                                            <div className="flex justify-between items-center">
                                                <p className="font-bold">{variant.name}</p>
                                                {variant.code && <Badge variant="secondary" className="font-mono">{variant.code}</Badge>}
                                            </div>
                                            {variant.description && <p className="text-xs text-muted-foreground mt-1">{variant.description}</p>}
                                            <div className="grid grid-cols-2 gap-x-4 mt-2 text-xs">
                                                <span>Precio: <span className="font-semibold">{formatCurrency(variant.price)}</span></span>
                                                {variant.sale_price ? (<span>Oferta: <span className="font-semibold">{formatCurrency(variant.sale_price)}</span></span>) : <span/>}
                                                <span>Stock: <span className="font-semibold">{variant.stock}</span></span>
                                            </div>
                                             {(variant.specifications && variant.specifications.length > 0) && (
                                                <div className="mt-2 pt-2 border-t">
                                                    <h5 className="font-semibold text-xs mb-1">Especificaciones de la variante:</h5>
                                                    <SpecificationsTable specifications={variant.specifications} className="text-xs" />
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
