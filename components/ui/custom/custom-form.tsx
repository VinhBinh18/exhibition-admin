"use client";

import { InputForm, type NumberDisplayFormat } from "./input-form";
import { DatePickerForm } from "./date-picker-form";
import { DatePickerTodayForm } from "./date-picker-today-form";
import { MultipleSelect } from "./muilple-select";
import { ComboboxForm } from "./form-combobox";
import { CheckboxForm } from "./form-checkbox";
import { Button } from "@/components/ui/button";
import { ColorPickerForm } from "./color-picker-form";
import { MultipleComboboxForm } from "./combobox-multi";
import { HierarchicalChipInput } from "./hierarchical-chip-input";
import { ReactNode } from "react";

export interface BreadcrumbItem {
  id: string;
  name: string;
}

export interface FormItem {
  type: 'input' | 'datepicker' | 'mutiselect' | 'combobox' | 'checkbox' | 'button' | 'colorpicker' | 'multiple-combobox' | 'datepicker-today' | 'hierarchical-chip';
  onConfirmOutside?: (date: Date | string | null) => void;
  name: string;
  label?: string;
  options?: { value: string; label: string }[];
  description?: string;
  isRequired?: boolean;
  disabled?: boolean;
  /** Datepicker: gray out / block dates before today */
  disablePastDates?: boolean;
  inputType?: string;
  numericOnly?: boolean;
  /** Input: maximum number of characters accepted */
  maxLength?: number;
  displayValueFormatter?: (value: unknown) => string;
  width?: string;
  pattern?: string;
  onClick?: () => void;
  variant?: 'outline' | 'default' | 'destructive' | 'secondary' | 'ghost' | 'link';
  icon?: ReactNode;
  size?: 'default' | 'sm' | 'lg' | 'icon';
  placeholder?: string;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  /** Normalize input to uppercase (display + form value) */
  forceUppercase?: boolean;
  /** Combobox: true while the options query is fetching (React Query `isFetching`). */
  isOptionsLoading?: boolean;
  /** Input: thousands separator; `decimal` = up to 4 fraction digits, `integer` = whole numbers */
  numberDisplayFormat?: NumberDisplayFormat;
  /** Input alignment: left, right, center */
  inputAlign?: 'left' | 'right' | 'center';
  /** Combobox: fired when user selects or clears a value */
  onValueChange?: (value: string) => void;
  onBeforeOpen?: () => boolean;
  /** When false, validation still runs but error text under the field is hidden */
  showErrorMessage?: boolean;
  /** Multiple combobox: show an option to select or clear every current option */
  showSelectAll?: boolean;
  /** Hierarchical chip: breadcrumb trail for hierarchical selection */
  breadcrumb?: BreadcrumbItem[];
  /** Hierarchical chip: called when breadcrumb changes */
  onBreadcrumbChange?: (breadcrumb: BreadcrumbItem[]) => void;
  /** Hierarchical chip: render function for popover content */
  renderChildren?: () => React.ReactNode;
}

interface CustomFormProps {
  items: FormItem[];
  flexDirection?: 'row' | 'column';
}

export function CustomForm({ items, flexDirection = 'column' }: CustomFormProps) {
  return (
    <div className={`flex min-w-0 flex-wrap ${flexDirection === 'row' ? 'flex-row items-end' : 'flex-col'} gap-2 mb-2`}>
      {items.map((item) => (
        <div
          key={item.name}
          className={item.width === "100%" ? "min-w-0 basis-full" : "min-w-0 flex-1"}
          style={item.width && item.width !== "100%" ? { width: item.width } : undefined}
        >
          {(() => {
            switch (item.type) {
              case 'input':
                return (
                  <InputForm
                    placeholder={item.placeholder}
                    name={item.name}
                    label={item.label}
                    isRequired={item.isRequired}
                    disabled={item.disabled}
                    inputType={item.inputType}
                    numericOnly={item.numericOnly}
                    maxLength={item.maxLength}
                    displayValueFormatter={item.displayValueFormatter}
                    pattern={item.pattern}
                    onKeyDown={item.onKeyDown}
                    forceUppercase={item.forceUppercase}
                    numberDisplayFormat={item.numberDisplayFormat}
                    inputAlign={item.inputAlign}
                    showErrorMessage={item.showErrorMessage}
                  />
                );
              case 'datepicker':
                return <DatePickerForm name={item.name} label={item.label} isRequired={item.isRequired} disabled={item.disabled} disablePastDates={item.disablePastDates} />;
              case 'datepicker-today':
                return <DatePickerTodayForm name={item.name} label={item.label} isRequired={item.isRequired} disabled={item.disabled} onConfirmOutside={item.onConfirmOutside} />;
              case 'mutiselect':
                return <MultipleSelect name={item.name} label={item.label} options={item.options || []} disabled={item.disabled} />;
              case 'combobox':
                return (
                  <ComboboxForm
                    name={item.name}
                    label={item.label}
                    options={item.options || []}
                    isRequired={item.isRequired}
                    disabled={item.disabled}
                    isOptionsLoading={item.isOptionsLoading}
                    onValueChange={item.onValueChange}
                    onBeforeOpen={item.onBeforeOpen}
                    showErrorMessage={item.showErrorMessage}
                  />
                );
              case 'checkbox':
                return <CheckboxForm name={item.name} label={item.label} description={item.description} isRequired={item.isRequired} disabled={item.disabled} />;
              case 'button':
                return <div className="h-full">
                  <Button onClick={item.onClick} variant={item.variant} size={item.size}>{item.icon}{item.label}</Button>
                </div>;
              case 'colorpicker':
                return <ColorPickerForm name={item.name} label={item.label} isRequired={item.isRequired} disabled={item.disabled} />;
              case 'multiple-combobox':
                return <MultipleComboboxForm name={item.name} label={item.label} options={item.options || []} isRequired={item.isRequired} disabled={item.disabled} showErrorMessage={item.showErrorMessage} showSelectAll={item.showSelectAll} />;
              case 'hierarchical-chip':
                return (
                  <HierarchicalChipInput
                    name={item.name}
                    label={item.label}
                    isRequired={item.isRequired}
                    disabled={item.disabled}
                    breadcrumb={item.breadcrumb}
                    onBreadcrumbChange={item.onBreadcrumbChange}
                    onValueChange={item.onValueChange}
                  >
                    {item.renderChildren?.()}
                  </HierarchicalChipInput>
                );
              default:
                return null;
            }
          })()}
        </div>
      ))}
    </div>
  );
}
