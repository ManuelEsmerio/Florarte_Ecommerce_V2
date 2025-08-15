
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Product, ProductCategory, ProductStatus } from '@/lib/definitions';
import { allProducts } from '@/lib/data/product-data';
import { productCategories } from '@/lib/data/categories-data';
import { ProductForm } from './product-form';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle } from 'lucide-react';
import { columns } from './columns';
import { DataTable } from '@/components/ui/data-table/data-table';
import { ProductTableToolbar } from './product-table-toolbar';
import { useReactTable, getCoreRowModel, getPaginationRowModel, getSortedRowModel, SortingState, ColumnFiltersState, VisibilityState, RowSelectionState, PaginationState } from '@tanstack/react-table';
import { DataTableSkeleton } from '@/components/ui/data-table/data-table-skeleton';
import { ProductDetailModal } from './product-detail-modal';
import { occasions as allOccasions } from '@/lib/data/occasions-data';
import type { Occasion } from '@/lib/definitions';


export default function ProductsPage() {
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [occasions, setOccasions] = useState<Occasion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [rowSelection, setRowSelection] = useState({})
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [sorting, setSorting] = useState<SortingState>([])
  
  const pagination = useMemo<PaginationState>(
    () => ({ pageIndex: 0, pageSize: 10 }),
    []
  );
  const [totalRows, setTotalRows] = useState(0);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const { pageIndex, pageSize } = pagination;
    const nameFilter = (columnFilters.find(f => f.id === 'name')?.value as string) || '';
    const categoryFilter = (columnFilters.find(f => f.id === 'category')?.value as string[]) || [];

    const filteredData = allProducts.filter(product => {
      const nameMatch = nameFilter ? product.name.toLowerCase().includes(nameFilter.toLowerCase()) || product.code.toLowerCase().includes(nameFilter.toLowerCase()) : true;
      const categoryMatch = categoryFilter.length > 0 ? categoryFilter.includes(product.category.name) : true;
      return nameMatch && categoryMatch;
    });

    setProducts(filteredData.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize));
    setTotalRows(filteredData.length);
    setCategories(productCategories);
    setOccasions(allOccasions);
    setIsLoading(false);
  }, [pagination, columnFilters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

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

  const handleDeleteProduct = useCallback(async (slug: string) => {
    const productIndex = allProducts.findIndex(p => p.slug === slug);
    if (productIndex > -1) {
        allProducts.splice(productIndex, 1);
        toast({ title: '¡Producto Eliminado!', description: 'El producto ha sido eliminado correctamente.' });
        await fetchData();
    } else {
        toast({ title: 'Error', description: 'Producto no encontrado', variant: 'destructive'});
    }
  }, [fetchData, toast]);

  const handleToggleStatus = useCallback(async (product: Product) => {
    const { slug, status: currentStatus } = product;
    const newStatus = currentStatus === 'publicado' ? 'oculto' : 'publicado';

    const productIndex = allProducts.findIndex(p => p.slug === slug);
    if(productIndex > -1) {
        allProducts[productIndex].status = newStatus;
        await fetchData();
        toast({ title: '¡Estado Actualizado!', description: `El estado del producto ha sido cambiado a ${newStatus}.` });
    } else {
         toast({ title: 'Error', description: 'Producto no encontrado', variant: 'destructive'});
    }
  }, [fetchData, toast]);

  const handleSaveProduct = useCallback(async (productData: any, imageFiles: File[], id?: number) => {
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Aquí iría la lógica para subir las `imageFiles` a un servidor y obtener las URLs.
    // Por ahora, simularemos que las URLs son las de los previews.
    const uploadedImageUrls = imageFiles.map(file => ({
        src: URL.createObjectURL(file), // En un caso real, sería la URL del servidor
        alt: productData.name,
        is_primary: false,
    }));
    if (uploadedImageUrls.length > 0) uploadedImageUrls[0].is_primary = true;

    const category = categories.find(c => c.id === productData.category_id);
    if (!category) {
        toast({ title: 'Error', description: 'Categoría no válida.', variant: 'destructive' });
        setIsSaving(false);
        return;
    }
    
    const slug = productData.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

    const completeProductData = {
        ...productData,
        slug,
        code: productData.code || (category.prefix + String(Math.floor(Math.random() * 1000)).padStart(3, '0')),
        category,
        occasions: occasions.filter(o => productData.occasion_ids.includes(o.id)),
        images: uploadedImageUrls.length > 0 ? uploadedImageUrls : selectedProduct?.images || [],
        image: uploadedImageUrls.length > 0 ? uploadedImageUrls[0].src : selectedProduct?.image || 'https://placehold.co/600x600.png',
        status: selectedProduct?.status || 'borrador',
    };

    if (id) {
        const index = allProducts.findIndex(p => p.id === id);
        if (index > -1) {
            allProducts[index] = { ...allProducts[index], ...completeProductData };
        }
    } else {
        const newProduct: Product = {
            id: Math.max(0, ...allProducts.map(p => p.id)) + 1,
            ...completeProductData
        };
        allProducts.push(newProduct);
    }

    await fetchData();
    toast({
        title: id ? '¡Producto Actualizado!' : '¡Producto Creado!',
        description: `El producto "${productData.name}" se ha guardado exitosamente.`,
    });
    setIsFormOpen(false);
    setIsSaving(false);
    setSelectedProduct(null);
  }, [fetchData, toast, categories, occasions, selectedProduct]);


  const tableColumns = useMemo(() => columns({
      onEdit: handleEditProduct,
      onDelete: handleDeleteProduct,
      onToggleStatus: handleToggleStatus,
      onViewDetails: handleViewDetails,
  }), [handleDeleteProduct, handleToggleStatus]);

  const table = useReactTable({
    data: products,
    columns: tableColumns,
    pageCount: Math.ceil(totalRows / pagination.pageSize),
    state: { sorting, columnVisibility, rowSelection, columnFilters, pagination },
    enableRowSelection: true,
    manualPagination: true,
    manualFiltering: true,
    manualSorting: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: (updater) => {
        const newState = typeof updater === 'function' ? updater(pagination) : updater;
        table.setPagination(newState);
    },
    getCoreRowModel: getCoreRowModel(),
  });

  const handleBulkUpdateStatus = async (newStatus: ProductStatus) => {
    const selectedSlugs = table.getFilteredSelectedRowModel().rows.map(row => row.original.slug);
    if (selectedSlugs.length === 0) return;

    selectedSlugs.forEach(slug => {
        const index = allProducts.findIndex(p => p.slug === slug);
        if(index > -1) {
            allProducts[index].status = newStatus;
        }
    });
    
    await fetchData();
    table.resetRowSelection();
    toast({
      title: '¡Productos Actualizados!',
      description: `${selectedSlugs.length} productos se han actualizado a "${newStatus}".`
    });
  }

  if (isLoading && products.length === 0) {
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
        occasions={occasions}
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
        data={products} 
        toolbar={<ProductTableToolbar table={table} categories={categories} onBulkUpdate={handleBulkUpdateStatus} />} 
        isLoading={isLoading}
      />
    </div>
  );
}
