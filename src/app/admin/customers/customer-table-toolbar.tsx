
"use client"

import { Cross2Icon } from "@radix-ui/react-icons"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table } from "@tanstack/react-table"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { SlidersHorizontal } from "lucide-react"

interface DataTableToolbarProps<TData> {
  table: Table<TData>
  searchTerm: string;
  setSearchTerm: (value: string) => void;
}

const statusOptions = {
    active: "Activos",
    deleted: "Eliminados",
    all: "Todos"
}

export function DataTableToolbar<TData>({
  table,
  searchTerm,
  setSearchTerm,
}: DataTableToolbarProps<TData>) {
  const isFiltered = searchTerm !== ''
  const statusFilter = table.getColumn("is_deleted")?.getFilterValue() as string ?? "active"

  return (
    <div className="flex items-center justify-between">
      <div className="flex flex-1 items-center space-x-2">
        <Input
          placeholder="Filtrar por nombre o email..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          className="h-8 w-full md:w-[250px]"
        />
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-8">
                    <SlidersHorizontal className="mr-2 h-4 w-4" />
                    Ver: {statusOptions[statusFilter as keyof typeof statusOptions]}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuLabel>Filtrar por estado</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {Object.entries(statusOptions).map(([key, value]) => (
                    <DropdownMenuCheckboxItem
                        key={key}
                        checked={statusFilter === key}
                        onCheckedChange={() => table.getColumn("is_deleted")?.setFilterValue(key)}
                    >
                        {value}
                    </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
        {isFiltered && (
          <Button
            variant="ghost"
            onClick={() => setSearchTerm('')}
            className="h-8 px-2 lg:px-3"
          >
            Reset
            <Cross2Icon className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  )
}
