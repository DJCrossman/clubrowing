'use client';

import { Check, ChevronsUpDown } from 'lucide-react';
import * as React from 'react';

import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { useDrawerContentContainer } from '@/components/ui/drawer';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';

interface ComboBoxProps<T extends string> {
  value: T;
  values: { value: T; label: string }[];
  searchPlaceholder?: string;
  selectPlaceholder?: string;
  emptyText?: string;
  onValueChange: (value: T) => void;
}

export function Combobox(props: ComboBoxProps<string>) {
  const {
    value,
    values,
    searchPlaceholder,
    selectPlaceholder,
    emptyText,
    onValueChange,
  } = props;
  const [open, setOpen] = React.useState(false);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const drawerContainer = useDrawerContentContainer();

  const contentRef = React.useCallback((node: HTMLDivElement | null) => {
    if (node && triggerRef.current) {
      node.style.width = `${triggerRef.current.offsetWidth}px`;
    }
  }, []);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            ref={triggerRef}
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between font-normal dark:bg-background"
          />
        }
      >
        {value && values.find((framework) => framework.value === value)?.label}
        {!value && (
          <span className="text-muted-foreground">
            {selectPlaceholder || 'Select item...'}
          </span>
        )}
        <ChevronsUpDown className="opacity-50" />
      </PopoverTrigger>
      <PopoverContent
        ref={contentRef}
        className="p-0"
        container={drawerContainer ?? undefined}
      >
        <Command>
          <CommandInput
            placeholder={searchPlaceholder || 'Search items...'}
            className="h-control"
          />
          <CommandList>
            <CommandEmpty>{emptyText || 'No items found.'}</CommandEmpty>
            <CommandGroup>
              {values.map((framework) => (
                <CommandItem
                  key={framework.value}
                  value={framework.value}
                  onSelect={(currentValue) => {
                    onValueChange(currentValue === value ? '' : currentValue);
                    setOpen(false);
                  }}
                >
                  {framework.label}
                  <Check
                    className={cn(
                      'ml-auto',
                      value === framework.value ? 'opacity-100' : 'opacity-0',
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
