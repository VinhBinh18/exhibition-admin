"use client";

import React from "react";
import { useController, useFormContext } from "react-hook-form";
import { ChevronRight, X } from "lucide-react";
import { FormControl, FormItem, FormLabel } from "@/components/ui/form";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface BreadcrumbItem {
  id: string;
  name: string;
}

interface HierarchicalChipInputProps {
  name: string;
  label?: string;
  isRequired?: boolean;
  disabled?: boolean;
  breadcrumb?: BreadcrumbItem[];
  onBreadcrumbChange?: (breadcrumb: BreadcrumbItem[]) => void;
  onValueChange?: (value: string) => void;
  onClose?: () => void;
  children?: React.ReactNode;
}

export const HierarchicalChipInput = React.forwardRef<
  { closePopover: () => void },
  HierarchicalChipInputProps
>(({
  name,
  label,
  isRequired,
  disabled,
  breadcrumb = [],
  onBreadcrumbChange,
  onValueChange,
  onClose,
  children,
}, ref) => {
  const { control } = useFormContext();
  const [open, setOpen] = React.useState(false);

  const { field, fieldState } = useController({
    control,
    name,
  });

  React.useImperativeHandle(ref, () => ({
    closePopover: () => setOpen(false),
  }));

  const handleClearValue = () => {
    // Remove the last breadcrumb level
    if (breadcrumb.length > 0) {
      const newBreadcrumb = breadcrumb.slice(0, -1);
      onBreadcrumbChange?.(newBreadcrumb);
      
      // Set ID to the parent (last item in new breadcrumb) or clear if empty
      const newId = newBreadcrumb.length > 0 ? newBreadcrumb[newBreadcrumb.length - 1].id : "";
      field.onChange(newId);
      onValueChange?.(newId);
    }
  };

  const handleBreadcrumbClick = (index: number) => {
    const newBreadcrumb = breadcrumb.slice(0, index + 1);
    const selectedId = newBreadcrumb[newBreadcrumb.length - 1]?.id || "";
    onBreadcrumbChange?.(newBreadcrumb);
    if (index === breadcrumb.length - 1) {
      field.onChange(selectedId);
      onValueChange?.(selectedId);
    }
  };

  return (
    <FormItem>
      {label && (
        <FormLabel>
          {label}
          {isRequired && <span className="text-red-500 ml-1">*</span>}
        </FormLabel>
      )}
      <FormControl>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <div
              role="button"
              tabIndex={disabled ? -1 : 0}
              aria-disabled={disabled}
              onKeyDown={(event) => {
                if (!disabled && (event.key === "Enter" || event.key === " ")) {
                  event.preventDefault();
                  setOpen((currentOpen) => !currentOpen);
                }
              }}
              className={`inline-flex w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring min-h-10 h-auto ${disabled ? "pointer-events-none opacity-50" : ""}`}
            >
              <div className="flex items-center gap-1 flex-wrap">
                {breadcrumb.length > 0 ? (
                  <div className="flex items-center gap-1 flex-wrap">
                    {breadcrumb.map((item, index) => (
                      <React.Fragment key={item.id}>
                        <span className="bg-slate-100 text-slate-900 px-2 py-1 rounded text-sm flex items-center gap-1">
                          {item.name}
                          {index === breadcrumb.length - 1 && (
                            <button
                              type="button"
                              aria-label="Clear selection"
                              onClick={(event) => {
                                event.stopPropagation();
                                handleClearValue();
                              }}
                              onKeyDown={(event) => event.stopPropagation()}
                              className="ml-1 hover:text-red-600"
                              disabled={disabled}
                            >
                              <X size={14} />
                            </button>
                          )}
                        </span>
                        {index < breadcrumb.length - 1 && (
                          <ChevronRight size={16} className="text-slate-400" />
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                ) : (
                  <span className="text-slate-400">Select...</span>
                )}
              </div>
            </div>
          </PopoverTrigger>
          <PopoverContent className="w-72 p-0" align="start">
            <div className="p-4">
              {/* Breadcrumb Navigation */}
              {breadcrumb.length > 0 && (
                <div className="flex items-center gap-1 mb-3 pb-3 border-b flex-wrap">
                  <button
                    onClick={() => {
                      onBreadcrumbChange?.([]);
                    }}
                    className="text-sm text-blue-600 hover:underline"
                  >
                    Root
                  </button>
                  {breadcrumb.map((item, index) => (
                    <React.Fragment key={item.id}>
                      <ChevronRight size={14} className="text-slate-400" />
                      <button
                        onClick={() => handleBreadcrumbClick(index)}
                        className="text-sm text-blue-600 hover:underline"
                      >
                        {item.name}
                      </button>
                    </React.Fragment>
                  ))}
                </div>
              )}
              {/* Children Content (passed by parent) */}
              <div className="max-h-60 overflow-y-auto overscroll-y-contain" onWheel={(event) => event.stopPropagation()}>
                {children}
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </FormControl>
      {fieldState.error?.message && (
        <p className="text-sm text-destructive">{fieldState.error.message}</p>
      )}
    </FormItem>
  );
});

HierarchicalChipInput.displayName = "HierarchicalChipInput";
