"use client";

import { useCallback, useState } from "react";
import { useFormContext, type ControllerRenderProps, type FieldValues } from "react-hook-form";

import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export type NumberDisplayFormat = "decimal" | "integer";

/**
 * en-US: comma thousands; tối đa 4 chữ số thập phân (làm tròn).
 * Số nguyên: không hiển thị dấu . và phần thập phân.
 */
function formatDecimalDisplay(value: unknown): string {
  if (value === "" || value == null) return "";
  const n =
    typeof value === "number"
      ? value
      : Number(String(value).replace(/,/g, "").replace(/\s/g, ""));
  if (!Number.isFinite(n)) return "";
  const rounded = Number.parseFloat(n.toFixed(4));
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 4
  }).format(rounded);
}

function formatIntegerDisplay(value: unknown): string {
  if (value === "" || value == null) return "";
  const n =
    typeof value === "number"
      ? value
      : Number(String(value).replace(/,/g, "").replace(/\s/g, ""));
  if (!Number.isFinite(n)) return "";
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Math.trunc(n));
}

function parseDecimalInput(raw: string): number | undefined {
  const cleaned = raw.replace(/,/g, "").replace(/\s/g, "").trim();
  if (cleaned === "" || cleaned === "-" || cleaned === "." || cleaned === "-.") return undefined;
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : undefined;
}

function parseIntegerInput(raw: string): number | undefined {
  const digits = raw.replace(/\D/g, "");
  if (digits === "") return undefined;
  const n = parseInt(digits, 10);
  return Number.isFinite(n) ? n : undefined;
}

function FormattedNumberInput({
  field,
  disabled,
  format,
  placeholder,
  onKeyDown,
  inputAlign
}: {
  field: ControllerRenderProps<FieldValues, string>;
  disabled?: boolean;
  format: NumberDisplayFormat;
  placeholder?: string;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  inputAlign?: 'left' | 'right' | 'center';
}) {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState("");

  const formatDisplay = format === "decimal" ? formatDecimalDisplay : formatIntegerDisplay;

  const commitValue = useCallback(
    (raw: string) => {
      const parsed = format === "decimal" ? parseDecimalInput(raw) : parseIntegerInput(raw);
      field.onChange(parsed !== undefined ? parsed : 0);
    },
    [field, format]
  );

  const handleFocus = () => {
    if (disabled) return;
    setFocused(true);
    const v = field.value;
    if (v === "" || v == null || v === undefined) setDraft("");
    else if (typeof v === "number" && Number.isFinite(v)) setDraft(String(v));
    else setDraft(String(v).replace(/,/g, ""));
  };

  const handleBlur = () => {
    if (disabled) return;
    setFocused(false);
    commitValue(draft);
    setDraft("");
    field.onBlur();
  };

  const displayValue = focused ? draft : formatDisplay(field.value);

  return (
    <Input
      name={field.name}
      ref={field.ref}
      type="text"
      inputMode={format === "decimal" ? "decimal" : "numeric"}
      disabled={disabled}
      placeholder={placeholder}
      onKeyDown={onKeyDown}
      className={`${inputAlign === 'left' ? 'text-left' : inputAlign === 'center' ? 'text-center' : 'text-right'} tabular-nums`}
      value={displayValue}
      onFocus={handleFocus}
      onChange={(e) => {
        if (disabled) return;
        const next = e.target.value;
        setDraft(next);
        commitValue(next);
      }}
      onBlur={handleBlur}
    />
  );
}

export function InputForm({
  name,
  label,
  isRequired,
  disabled,
  inputType = "text",
  numericOnly = false,
  maxLength,
  displayValueFormatter,
  pattern,
  placeholder,
  onKeyDown,
  forceUppercase,
  numberDisplayFormat,
  inputAlign,
  showErrorMessage = true
}: {
  name: string;
  label?: string;
  isRequired?: boolean;
  disabled?: boolean;
  inputType?: string;
  numericOnly?: boolean;
  maxLength?: number;
  displayValueFormatter?: (value: unknown) => string;
  pattern?: string;
  placeholder?: string;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  forceUppercase?: boolean;
  numberDisplayFormat?: NumberDisplayFormat;
  inputAlign?: 'left' | 'right' | 'center';
  showErrorMessage?: boolean;
}) {
  const { control } = useFormContext();
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          {label && (
            <FormLabel>
              {label} {isRequired && <span className="text-red-500">*</span>}
            </FormLabel>
          )}
          <FormControl>
            {numberDisplayFormat ? (
              <FormattedNumberInput
                field={field}
                disabled={disabled}
                format={numberDisplayFormat}
                placeholder={placeholder}
                onKeyDown={onKeyDown}
                inputAlign={inputAlign}
              />
            ) : inputType === "textarea" ? (
              <Textarea
                name={field.name}
                ref={field.ref}
                onBlur={field.onBlur}
                disabled={disabled}
                placeholder={placeholder}
                className={cn(
                  "min-h-22 whitespace-pre-line rounded-lg border-slate-200 bg-slate-50/70 px-4 py-3 text-sm leading-7 tracking-[0.01em] text-slate-700 shadow-inner",
                  "disabled:cursor-default disabled:opacity-100 disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-700",
                  forceUppercase && "uppercase"
                )}
                value={field.value ?? ""}
                onChange={(e) => {
                  const next = forceUppercase ? e.target.value.toUpperCase() : e.target.value;
                  field.onChange(next);
                }}
              />
            ) : (
              <Input
                name={field.name}
                ref={field.ref}
                onBlur={field.onBlur}
                disabled={disabled}
                type={inputType}
                inputMode={numericOnly ? "decimal" : undefined}
                pattern={pattern}
                placeholder={placeholder}
                onKeyDown={onKeyDown}
                className={cn(forceUppercase && "uppercase")}
                value={displayValueFormatter
                  ? displayValueFormatter(field.value)
                  : field.value ?? ""}
                onChange={(e) => {
                  const raw = e.target.value;
                  if (maxLength != null && raw.length > maxLength) {
                    toast.warning(`${label || name} can contain up to ${maxLength} characters.`);
                    return;
                  }
                  const numericValue = raw
                    .replace(/[^\d.-]/g, "")
                    .replace(/(?!^)-/g, "")
                    .replace(/\.(?=.*\.)/g, "");
                  const next = numericOnly
                    ? numericValue
                    : forceUppercase ? raw.toUpperCase() : raw;
                  field.onChange(next);
                }}
              />
            )}
          </FormControl>
          {showErrorMessage ? <FormMessage /> : null}
        </FormItem>
      )}
    />
  );
}
