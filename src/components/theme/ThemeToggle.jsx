import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Sun, Moon, Monitor, Check } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useMediaQuery } from '@/hooks/use-media-query';
import { cn } from '@/lib/utils';

const THEME_OPTIONS = [
  { value: 'light', label: 'Claro', icon: Sun },
  { value: 'dark', label: 'Escuro', icon: Moon },
  { value: 'system', label: 'Sistema', icon: Monitor },
];

export function ThemeToggle({ className, ...props }) {
  const { theme, setTheme } = useTheme();
  const [isTooltipOpen, setIsTooltipOpen] = useState(false);
  const buttonRef = useRef(null);
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)');
  
  // Get the current theme for display purposes
  const displayTheme = theme === 'system' ? (prefersDark ? 'dark' : 'light') : theme;
  const nextTheme = displayTheme === 'dark' ? 'light' : 'dark';
  const currentThemeOption = THEME_OPTIONS.find(opt => opt.value === theme) || THEME_OPTIONS[0];
  const nextThemeOption = THEME_OPTIONS.find(opt => opt.value === nextTheme) || THEME_OPTIONS[1];

  // Handle theme toggle with keyboard navigation
  const handleKeyDown = (e) => {
    if (['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Escape'].includes(e.key)) {
      e.preventDefault();
      
      if (e.key === 'Escape') {
        setIsTooltipOpen(false);
        buttonRef.current?.focus();
        return;
      }
      
      const options = THEME_OPTIONS.map(opt => opt.value);
      const currentIndex = options.indexOf(theme);
      let nextIndex = 0;

      if (['ArrowDown', 'ArrowRight'].includes(e.key)) {
        nextIndex = (currentIndex + 1) % options.length;
      } else {
        nextIndex = (currentIndex - 1 + options.length) % options.length;
      }

      setTheme(options[nextIndex]);
    }
  };

  // Set theme and update ARIA attributes
  const selectTheme = (newTheme) => {
    setTheme(newTheme);
    setIsTooltipOpen(false);
    // Move focus back to the button for better keyboard navigation
    setTimeout(() => buttonRef.current?.focus(), 0);
  };

  // Toggle between light and dark themes directly
  const toggleTheme = () => {
    selectTheme(nextTheme);
  };

  // Close tooltip when clicking outside
  useEffect(() => {
    if (!isTooltipOpen) return;
    
    const handleClickOutside = (e) => {
      if (buttonRef.current && !buttonRef.current.contains(e.target)) {
        setIsTooltipOpen(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isTooltipOpen]);

  return (
    <TooltipProvider>
      <Tooltip open={isTooltipOpen} onOpenChange={setIsTooltipOpen}>
        <TooltipTrigger asChild>
          <Button
            ref={buttonRef}
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            onKeyDown={handleKeyDown}
            className={cn(
              'relative rounded-full w-10 h-10',
              'transition-all duration-200',
              'hover:bg-accent/20 hover:scale-105',
              'focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2',
              'dark:focus:ring-offset-gray-900',
              className
            )}
            aria-label={`Tema atual: ${currentThemeOption.label}. Pressione para mudar para tema ${nextThemeOption.label}.`}
            aria-haspopup="menu"
            aria-expanded={isTooltipOpen}
            data-theme={displayTheme}
            {...props}
          >
            {displayTheme === 'dark' ? (
              <Sun className="h-5 w-5 text-amber-400 transition-transform duration-200 group-hover:rotate-12" aria-hidden="true" />
            ) : (
              <Moon className="h-5 w-5 text-indigo-600 transition-transform duration-200 group-hover:rotate-12" aria-hidden="true" />
            )}
            <span className="sr-only">
              {`Mudar para tema ${nextThemeOption.label.toLowerCase()}`}
            </span>
          </Button>
        </TooltipTrigger>
        <TooltipContent 
          side="bottom" 
          sideOffset={8}
          className="p-1.5"
          onKeyDown={(e) => e.key === 'Escape' && setIsTooltipOpen(false)}
        >
          <div className="flex flex-col gap-1 w-32">
            {THEME_OPTIONS.map((option) => {
              const Icon = option.icon;
              const isActive = theme === option.value;
              
              return (
                <button
                  key={option.value}
                  onClick={() => selectTheme(option.value)}
                  className={cn(
                    'flex items-center justify-between w-full px-3 py-2 rounded-md text-sm font-medium',
                    'transition-colors duration-150',
                    isActive 
                      ? 'bg-primary/10 text-primary' 
                      : 'hover:bg-accent/50 text-foreground/80 hover:text-foreground',
                    'focus:outline-none focus:ring-1 focus:ring-primary/50'
                  )}
                  aria-current={isActive ? 'true' : 'false'}
                >
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    <span>{option.label}</span>
                  </div>
                  {isActive && <Check className="h-4 w-4 text-primary" />}
                </button>
              );
            })}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
