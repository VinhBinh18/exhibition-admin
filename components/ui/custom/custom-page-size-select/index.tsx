"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export const DEFAULT_PAGE_SIZE_OPTIONS = [10, 20, 50, 100, 1000, 10000] as const;

export interface CustomPageSizeSelectProps {
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  options?: readonly number[];
  label?: string;
  disabled?: boolean;
  className?: string;
  selectTriggerClassName?: string;
}

export function CustomPageSizeSelect({
  pageSize,
  onPageSizeChange,
  options = DEFAULT_PAGE_SIZE_OPTIONS,
  label = "Rows per page",
  disabled = false,
  className,
  selectTriggerClassName,
}: CustomPageSizeSelectProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span className="text-muted-foreground text-sm">{label}</span>
      <Select
        value={String(pageSize)}
        disabled={disabled}
        onValueChange={(value) => onPageSizeChange(Number(value))}
      >
        <SelectTrigger className={cn("h-8 w-[90px]", selectTriggerClassName)}>
          <SelectValue placeholder={String(options[0] ?? 20)} />
        </SelectTrigger>
        <SelectContent>
          {options.map((size) => (
            <SelectItem key={size} value={String(size)}>
              {size}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
