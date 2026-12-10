"use client"

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ChevronDown } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useFormContext, useFormState } from "react-hook-form";

interface MultipleComboboxFormProps {
  label?: string;
  options: { value: string; label: string }[];
  name: string;
  disabled?: boolean;
  isRequired?: boolean;
  onClick?: () => void;
  placeholder?: string;
  showErrorMessage?: boolean;
  showSelectAll?: boolean;
}

export function MultipleComboboxForm({ 
  label, 
  options, 
  name, 
  disabled, 
  isRequired,
  onClick,
  placeholder = "",
  showErrorMessage = true,
  showSelectAll = false
}: MultipleComboboxFormProps) {
  const { control, setValue, watch, getFieldState } = useFormContext();
  const formState = useFormState({ name });
  const fieldError = getFieldState(name, formState).error;
  const [displayText, setDisplayText] = useState<string>("");
  const buttonRef = useRef<HTMLButtonElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  // Watch the current value from the form
  const currentValues = watch(name) || [];

  const handleSelect = (value: string) => {
    let updatedValues: string[];

    if (currentValues.includes(value)) {
      updatedValues = currentValues.filter((v: string) => v !== value);
    } else {
      updatedValues = [...currentValues, value];
    }

    setValue(name, updatedValues, {
      shouldDirty: true,
      shouldValidate: formState.isSubmitted
    });
  };

  const optionValues = options.map((option) => option.value);
  const selectedOptionCount = optionValues.filter((value) =>
    currentValues.includes(value)
  ).length;
  const areAllOptionsSelected =
    optionValues.length > 0 && selectedOptionCount === optionValues.length;
  const selectAllState =
    selectedOptionCount > 0 && !areAllOptionsSelected
      ? "indeterminate"
      : areAllOptionsSelected;

  const handleSelectAll = () => {
    const optionValueSet = new Set(optionValues);
    const valuesOutsideCurrentOptions = currentValues.filter(
      (value: string) => !optionValueSet.has(value)
    );
    const updatedValues = areAllOptionsSelected
      ? valuesOutsideCurrentOptions
      : [...valuesOutsideCurrentOptions, ...optionValues];

    setValue(name, updatedValues, {
      shouldDirty: true,
      shouldValidate: formState.isSubmitted
    });
  };

  const handleListWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    const list = event.currentTarget;
    if (list.scrollHeight <= list.clientHeight) return;

    event.preventDefault();
    event.stopPropagation();
    list.scrollTop += event.deltaY;
  };

  // Function to get selected option labels
  const getSelectedLabels = () => {
    return options
      .filter(option => currentValues.includes(option.value))
      .map(option => option.label);
  };

  // Function to update display text with ellipsis
  const updateDisplayText = () => {
    const selectedLabels = getSelectedLabels();
    
    if (selectedLabels.length === 0) {
      setDisplayText(placeholder);
      return;
    }

    if (selectedLabels.length === 1) {
      setDisplayText(selectedLabels[0]);
      return;
    }

    // Try to show multiple items with ellipsis
    let text = selectedLabels.join(", ");
    if (text.length > 30) { // Adjust this threshold as needed
      const firstItem = selectedLabels[0];
      const remainingCount = selectedLabels.length - 1;
      text = `${firstItem} +${remainingCount} more`;
    }

    setDisplayText(text);
  };

  // Update display text when currentValues changes
  useEffect(() => {
    updateDisplayText();
  }, [currentValues, options, placeholder]);

  return (
    <FormField
      control={control}
      name={name}
      render={() => (
        <FormItem className="flex flex-col">
          {label && (
            <FormLabel>
              {label} {isRequired && <span className="text-red-500">*</span>}
            </FormLabel>
          )}
          <Popover>
            <PopoverTrigger asChild>
              <FormControl>
                <Button
                  ref={buttonRef}
                  variant="outline"
                  className={cn(
                    "flex h-9 w-full min-w-0 items-center justify-between gap-2 overflow-hidden px-3 font-normal whitespace-nowrap",
                    disabled && "border-[#dddddd] bg-[#dddddd]",
                    !currentValues.length && "text-muted-foreground",
                    fieldError &&
                      "!border-destructive ring-destructive/20 dark:!border-destructive dark:ring-destructive/40"
                  )}
                  disabled={disabled}
                  onClick={onClick}
                >
                  <span
                    ref={textRef}
                    className="flex-1 truncate text-left"
                    title={getSelectedLabels().join(", ")}
                  >
                    {displayText}
                  </span>
                  <div className="flex items-center gap-1">
                    <ChevronDown className="h-4 w-4 opacity-50" />
                  </div>
                </Button>
              </FormControl>
            </PopoverTrigger>
            <PopoverContent className="w-52 p-0">
                <Command>
                  <CommandInput placeholder="Search..." className="h-9" />
                  <CommandList onWheel={handleListWheel}>
                    <CommandEmpty>No options found.</CommandEmpty>
                    <CommandGroup>
                      {showSelectAll && options.length > 0 ? (
                        <CommandItem
                          value="Select all"
                          onSelect={handleSelectAll}
                          className="border-b font-medium"
                        >
                          <div className="flex items-center space-x-3 py-1">
                            <Checkbox
                              checked={selectAllState}
                              className="pointer-events-none"
                            />
                            <span>Select all</span>
                          </div>
                        </CommandItem>
                      ) : null}
                      {options.map((option) => (
                        <CommandItem
                          key={option.value}
                          value={option.label}
                          onSelect={() => handleSelect(option.value)}
                        >
                          <div className="flex items-center space-x-3 py-1">
                            <Checkbox
                              id={option.value}
                              checked={currentValues.includes(option.value)}
                              onCheckedChange={() => handleSelect(option.value)}
                            />
                            <label
                              htmlFor={option.value}
                              className="leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                              {option.label}
                            </label>
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
            </PopoverContent>
          </Popover>
          {showErrorMessage ? <FormMessage /> : null}
        </FormItem>
      )}
    />
  );
}
