"use client";

import { ID_DEFAULT } from "@/app/lib/constants";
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
import { Check, ChevronsUpDown, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { ControllerRenderProps, FieldValues } from "react-hook-form";
import { useFormContext } from "react-hook-form";

function valueKeyOf(v: unknown): string {
  if (v === undefined || v === null || v === "") return "";
  return String(v);
}

function optionMatchesField(optionValue: string, fieldValue: unknown): boolean {
  if (fieldValue === undefined || fieldValue === null) return false;
  return String(optionValue) === String(fieldValue);
}

type ComboboxFieldProps = {
  field: ControllerRenderProps<FieldValues, string>;
  name: string;
  label?: string;
  isRequired?: boolean;
  disabled?: boolean;
  options: { label: string; value: string }[];
  /** When true, options list is being fetched (e.g. React Query `isFetching`). Do not infer from empty `options`. */
  isOptionsLoading?: boolean;
  onValueChange?: (value: string) => void;
};

/**
 * Keeps a local value→label map so the trigger still shows text when `options` is briefly empty
 * or repopulates later (e.g. cascading lists). Syncs from `options` + `field.value` and from picks.
 */
function ComboboxFieldBody({
  field,
  name,
  label,
  isRequired,
  disabled,
  options,
  isOptionsLoading = false,
  onValueChange
}: ComboboxFieldProps) {
  const { setValue } = useFormContext();
  const [open, setOpen] = useState(false);
  /** Last known label per form value; keyed by String(field.value). No parent prop required. */
  const [labelByValue, setLabelByValue] = useState<Record<string, string>>({});

  const key = valueKeyOf(field.value);

  useEffect(() => {
    if (!key) return;
    const match = options.find((o) => optionMatchesField(o.value, field.value));
    if (!match) return;
    setLabelByValue((prev) => (prev[key] === match.label ? prev : { ...prev, [key]: match.label }));
  }, [key, field.value, options]);

  const fromOptions = key
    ? options.find((o) => optionMatchesField(o.value, field.value))?.label
    : undefined;
  /** Mirrors “default display”: last label remembered for this `field.value` (synced from options / picks). */
  const cachedLabelForValue = key ? labelByValue[key] : undefined;
  const buttonLabel = key ? (fromOptions ?? cachedLabelForValue ?? "") : "";

  return (
    <FormItem className="flex w-full min-w-0 flex-col">
      {label && (
        <FormLabel>
          {label} {isRequired && <span className="text-red-500">*</span>}
        </FormLabel>
      )}
      <div className="w-full min-w-0 max-w-full">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <FormControl className="w-full min-w-0 max-w-full">
            <Button
              variant="outline"
              role="combobox"
              className={cn(
                "h-9 w-full max-w-full min-w-0 gap-2 overflow-hidden px-3 font-normal whitespace-nowrap",
                !field.value && "text-muted-foreground",
                disabled && "border-[#dddddd] bg-[#dddddd]"
              )}
              disabled={disabled}
              title={buttonLabel || undefined}>
              <span className="block min-w-0 flex-1 overflow-hidden text-left text-ellipsis whitespace-nowrap">
                {buttonLabel}
              </span>
              <ChevronsUpDown className="size-4 shrink-0 opacity-50" />
            </Button>
          </FormControl>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-[var(--radix-popover-trigger-width)] max-w-[var(--radix-popover-trigger-width)] p-0">
          <Command className="max-w-full">
            <CommandInput placeholder="Search..." className="h-9" />
            <CommandList>
              <CommandEmpty>
                {isOptionsLoading ? (
                  <div className="text-muted-foreground flex flex-col items-center gap-2 py-6 text-sm">
                    <InlineLoadingSpinner className="h-8 w-8" />
                    <span>Loading options…</span>
                  </div>
                ) : options.length === 0 ? (
                  <span className="text-muted-foreground py-6 text-center text-sm">
                    No options available.
                  </span>
                ) : (
                  "No item found."
                )}
              </CommandEmpty>
              <CommandGroup>
                {options.map((option) => (
                  <CommandItem
                    value={option.label}
                    key={option.value}
                    onSelect={() => {
                      const k = valueKeyOf(option.value);
                      if (k) {
                        setLabelByValue((prev) => ({ ...prev, [k]: option.label }));
                      }
                      setValue(name, option.value);
                      onValueChange?.(option.value);
                      setOpen(false);
                    }}
                    className="group relative items-start whitespace-normal">
                    <span className="min-w-0 flex-1 break-words pr-6 leading-snug">{option.label}</span>
                    <div className="absolute top-2 right-2 flex shrink-0 items-center gap-1">
                      <Check
                        className={cn(
                          optionMatchesField(option.value, field.value)
                            ? "opacity-100"
                            : "opacity-0"
                        )}
                      />
                    </div>
                    {optionMatchesField(option.value, field.value) &&
                      field.value !== ID_DEFAULT && (
                        <button
                          className="absolute top-2 right-7 flex h-4 w-4 cursor-pointer items-center justify-center rounded-sm bg-white opacity-0 transition-opacity group-hover:opacity-100"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setValue(name, ID_DEFAULT);
                            onValueChange?.(ID_DEFAULT);
                          }}>
                          <X className="h-3 w-3" />
                        </button>
                      )}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      </div>
    </FormItem>
  );
}

export function ComboboxForm({
  label,
  options,
  name,
  isRequired,
  disabled,
  isOptionsLoading = false,
  onValueChange
}: {
  label?: string;
  options: { label: string; value: string }[];
  name: string;
  isRequired?: boolean;
  disabled?: boolean;
  isOptionsLoading?: boolean;
  onValueChange?: (value: string) => void;
}) {
  const { control } = useFormContext();

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <div className="min-w-0 max-w-full">
          <ComboboxFieldBody
          field={field}
          name={name}
          label={label}
          isRequired={isRequired}
          disabled={disabled}
          options={options}
          isOptionsLoading={isOptionsLoading}
          onValueChange={onValueChange}
        />
        </div>
      )}
    />
  );
}
