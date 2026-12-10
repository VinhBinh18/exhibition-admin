"use client";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from "@/components/ui/command";
import { FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { InlineLoadingSpinner } from "@/components/ui/save-loading";
import { cn } from "@/lib/utils";
import { Check, ChevronsUpDown } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { ControllerRenderProps, FieldValues } from "react-hook-form";
import { useFormContext } from "react-hook-form";

export type LazyLoadOption = {
  value: string;
  label: string;
  meta?: Record<string, string>;
};

export type LazyLoadFetchPageParams = {
  search: string;
  pageIndex: number;
  pageSize: number;
};

export type LazyLoadFormComboboxProps = {
  name: string;
  label?: string;
  isRequired?: boolean;
  disabled?: boolean;
  placeholder?: string;
  seedOptions?: LazyLoadOption[];
  isSeedLoading?: boolean;
  savedValue?: string;
  savedLabel?: string;
  /** Hidden form field synced with option label (for save payload names). */
  labelFieldName?: string;
  pageSize?: number;
  fetchPage: (params: LazyLoadFetchPageParams) => Promise<LazyLoadOption[]>;
  /** Extra form updates when an option is selected (e.g. country code). */
  onOptionSelect?: (option: LazyLoadOption) => void;
  /** Reset/refetch dependency key (e.g. countryCode for ports). */
  fetchKey?: string;
};

function optionMatchesValue(optionValue: string, currentValue: string): boolean {
  return String(optionValue) === String(currentValue);
}

function useDebounce<T>(value: T, delay = 400): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedValue(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

type LazyLoadComboboxBodyProps = {
  field: ControllerRenderProps<FieldValues, string>;
  label?: string;
  isRequired?: boolean;
  disabled?: boolean;
  placeholder?: string;
  seedOptions: LazyLoadOption[];
  isSeedLoading: boolean;
  savedValue: string;
  savedLabel: string;
  labelFieldName?: string;
  pageSize: number;
  fetchPage: (params: LazyLoadFetchPageParams) => Promise<LazyLoadOption[]>;
  onOptionSelect?: (option: LazyLoadOption) => void;
  fetchKey?: string;
};

function LazyLoadComboboxBody({
  field,
  label,
  isRequired,
  disabled,
  placeholder,
  seedOptions,
  isSeedLoading,
  savedValue,
  savedLabel,
  labelFieldName,
  pageSize,
  fetchPage,
  onOptionSelect,
  fetchKey
}: LazyLoadComboboxBodyProps) {
  const { setValue } = useFormContext();
  const [open, setOpen] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState("");
  const debouncedSearch = useDebounce(searchKeyword.trim(), 400);
  const [labelByValue, setLabelByValue] = useState<Record<string, string>>({});
  const [lazyOptions, setLazyOptions] = useState<LazyLoadOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const value = String(field.value ?? "");

  const savedOption = useMemo((): LazyLoadOption | null => {
    const id = savedValue.trim();
    if (!id) return null;
    const fromLists = [...seedOptions, ...lazyOptions].find((o) => o.value === id);
    if (fromLists) return fromLists;
    const fallbackLabel = (savedLabel || labelByValue[id] || id).trim();
    return fallbackLabel ? { value: id, label: fallbackLabel } : null;
  }, [savedValue, savedLabel, seedOptions, lazyOptions, labelByValue]);

  const mergedOptions = useMemo(() => {
    const seen = new Set<string>();
    const out: LazyLoadOption[] = [];
    const push = (opt?: LazyLoadOption | null) => {
      if (!opt?.value || seen.has(opt.value)) return;
      seen.add(opt.value);
      out.push(opt);
    };
    if (savedOption) push(savedOption);
    const optionSources = debouncedSearch ? lazyOptions : [...lazyOptions, ...seedOptions];
    for (const opt of optionSources) push(opt);
    return out;
  }, [lazyOptions, seedOptions, savedOption, debouncedSearch]);

  useEffect(() => {
    if (!value) return;
    const match = mergedOptions.find((o) => optionMatchesValue(o.value, value));
    if (!match) return;
    setLabelByValue((prev) => (prev[value] === match.label ? prev : { ...prev, [value]: match.label }));
    if (labelFieldName) {
      setValue(labelFieldName, match.label, { shouldDirty: false, shouldValidate: false });
    }
  }, [value, mergedOptions, labelFieldName, setValue]);

  const loadPage = useCallback(
    async (nextPage: number, isFirstPage: boolean, search: string) => {
      setLoading(true);
      try {
        const nextData = await fetchPage({
          search,
          pageIndex: nextPage,
          pageSize
        });
        setLazyOptions((prev) => (isFirstPage ? nextData : [...prev, ...nextData]));
        setPageIndex(nextPage);
        setHasMore(nextData.length === pageSize);
      } catch (error) {
        console.error("Failed to fetch lazy-load options:", error);
        if (isFirstPage) setLazyOptions([]);
        setHasMore(false);
      } finally {
        setLoading(false);
      }
    },
    [fetchPage, pageSize]
  );

  useEffect(() => {
    if (!open) return;
    setLazyOptions([]);
    setPageIndex(0);
    setHasMore(true);
    void loadPage(1, true, debouncedSearch);
  }, [open, debouncedSearch, loadPage, fetchKey]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (disabled) return;
    setOpen(nextOpen);
    if (!nextOpen) {
      setSearchKeyword("");
    }
  };

  const isOptionsLoading = isSeedLoading || loading;
  const buttonLabel =
    mergedOptions.find((o) => optionMatchesValue(o.value, value))?.label ??
    (value ? labelByValue[value] : "") ??
    "";

  return (
    <FormItem className="flex flex-col">
      <FormLabel>
        {label} {isRequired && <span className="text-red-500">*</span>}
      </FormLabel>
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <FormControl>
            <Button
              type="button"
              variant="outline"
              role="combobox"
              aria-expanded={open}
              disabled={disabled}
              className={cn("w-full justify-between", !value && "text-muted-foreground")}>
              <span className="min-w-0 flex-1 truncate text-left">
                {buttonLabel || placeholder || ""}
              </span>
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </FormControl>
        </PopoverTrigger>
        <PopoverContent
          className="z-[250] w-[var(--radix-popover-trigger-width)] min-w-[280px] p-0"
          align="start">
          <Command shouldFilter={false}>
            <CommandInput
              placeholder="Search..."
              className="h-9"
              value={searchKeyword}
              onValueChange={setSearchKeyword}
            />
            <CommandList
              onScroll={(e) => {
                if (!open || loading || !hasMore) return;
                const target = e.currentTarget;
                const nearBottom =
                  target.scrollTop + target.clientHeight >= target.scrollHeight - 24;
                if (!nearBottom) return;
                void loadPage(pageIndex + 1, false, debouncedSearch);
              }}>
              <CommandEmpty>
                {isOptionsLoading ? (
                  <span className="text-muted-foreground flex flex-col items-center gap-2 py-6 text-sm">
                    <InlineLoadingSpinner className="h-8 w-8" />
                    Loading options…
                  </span>
                ) : mergedOptions.length === 0 ? (
                  <span className="text-muted-foreground py-6 text-center text-sm">
                    No options available.
                  </span>
                ) : (
                  "No item found."
                )}
              </CommandEmpty>
              <CommandGroup>
                {mergedOptions.map((option) => (
                  <CommandItem
                    key={option.value}
                    value={option.label}
                    onSelect={() => {
                      setLabelByValue((prev) => ({ ...prev, [option.value]: option.label }));
                      field.onChange(option.value);
                      if (labelFieldName) {
                        setValue(labelFieldName, option.label, {
                          shouldDirty: true,
                          shouldValidate: false
                        });
                      }
                      onOptionSelect?.(option);
                      handleOpenChange(false);
                    }}>
                    {option.label}
                    <Check
                      className={cn(
                        "ml-auto h-4 w-4",
                        optionMatchesValue(option.value, value) ? "opacity-100" : "opacity-0"
                      )}
                    />
                  </CommandItem>
                ))}
                {loading && mergedOptions.length > 0 && (
                  <div className="text-muted-foreground px-2 py-2 text-xs">Loading more…</div>
                )}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </FormItem>
  );
}

export function LazyLoadFormCombobox({
  name,
  label,
  isRequired,
  disabled,
  placeholder,
  seedOptions = [],
  isSeedLoading = false,
  savedValue = "",
  savedLabel = "",
  labelFieldName,
  pageSize = 20,
  fetchPage,
  onOptionSelect,
  fetchKey
}: LazyLoadFormComboboxProps) {
  const { control } = useFormContext();

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <LazyLoadComboboxBody
          field={field}
          label={label}
          isRequired={isRequired}
          disabled={disabled}
          placeholder={placeholder}
          seedOptions={seedOptions}
          isSeedLoading={isSeedLoading}
          savedValue={savedValue}
          savedLabel={savedLabel}
          labelFieldName={labelFieldName}
          pageSize={pageSize}
          fetchPage={fetchPage}
          onOptionSelect={onOptionSelect}
          fetchKey={fetchKey}
        />
      )}
    />
  );
}
