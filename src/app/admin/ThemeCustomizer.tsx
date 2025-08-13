
'use client'

import { Paintbrush, Monitor, Sun, Moon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { useTheme } from "next-themes"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

const themes = [
  { name: 'theme-default', label: 'Original', color: 'bg-primary' },
  { name: 'theme-stone', label: 'Stone', color: 'bg-slate-500' },
  { name: 'theme-forest', label: 'Forest', color: 'bg-green-500' },
  { name: 'theme-ocean', label: 'Ocean', color: 'bg-blue-500' },
];

export function ThemeCustomizer() {
  const { theme, setTheme, resolvedTheme } = useTheme()

  const handleModeChange = (mode: string) => {
    setTheme(mode);
  }
  
  const handleThemeChange = (newThemeName: string) => {
    const currentMainTheme = document.body.className.split(' ').find(c => c.startsWith('theme-')) || 'theme-default';
    document.body.classList.remove(currentMainTheme);
    document.body.classList.add(newThemeName);
    localStorage.setItem('admin-color-theme', newThemeName);
  }

  const currentThemeName = typeof window !== 'undefined' 
    ? localStorage.getItem('admin-color-theme') || 'theme-default'
    : 'theme-default';

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon">
          <Paintbrush className="h-5 w-5" />
          <span className="sr-only">Customize Theme</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64">
        <div className="grid gap-6">
          <div className="space-y-2">
            <Label className="font-semibold">Modo</Label>
            <div className="grid grid-cols-3 gap-2">
              <Button
                variant={resolvedTheme === 'light' ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleModeChange('light')}
              >
                <Sun className="mr-2 h-4 w-4" />
                Claro
              </Button>
              <Button
                variant={resolvedTheme === 'dark' ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleModeChange('dark')}
              >
                <Moon className="mr-2 h-4 w-4" />
                Oscuro
              </Button>
              <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                         <Button
                            variant={theme === 'system' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => handleModeChange('system')}
                          >
                            <Monitor className="mr-2 h-4 w-4" />
                            Sistema
                          </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>Sincroniza la apariencia con el tema de tu sistema operativo.</p>
                    </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
          <div className="space-y-2">
            <Label className="font-semibold">Tema de Color</Label>
            <div className="grid grid-cols-4 gap-2">
              {themes.map((t) => (
                <div key={t.name} className="flex flex-col items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className={cn(
                      'h-10 w-10 rounded-full',
                      currentThemeName === t.name && 'border-2 border-primary'
                    )}
                    onClick={() => handleThemeChange(t.name)}
                  >
                    <span className={cn('h-6 w-6 rounded-full', t.color)} />
                  </Button>
                  <span className="text-xs text-muted-foreground">{t.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
