
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Product, ProductCategory, ProductStatus, allProducts } from '@/lib/product-data';
import { productCategories } from '@/lib/data/categories-data';
import { ProductForm } from './product-form';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle } from 'lucide-react';
import { columns } from './columns';
import { DataTable } from '@/components/ui/data-table/data-table';
import { ProductTableToolbar } from './product-table-toolbar';
import { useReactTable, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, SortingState, ColumnFiltersState, VisibilityState, RowSelectionState } from '@tanstack/react-table';
import { DataTableSkeleton } from '@/components/ui/data-table/data-table-skeleton';
import { ProductDetailModal } from './product-detail-modal';


export default function ProductsPage() {
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const fetchProductsAndCategories = useCallback(async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 300));
    setProducts(allProducts);
    setCategories(productCategories);
    setIsLoading(false);
  }, []);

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
    const productIndex = allProducts.findIndex(p => p.slug === slug);
    if (productIndex > -1) {
        allProducts.splice(productIndex, 1);
        toast({ title: '¡Producto Eliminado!', description: 'El producto ha sido eliminado correctamente.' });
        await fetchProductsAndCategories();
    } else {
        toast({ title: 'Error', description: 'Producto no encontrado', variant: 'destructive'});
    }
  };

  const handleSaveProduct = async (productData: Product, originalSlug?: string) => {
    const isEditing = !!originalSlug;
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if(isEditing) {
        const index = allProducts.findIndex(p => p.slug === originalSlug);
        if(index > -1) {
            allProducts[index] = { ...allProducts[index], ...productData };
        }
    } else {
        const newProduct: Product = {
            id: Math.max(...allProducts.map(p => p.id)) + 1,
            ...productData
        };
        allProducts.push(newProduct);
    }

    await fetchProductsAndCategories();
    toast({
      title: isEditing ? '¡Producto Actualizado!' : '¡Producto Creado!',
      description: `El producto "${productData.name}" se ha guardado exitosamente.`,
    });
    setIsFormOpen(false);
    setIsSaving(false);
    setSelectedProduct(null);
  };

  const handleToggleStatus = async (product: Product) => {
    const { slug, status: currentStatus } = product;
    const newStatus = currentStatus === 'publicado' ? 'oculto' : 'publicado';

    const productIndex = allProducts.findIndex(p => p.slug === slug);
    if(productIndex > -1) {
        allProducts[productIndex].status = newStatus;
        await fetchProductsAndCategories();
        toast({ title: '¡Estado Actualizado!', description: `El estado del producto ha sido cambiado a ${newStatus}.` });
    } else {
         toast({ title: 'Error', description: 'Producto no encontrado', variant: 'destructive'});
    }
  };
  
  const handleBulkUpdateStatus = async (newStatus: ProductStatus) => {
    const selectedSlugs = table.getFilteredSelectedRowModel().rows.map(row => row.original.slug);
    if (selectedSlugs.length === 0) return;

    selectedSlugs.forEach(slug => {
        const index = allProducts.findIndex(p => p.slug === slug);
        if(index > -1) {
            allProducts[index].status = newStatus;
        }
    });
    
    await fetchProductsAndCategories();
    table.resetRowSelection();
    toast({
      title: '¡Productos Actualizados!',
      description: `${selectedSlugs.length} productos se han actualizado a "${newStatus}".`
    });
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
        occasions={[]}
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
