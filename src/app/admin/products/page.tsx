'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Product, ProductCategory, ProductStatus } from '@/lib/product-data';
import { ProductForm } from './product-form';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle } from 'lucide-react';
import { columns } from './columns';
import { DataTable } from '@/components/ui/data-table/data-table';
import { ProductTableToolbar } from './product-table-toolbar';
import { useAuth } from '@/context/AuthContext';
import { useReactTable, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, SortingState, ColumnFiltersState, VisibilityState, RowSelectionState } from '@tanstack/react-table';
import { DataTableSkeleton } from '@/components/ui/data-table/data-table-skeleton';
import { ProductDetailModal } from './product-detail-modal';


export default function ProductsPage() {
  const { toast } = useToast();
  const { apiFetch } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const fetchProductsAndCategories = useCallback(async () => {
    setIsLoading(true);
    try {
      const [productsResponse, categoriesResponse] = await Promise.all([
        apiFetch('/api/products'),
        apiFetch('/api/categories')
      ]);

      if (!productsResponse.ok) throw new Error('No se pudieron obtener los productos.');
      if (!categoriesResponse.ok) throw new Error('No se pudieron obtener las categorías.');
      
      const productsData = await productsResponse.json();
      const categoriesData = await categoriesResponse.json();

      setProducts(productsData);
      setCategories(categoriesData);
    } catch (error) {
      toast({
        title: 'Error al cargar datos',
        description: error instanceof Error ? error.message : 'Ocurrió un error inesperado.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [apiFetch, toast]);

  useEffect(() => {
    fetchProductsAndCategories();
  }, [fetchProductsAndCategories]);

  const handleAddProduct = () => {
    setSelectedProduct(null);
    setTimeout(() => {
        setIsFormOpen(true);
    }, 100);
  };

  const handleEditProduct = (product: Product) => {
    setSelectedProduct(product);
    setTimeout(() => {
        setIsFormOpen(true);
    }, 100);
  };

  const handleViewDetails = (product: Product) => {
    setSelectedProduct(product);
    setIsDetailModalOpen(true);
  };

  const handleDeleteProduct = async (slug: string) => {
    try {
      const response = await apiFetch(`/api/products/${slug}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error('No se pudo eliminar el producto.');
      }
      toast({
        title: '¡Producto Eliminado!',
        description: 'El producto ha sido eliminado correctamente.',
      });
      await fetchProductsAndCategories();
    } catch (error) {
      toast({
        title: 'Error al eliminar',
        description: error instanceof Error ? error.message : 'Ocurrió un error inesperado.',
        variant: 'destructive',
      });
    }
  };

  const handleSaveProduct = async (productData: Product, originalSlug?: string) => {
    const isEditing = !!originalSlug;
    setIsSaving(true);
    
    const url = isEditing ? `/api/products/${originalSlug}` : '/api/products';
    const method = isEditing ? 'PUT' : 'POST';

    try {
        const response = await apiFetch(url, {
            method: method,
            body: JSON.stringify(productData),
        });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'No se pudo guardar el producto.');
      }

      const savedProduct = await response.json();

      await fetchProductsAndCategories();
      toast({
        title: isEditing ? '¡Producto Actualizado!' : '¡Producto Creado!',
        description: `El producto "${savedProduct.name}" se ha guardado exitosamente.`,
      });
      setIsFormOpen(false);

    } catch (error) {
      toast({
        title: 'Error al guardar',
        description: error instanceof Error ? error.message : 'Ocurrió un error inesperado.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
      setSelectedProduct(null);
    }
  };

  const handleToggleStatus = async (product: Product) => {
    const { slug, status: currentStatus } = product;
    const newStatus = currentStatus === 'publicado' ? 'oculto' : 'publicado';

    try {
      const response = await apiFetch(`/api/products/${slug}`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus }),
      });
       if (!response.ok) throw new Error('No se pudo cambiar el estado del producto.');

      await fetchProductsAndCategories();
      
      toast({
        title: '¡Estado Actualizado!',
        description: `El estado del producto ha sido cambiado a ${newStatus}.`,
      });
    } catch (error) {
        toast({
            title: 'Error al actualizar estado',
            description: error instanceof Error ? error.message : 'Ocurrió un error inesperado.',
            variant: 'destructive',
        })
    }
  };
  
  const handleBulkUpdateStatus = async (newStatus: ProductStatus) => {
    const selectedSlugs = table.getFilteredSelectedRowModel().rows.map(row => row.original.slug);
    if (selectedSlugs.length === 0) return;

    try {
      const response = await apiFetch('/api/products', {
        method: 'PUT',
        body: JSON.stringify({ slugs: selectedSlugs, status: newStatus }),
      });

      if (!response.ok) {
        throw new Error('No se pudo actualizar el estado de los productos.');
      }
      
      await fetchProductsAndCategories();
      table.resetRowSelection();
      toast({
        title: '¡Productos Actualizados!',
        description: `${selectedSlugs.length} productos se han actualizado a "${newStatus}".`
      });

    } catch (error) {
        toast({
            title: 'Error en Actualización Múltiple',
            description: error instanceof Error ? error.message : 'Ocurrió un error inesperado.',
            variant: 'destructive',
        })
    }
  }

  
  const [rowSelection, setRowSelection] = useState({})
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [sorting, setSorting] = useState<SortingState>([])

  const table = useReactTable({
    data: products,
    columns: columns({
      onEdit: handleEditProduct,
      onDelete: handleDeleteProduct,
      onToggleStatus: handleToggleStatus,
      onViewDetails: handleViewDetails,
    }),
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
    },
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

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
        isSaving={isSaving}
        categories={categories}
      />
      {selectedProduct && (
        <ProductDetailModal
            isOpen={isDetailModalOpen}
            onOpenChange={setIsDetailModalOpen}
            product={selectedProduct}
        />
      )}
      <DataTable table={table} columns={columns({onEdit: handleEditProduct, onDelete: handleDeleteProduct, onToggleStatus: handleToggleStatus, onViewDetails: handleViewDetails,})} data={products} toolbar={<ProductTableToolbar table={table} categories={categories} onBulkUpdate={handleBulkUpdateStatus} />} />
    </div>
  );
}
