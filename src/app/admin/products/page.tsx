// src/app/admin/products/page.tsx
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Product, ProductCategory, ProductStatus, Tag, ProductVariant } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, Trash2 } from 'lucide-react';
import { columns, type ProductRow } from './columns';
import { DataTable } from '@/components/ui/data-table/data-table';
import { ProductTableToolbar } from './product-table-toolbar';
import { useReactTable, getCoreRowModel, getPaginationRowModel, getSortedRowModel, getFilteredRowModel, SortingState, ColumnFiltersState, VisibilityState, RowSelectionState, PaginationState } from '@tanstack/react-table';
import { DataTableSkeleton } from '@/components/ui/data-table/data-table-skeleton';
import { ProductDetailModal } from './product-detail-modal';
import type { Occasion } from '@/lib/definitions';
import { ProductForm } from './product-form';
import { useAuth } from '@/context/AuthContext';
import { useProductContext } from '@/context/ProductContext';
import { handleApiResponse } from '@/utils/handleApiResponse';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';


export default function ProductsPage() {
  const { apiFetch } = useAuth();
  const { toast } = useToast();
  const { 
    categories, 
    occasions,
    tags,
    isLoading: isContextLoading, 
    fetchAppData 
  } = useProductContext();

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isSaving, setIsSaving] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

  const [rowSelection, setRowSelection] = useState({})
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [sorting, setSorting] = useState<SortingState>([])
  const [isDeleting, setIsDeleting] = useState(false);
  
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  
  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await apiFetch('/api/admin/products');
      const data = await handleApiResponse(res);
      setProducts(data.products || []);
    } catch (error: any) {
      toast({ title: 'Error', description: 'No se pudieron cargar los productos.', variant: 'destructive'});
    } finally {
      setIsLoading(false);
    }
  }, [apiFetch, toast]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const flattenedProducts = useMemo((): ProductRow[] => {
    return products.flatMap(p => {
      const parentRow: ProductRow = { ...p, isVariant: false };
      if (!p.has_variants || !p.variants || p.variants.length === 0) {
        return [parentRow];
      }
      
      const variantRows: ProductRow[] = p.variants.map(v => ({
        ...p, // Inherit parent data
        // Overwrite with variant-specific data
        name: p.name, // Keep parent name for grouping, variant name is separate
        price: v.price,
        sale_price: v.sale_price,
        stock: v.stock,
        code: v.code || 'N/A',
        // dimensions: v.dimensions,
        // Add variant-specific properties
        isVariant: true,
        variantName: v.name,
        variantId: v.id
      }));

      return [parentRow, ...variantRows];
    });
  }, [products]);
  
  const handleAddProduct = () => {
    setSelectedProduct(null);
    setIsFormOpen(true);
  };

  const handleEditProduct = (productRow: ProductRow) => {
    const productToEdit = products.find(p => p.id === productRow.id) || null;
    setSelectedProduct(productToEdit);
    setIsFormOpen(true);
  };

  const handleViewDetails = (product: Product) => {
    setSelectedProduct(product);
    setIsDetailModalOpen(true);
  };

  const handleDeleteProduct = useCallback(async (slug: string) => {
    try {
        const productToDelete = products.find(p => p.slug === slug);
        if (!productToDelete) throw new Error("Producto no encontrado");

        await apiFetch(`/api/admin/products/${productToDelete.slug}`, { 
            method: 'DELETE',
            body: JSON.stringify({ reason: 'Eliminado desde panel de admin' }),
            headers: { 'Content-Type': 'application/json' }
        });
        toast({ title: '¡Producto Eliminado!', description: 'El producto ha sido eliminado correctamente.' });
        await fetchProducts();
    } catch (error: any) {
        toast({ title: 'Error', description: error.message || 'No se pudo eliminar el producto.', variant: 'destructive'});
    }
  }, [apiFetch, fetchProducts, toast, products]);

  const handleToggleStatus = useCallback(async (product: Product) => {
    const newStatus = product.status === 'publicado' ? 'oculto' : 'publicado';
    setUpdatingStatusId(product.slug);
    try {
        const response = await apiFetch(`/api/admin/products/${product.slug}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productData: { status: newStatus }, isStatusUpdate: true }),
        });
        
        await handleApiResponse(response);
        
        await fetchProducts();
        
        toast({ title: '¡Estado Actualizado!', description: `El estado del producto ha sido cambiado a ${newStatus}.` });
    } catch (error: any) {
        toast({ title: 'Error', description: error.message || 'No se pudo actualizar el estado.', variant: 'destructive' });
    } finally {
        setUpdatingStatusId(null);
    }
  }, [apiFetch, toast, fetchProducts]);

  const handleSaveProduct = useCallback(async (productData: any, imageFiles: File[]) => {
    setIsSaving(true);
    
    const formData = new FormData();
    formData.append('productData', JSON.stringify(productData));
    imageFiles.forEach(file => {
        formData.append('images', file);
    });

    const isEditing = !!productData.id;
    const url = isEditing ? `/api/admin/products/${productData.slug}` : '/api/admin/products';
    const method = isEditing ? 'PUT' : 'POST';

    try {
        const response = await apiFetch(url, {
            method: method,
            body: formData,
        });
        
        await handleApiResponse(response);

        await fetchProducts();

        toast({
            title: isEditing ? '¡Producto Actualizado!' : '¡Producto Creado!',
            description: `El producto "${productData.name}" se ha guardado exitosamente.`,
        });
        setIsFormOpen(false);

    } catch (error: any) {
        toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
        setIsSaving(false);
    }
  }, [apiFetch, toast, fetchProducts]);

  const tableColumns = useMemo(() => columns({
    onEdit: handleEditProduct,
    onDelete: handleDeleteProduct,
    onToggleStatus: handleToggleStatus,
    onViewDetails: handleViewDetails,
    updatingStatusId,
  }), [handleDeleteProduct, handleToggleStatus, updatingStatusId]);

  const filteredProducts = useMemo(() => {
    const filters = columnFilters;
    if (filters.length === 0) return flattenedProducts;

    return flattenedProducts.filter(product => {
      return filters.every(filter => {
        const { id: columnId, value: filterValue } = filter;
        
        if (columnId === 'name') {
          const searchTerm = String(filterValue).toLowerCase();
          const nameMatch = product.name?.toLowerCase().includes(searchTerm);
          const codeMatch = product.code?.toLowerCase().includes(searchTerm);
          const variantNameMatch = product.isVariant && product.variantName?.toLowerCase().includes(searchTerm);
          return nameMatch || codeMatch || variantNameMatch;
        }

        if (columnId === 'status') {
          if (Array.isArray(filterValue) && filterValue.length > 0) {
            return filterValue.includes(product.status);
          }
          return true;
        }

        if (columnId === 'category') {
            if (Array.isArray(filterValue) && filterValue.length > 0 && product.category) {
                return filterValue.includes(product.category.slug);
            }
            return true;
        }

        return true;
      });
    });
  }, [flattenedProducts, columnFilters]);

  const table = useReactTable({
    data: filteredProducts,
    columns: tableColumns,
    state: { sorting, columnVisibility, rowSelection, columnFilters, pagination },
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getRowId: (row) => (row.isVariant ? `product-${row.id}-variant-${row.variantId}` : `product-${String(row.id)}`),
    enableRowSelection: (row) => !row.original.isVariant,
  });
  
  const handleBulkAction = useCallback(async (action: 'publish' | 'hide' | 'delete') => {
    const selectedSlugs = table.getFilteredSelectedRowModel().rows.map(row => row.original.slug);
    if (selectedSlugs.length === 0) return;
    
    setIsDeleting(action === 'delete');

    try {
        let response;
        if (action === 'delete') {
            response = await apiFetch(`/api/admin/products`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ slugs: selectedSlugs }),
            });
        } else {
            const newStatus = action === 'publish' ? 'publicado' : 'oculto';
            response = await apiFetch(`/api/admin/products`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ slugs: selectedSlugs, status: newStatus }),
            });
        }

       await handleApiResponse(response);
       toast({
        title: '¡Acción en lote exitosa!',
        description: `${selectedSlugs.length} productos se han actualizado.`
      });
      table.resetRowSelection();
      await fetchProducts();
    } catch (error: any) {
       toast({ title: 'Error', description: error.message || 'No se pudo realizar la acción en lote.', variant: 'destructive' });
    } finally {
       setIsDeleting(false);
    }
  }, [apiFetch, fetchProducts, toast, table]);

  if (isLoading || isContextLoading) {
    return (
       <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between space-y-2 md:space-y-0">
            <h2 className="text-3xl font-bold tracking-tight">Productos</h2>
            <div className="flex items-center space-x-2">
                <Button disabled>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Agregar Producto
                </Button>
            </div>
        </div>
        <DataTableSkeleton columnCount={8} />
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between space-y-2 md:space-y-0">
        <h2 className="text-3xl font-bold tracking-tight">Productos</h2>
        <div className="flex items-center space-x-2">
          <Button onClick={handleAddProduct}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Agregar Producto
          </Button>
        </div>
      </div>
      
      <ProductForm
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSave={handleSaveProduct}
        product={selectedProduct}
        categories={categories}
        occasions={occasions}
        tags={tags}
        isSaving={isSaving}
      />
      
      {selectedProduct && (
        <ProductDetailModal
            isOpen={isDetailModalOpen}
            onOpenChange={setIsDetailModalOpen}
            product={selectedProduct}
        />
      )}
      
      <DataTable 
        table={table} 
        columns={tableColumns} 
        data={filteredProducts} 
        toolbar={<ProductTableToolbar table={table} categories={categories} onBulkAction={handleBulkAction} isDeleting={isDeleting}/>} 
        isLoading={isLoading}
      />
    </div>
  );
}
