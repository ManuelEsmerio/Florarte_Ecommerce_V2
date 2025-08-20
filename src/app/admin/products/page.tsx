

'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Product, ProductCategory, ProductStatus, Tag } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle } from 'lucide-react';
import { columns } from './columns';
import { DataTable } from '@/components/ui/data-table/data-table';
import { ProductTableToolbar } from './product-table-toolbar';
import { useReactTable, getCoreRowModel, getPaginationRowModel, getSortedRowModel, SortingState, ColumnFiltersState, VisibilityState, RowSelectionState, PaginationState } from '@tanstack/react-table';
import { DataTableSkeleton } from '@/components/ui/data-table/data-table-skeleton';
import { ProductDetailModal } from './product-detail-modal';
import type { Occasion } from '@/lib/definitions';
import { ProductForm } from './product-form';
import { useAuth } from '@/context/AuthContext';


export default function ProductsPage() {
  const { apiFetch } = useAuth();
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [occasions, setOccasions] = useState<Occasion[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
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
  
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const [totalRows, setTotalRows] = useState(0);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
        const response = await apiFetch('/api/admin/products');
        if (!response.ok) throw new Error('Failed to fetch data');
        const data = await response.json();
        setProducts(data.data.products);
        setCategories(data.data.categories);
        setOccasions(data.data.occasions);
        setTags(data.data.tags);
        setTotalRows(data.data.products.length); // Ajustar si hay paginación del backend
    } catch (error) {
        toast({ title: 'Error', description: 'No se pudieron cargar los datos.', variant: 'destructive' });
    } finally {
        setIsLoading(false);
    }
  }, [apiFetch, toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAddProduct = () => {
    setSelectedProduct(null);
    setIsFormOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    setSelectedProduct(product);
    setIsFormOpen(true);
  };

  const handleViewDetails = (product: Product) => {
    setSelectedProduct(product);
    setIsDetailModalOpen(true);
  };

  const handleDeleteProduct = useCallback(async (slug: string) => {
    try {
        const response = await apiFetch(`/api/admin/products/${slug}`, { method: 'DELETE' });
        if (!response.ok) throw new Error('Failed to delete product');
        toast({ title: '¡Producto Eliminado!', description: 'El producto ha sido eliminado correctamente.' });
        await fetchData();
    } catch (error) {
        toast({ title: 'Error', description: 'No se pudo eliminar el producto.', variant: 'destructive'});
    }
  }, [apiFetch, fetchData, toast]);

  const handleToggleStatus = useCallback(async (product: Product) => {
    const newStatus = product.status === 'publicado' ? 'oculto' : 'publicado';
    setUpdatingStatusId(product.slug);
    try {
        const response = await apiFetch(`/api/admin/products/${product.slug}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productData: { status: newStatus }, isStatusUpdate: true }),
        });
        if (!response.ok) throw new Error('Failed to update status');
        
        setProducts(prevProducts =>
            prevProducts.map(p => 
                p.slug === product.slug ? { ...p, status: newStatus } : p
            )
        );
        
        toast({ title: '¡Estado Actualizado!', description: `El estado del producto ha sido cambiado a ${newStatus}.` });
    } catch (error) {
        toast({ title: 'Error', description: 'No se pudo actualizar el estado.', variant: 'destructive' });
    } finally {
        setUpdatingStatusId(null);
    }
  }, [apiFetch, toast]);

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
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Error al guardar el producto');
        }

        toast({
            title: isEditing ? '¡Producto Actualizado!' : '¡Producto Creado!',
            description: `El producto "${productData.name}" se ha guardado exitosamente.`,
        });
        setIsFormOpen(false);
        await fetchData();

    } catch (error: any) {
        toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
        setIsSaving(false);
    }
  }, [apiFetch, fetchData, toast]);

  const table = useReactTable({
    data: products,
    columns: useMemo(() => columns({
      onEdit: handleEditProduct,
      onDelete: handleDeleteProduct,
      onToggleStatus: handleToggleStatus,
      onViewDetails: handleViewDetails,
      updatingStatusId,
    }), [handleDeleteProduct, handleToggleStatus, handleEditProduct, handleViewDetails, updatingStatusId]),
    pageCount: Math.ceil(totalRows / pagination.pageSize),
    state: { sorting, columnVisibility, rowSelection, columnFilters, pagination },
    enableRowSelection: true,
    manualPagination: false, 
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });
  
  const handleBulkUpdateStatus = useCallback(async (newStatus: ProductStatus) => {
    const selectedSlugs = table.getFilteredSelectedRowModel().rows.map(row => row.original.slug);
    if (selectedSlugs.length === 0) return;
    
    try {
      const response = await apiFetch(`/api/admin/products`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slugs: selectedSlugs, status: newStatus }),
      });
       if (!response.ok) throw new Error('Failed to bulk update status');
       toast({
        title: '¡Acción en lote exitosa!',
        description: `${selectedSlugs.length} productos se actualizaron a "${newStatus}".`
      });
      table.resetRowSelection();
      await fetchData();
    } catch (error) {
       toast({ title: 'Error', description: 'No se pudo realizar la actualización en lote.', variant: 'destructive' });
    }
  }, [apiFetch, fetchData, toast, table]);

  if (isLoading) {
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
        columns={columns({
          onEdit: handleEditProduct,
          onDelete: handleDeleteProduct,
          onToggleStatus: handleToggleStatus,
          onViewDetails: handleViewDetails,
          updatingStatusId,
        })} 
        data={products} 
        toolbar={<ProductTableToolbar table={table} categories={categories} onBulkUpdate={handleBulkUpdateStatus} />} 
        isLoading={isLoading}
      />
    </div>
  );
}
