"use client";

import React, { useState, useEffect } from 'react';
import { InputForm } from "../input-form";
import { DatePickerForm } from "../date-picker-form";
import { MultipleSelect } from "../muilple-select";
import { ComboboxForm } from "../form-combobox";
import { CheckboxForm as CheckboxFormComponent } from "../form-checkbox";
import { Button } from "@/components/ui/button";
import { ColorPickerForm } from "../color-picker-form";
import { MultipleComboboxForm } from "../combobox-multi";
import { Checkbox } from "@/components/ui/checkbox";
import { ReactNode } from "react";
import { useFormContext } from "react-hook-form";

export interface CheckboxFormItem {
  type: 'input' | 'datepicker' | 'mutiselect' | 'combobox' | 'checkbox' | 'button' | 'colorpicker' | 'multiple-combobox';
  name: string;
  label?: string;
  options?: { value: string; label: string }[];
  description?: string;
  isRequired?: boolean;
  disabled?: boolean;
  inputType?: string;
  width?: string;
  pattern?: string;
  onClick?: () => void;
  variant?: 'outline' | 'default' | 'destructive' | 'secondary' | 'ghost' | 'link';
  icon?: ReactNode;
  size?: 'default' | 'sm' | 'lg' | 'icon';
  placeholder?: string;
  // New properties for checkbox control
  enableCheckbox?: boolean;
  checkboxLabel?: string;
  groupWith?: string; // For grouping related fields (e.g., date ranges)
}

interface CheckboxFormProps {
  items: CheckboxFormItem[];
  flexDirection?: 'row' | 'column';
  onSubmit?: (data: any) => void;
  onReset?: () => void;
  submitButtonText?: string;
  resetButtonText?: string;
  showActionButtons?: boolean;
  onCheckboxStatesChange?: (checkboxStates: Record<string, boolean>) => void;
}

export function CheckboxForm({ 
  items, 
  flexDirection = 'column',
  onSubmit,
  onReset,
  submitButtonText = 'Submit',
  resetButtonText = 'Reset',
  showActionButtons = true,
  onCheckboxStatesChange
}: CheckboxFormProps) {
  const [checkboxStates, setCheckboxStates] = useState<Record<string, boolean>>({});
  const { watch, setValue } = useFormContext();

  // Monitor form values and auto-tick checkboxes when controls have values
  useEffect(() => {
    const subscription = watch((formValues) => {
      const newCheckboxStates: Record<string, boolean> = {};
      
      items.forEach(item => {
        if (item.enableCheckbox) {
          const value = formValues[item.name];
          let hasValue = false;
          
          // Check if the control has a value based on its type
          switch (item.type) {
            case 'input':
            case 'datepicker':
            case 'combobox':
            case 'colorpicker':
              hasValue = value !== undefined && value !== null && value !== '';
              break;
            case 'mutiselect':
            case 'multiple-combobox':
              hasValue = Array.isArray(value) && value.length > 0;
              break;
            case 'checkbox':
              hasValue = value === true;
              break;
            default:
              hasValue = false;
          }
          
          newCheckboxStates[item.name] = hasValue;
        }
      });
      
      setCheckboxStates(prev => ({ ...prev, ...newCheckboxStates }));
    });
    
    return () => subscription.unsubscribe();
  }, [watch, items]);

  // Notify parent component when checkbox states change
  useEffect(() => {
    onCheckboxStatesChange?.(checkboxStates);
  }, [checkboxStates, onCheckboxStatesChange]);

  const handleCheckboxChange = (name: string) => {
    const currentState = checkboxStates[name] || false;
    const newState = !currentState;
    
    setCheckboxStates(prev => ({
      ...prev,
      [name]: newState
    }));
    
    // If unchecking, clear the control value
    if (!newState) {
      const item = items.find(item => item.name === name);
      if (item) {
        // Clear value based on control type
        switch (item.type) {
          case 'input':
          case 'datepicker':
          case 'combobox':
          case 'colorpicker':
            setValue(name, '');
            break;
          case 'mutiselect':
          case 'multiple-combobox':
            setValue(name, []);
            break;
          case 'checkbox':
            setValue(name, false);
            break;
          default:
            setValue(name, '');
        }
      }
    }
  };

  const handleReset = () => {
    setCheckboxStates({});
    onReset?.();
  };

  const renderFormItem = (item: CheckboxFormItem) => {
    const disabled = item.disabled; // Only use the item's disabled property, not checkbox state

    const formComponent = (() => {
      switch (item.type) {
        case 'input':
          return <InputForm 
            placeholder={item.placeholder} 
            name={item.name} 
            label={item.label} 
            isRequired={item.isRequired} 
            disabled={disabled} 
            inputType={item.inputType} 
            pattern={item.pattern} 
          />;
        case 'datepicker':
          return <DatePickerForm 
            name={item.name} 
            label={item.label} 
            isRequired={item.isRequired} 
            disabled={disabled} 
          />;
        case 'mutiselect':
          return <MultipleSelect 
            name={item.name} 
            label={item.label} 
            options={item.options || []} 
            disabled={disabled} 
          />;
        case 'combobox':
          return <ComboboxForm 
            name={item.name} 
            label={item.label} 
            options={item.options || []} 
            isRequired={item.isRequired} 
            disabled={disabled} 
          />;
        case 'checkbox':
          return <CheckboxFormComponent 
            name={item.name} 
            label={item.label} 
            description={item.description} 
            isRequired={item.isRequired} 
            disabled={disabled} 
          />;
        case 'button':
          return <div className="h-full">
            <Button onClick={item.onClick} variant={item.variant} size={item.size}>
              {item.icon}{item.label}
            </Button>
          </div>;
        case 'colorpicker':
          return <ColorPickerForm 
            name={item.name} 
            label={item.label} 
            isRequired={item.isRequired} 
            disabled={disabled} 
          />;
        case 'multiple-combobox':
          return <MultipleComboboxForm 
            name={item.name} 
            label={item.label} 
            options={item.options || []} 
            isRequired={item.isRequired} 
            disabled={disabled} 
          />;
        default:
          return null;
      }
    })();

    if (item.enableCheckbox) {
      return (
        <div key={item.name} className="flex items-start gap-2" style={item.width ? { width: item.width } : undefined}>
          <Checkbox
            checked={checkboxStates[item.name] || false}
            onCheckedChange={() => handleCheckboxChange(item.name)}
          />
          <div className="flex-1">
            {formComponent}
          </div>
        </div>
      );
    }

    return (
      <div key={item.name} style={item.width ? { width: item.width } : undefined}>
        {formComponent}
      </div>
    );
  };

  // Group items by their groupWith property
  const groupedItems = items.reduce((acc, item) => {
    const groupKey = item.groupWith || item.name;
    if (!acc[groupKey]) {
      acc[groupKey] = [];
    }
    acc[groupKey].push(item);
    return acc;
  }, {} as Record<string, CheckboxFormItem[]>);

  return (
    <div className="space-y-4">
      <div className={`flex ${flexDirection === 'row' ? 'flex-row items-end' : 'flex-col'} gap-2 mb-2`}>
        {Object.entries(groupedItems).map(([groupKey, groupItems]) => (
          <div key={groupKey} className="space-y-2">
            {groupItems.map((item) => renderFormItem(item))}
          </div>
        ))}
      </div>

      {showActionButtons && (
        <div className="flex justify-end gap-2 pt-4">
          <Button type="button" variant="outline" onClick={handleReset}>
            {resetButtonText}
          </Button>
          <Button type="submit" onClick={onSubmit}>
            {submitButtonText}
          </Button>
        </div>
      )}
    </div>
  );
}
