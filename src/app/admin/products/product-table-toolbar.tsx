// src/app/admin/products/product-table-toolbar.tsx
"use client"

import { Table } from "@tanstack/react-table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { SlidersHorizontal, ChevronDown, CheckCircle, EyeOff } from "lucide-react"
import { useEffect, useState } from "react"
import { useDebounce } from "@/hooks/use-debounce"
import type { ProductStatus } from "@/lib/definitions"
import type { ProductCategory } from "@/lib/definitions"

interface ProductTableToolbarProps<TData> {
  table: Table<TData>
  categories: ProductCategory[]
  onBulkUpdate: (status: ProductStatus) => void;
}

const statusTranslations: Record<ProductStatus, string> = {
    publicado: "Publicado",
    oculto: "Oculto",
    borrador: "Borrador"
}

export function ProductTableToolbar<TData>({
  table,
  categories,
  onBulkUpdate,
}: ProductTableToolbarProps<TData>) {

  const [filterValue, setFilterValue] = useState(
    (table.getColumn("name")?.getFilterValue() as string) ?? ""
  );
  const debouncedFilterValue = useDebounce(filterValue, 300);

  useEffect(() => {
    table.getColumn("name")?.setFilterValue(debouncedFilterValue);
  }, [debouncedFilterValue, table]);

  const handleCategoryFilterChange = (categoryName: string) => {
    const currentFilter = (table.getColumn("category")?.getFilterValue() as string[]) ?? [];
    const newFilter = currentFilter.includes(categoryName)
      ? currentFilter.filter(s => s !== categoryName)
      : [...currentFilter, categoryName];
    
    table.getColumn("category")?.setFilterValue(newFilter.length > 0 ? newFilter : undefined);
  };
  
  const selectedCategories = (table.getColumn("category")?.getFilterValue() as string[]) ?? [];
  const selectedRowsCount = table.getFilteredSelectedRowModel().rows.length;

  const mainCategories = categories.filter(c => !c.parent_id);

  const handleStatusFilterChange = (status: ProductStatus) => {
    const currentFilter = (table.getColumn("status")?.getFilterValue() as string[]) ?? [];
    const newFilter = currentFilter.includes(status)
      ? currentFilter.filter(s => s !== status)
      : [...currentFilter, status];
    
    table.getColumn("status")?.setFilterValue(newFilter.length > 0 ? newFilter : undefined);
  }

  const selectedStatuses = (table.getColumn("status")?.getFilterValue() as string[]) ?? [];

  return (
    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
      <div className="flex flex-col md:flex-row flex-1 items-center space-y-2 md:space-y-0 md:space-x-2 w-full">
        <Input
          placeholder="Filtrar por nombre o código..."
          value={filterValue}
          onChange={(event) => setFilterValue(event.target.value)}
          className="h-8 w-full md:w-[250px]"
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="h-8 w-full md:w-auto">
              <SlidersHorizontal className="mr-2 h-4 w-4" />
              Categoría
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Filtrar por categoría</DropdownMenuLabel>
            <DropdownMenuSeparator />
            
            {mainCategories.map(category => (
                <DropdownMenuCheckboxItem
                    key={category.id}
                    className="capitalize"
                    checked={selectedCategories.includes(category.name)}
                    onCheckedChange={() => handleCategoryFilterChange(category.name)}
                >
                    {category.name}
                </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="h-8 w-full md:w-auto">
              <SlidersHorizontal className="mr-2 h-4 w-4" />
              Estado
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Filtrar por estado</DropdownMenuLabel>
            <DropdownMenuSeparator />
            
            {Object.keys(statusTranslations).map((status) => (
                <DropdownMenuCheckboxItem
                    key={status}
                    className="capitalize"
                    checked={selectedStatuses.includes(status)}
                    onCheckedChange={() => handleStatusFilterChange(status as ProductStatus)}
                >
                    {statusTranslations[status as ProductStatus]}
                </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
         {selectedRowsCount > 0 && (
           <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="h-8">
                Acciones en lote ({selectedRowsCount})
                <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Modificar estado</DropdownMenuLabel>
              <DropdownMenuItem onSelect={() => onBulkUpdate('publicado')}>
                <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
                Publicar seleccionados
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => onBulkUpdate('oculto')}>
                <EyeOff className="mr-2 h-4 w-4 text-orange-500" />
                Ocultar seleccionados
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </div>
  )
}
