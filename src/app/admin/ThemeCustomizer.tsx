
'use client'

import { Paintbrush, Monitor, Sun, Moon, Check } from "lucide-react"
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
import { useEffect, useState } from "react"

const themes = [
  { name: 'theme-default', label: 'Sakura', color: 'bg-[#FF2D78]' },
  { name: 'theme-lavender', label: 'Lavanda', color: 'bg-[#8B5CF6]' },
  { name: 'theme-mint', label: 'Menta', color: 'bg-[#10B981]' },
  { name: 'theme-peach', label: 'Durazno', color: 'bg-[#FB923C]' },
];

export function ThemeCustomizer() {
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [currentThemeName, setCurrentThemeName] = useState('theme-default');

  useEffect(() => {
    const savedTheme = localStorage.getItem('admin-color-theme') || 'theme-default';
    setCurrentThemeName(savedTheme);
    // Apply on mount
    document.body.classList.forEach(className => {
      if (className.startsWith('theme-')) {
        document.body.classList.remove(className);
      }
    });
    document.body.classList.add(savedTheme);
  }, []);

  const handleModeChange = (mode: string) => {
    setTheme(mode);
  }
  
  const handleThemeChange = (newThemeName: string) => {
    document.body.classList.forEach(className => {
      if (className.startsWith('theme-')) {
        document.body.classList.remove(className);
      }
    });
    document.body.classList.add(newThemeName);
    localStorage.setItem('admin-color-theme', newThemeName);
    setCurrentThemeName(newThemeName);
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-primary/10 hover:text-primary transition-all">
          <Paintbrush className="h-5 w-5" />
          <span className="sr-only">Personalizar Tema</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-6 rounded-[2rem] border-none shadow-2xl bg-background/95 backdrop-blur-xl animate-fade-in" align="end">
        <div className="grid gap-8">
          <div className="space-y-4">
            <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground ml-1">Modo de Visualización</Label>
            <div className="grid grid-cols-3 gap-2">
              <Button
                variant={theme === 'light' ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleModeChange('light')}
                className={cn(
                    "h-10 rounded-xl font-bold text-xs gap-2 transition-all",
                    theme === 'light' ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-muted-foreground hover:text-primary"
                )}
              >
                <Sun className="h-3.5 w-3.5" />
                Claro
              </Button>
              <Button
                variant={theme === 'dark' ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleModeChange('dark')}
                className={cn(
                    "h-10 rounded-xl font-bold text-xs gap-2 transition-all",
                    theme === 'dark' ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-muted-foreground hover:text-primary"
                )}
              >
                <Moon className="h-3.5 w-3.5" />
                Oscuro
              </Button>
              <Button
                variant={theme === 'system' ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleModeChange('system')}
                className={cn(
                    "h-10 rounded-xl font-bold text-xs gap-2 transition-all",
                    theme === 'system' ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-muted-foreground hover:text-primary"
                )}
              >
                <Monitor className="h-3.5 w-3.5" />
                Auto
              </Button>
            </div>
          </div>
          <div className="space-y-4">
            <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground ml-1">Color de Marca</Label>
            <div className="grid grid-cols-4 gap-3">
              {themes.map((t) => (
                <div key={t.name} className="flex flex-col items-center gap-2">
                  <button
                    onClick={() => handleThemeChange(t.name)}
                    className={cn(
                      'h-12 w-12 rounded-full transition-all duration-300 flex items-center justify-center relative overflow-hidden group',
                      t.color,
                      currentThemeName === t.name 
                        ? 'ring-4 ring-offset-2 ring-primary scale-110 shadow-lg' 
                        : 'opacity-80 hover:opacity-100 hover:scale-105 shadow-sm'
                    )}
                  >
                    {currentThemeName === t.name && (
                        <Check className="h-5 w-5 text-white animate-in zoom-in duration-300" />
                    )}
                    <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                  <span className={cn(
                      "text-[9px] font-bold uppercase tracking-tighter transition-colors",
                      currentThemeName === t.name ? "text-primary" : "text-muted-foreground"
                  )}>
                    {t.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
