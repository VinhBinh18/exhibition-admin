"use client"

import { useState } from "react";
import dayjs from "dayjs";
import { useFormContext } from "react-hook-form";
import { formateDate } from "@/app/lib/util";
import { ConfirmModal } from "@/components/ui/custom/confirm-modal";
import { ArrowUpToLine  } from "lucide-react";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { cn } from "@/lib/utils";

interface DatePickerTodayFormProps {
  name: string;
  label?: string;
  isRequired?: boolean;
  disabled?: boolean;
  rawMaterialETA?: Date | string | null;
  onConfirmOutside?: (date: Date | string | null) => void; // Optional synchronized date for delay checking
}

export function DatePickerTodayForm({ 
  name, 
  label, 
  isRequired, 
  disabled,
  rawMaterialETA,
  onConfirmOutside
}: DatePickerTodayFormProps) {
  const { control, watch } = useFormContext();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  
  const rawMaterialETAValue = rawMaterialETA || watch('rawMaterialETA');
  const todayDate = formateDate(dayjs(new Date()).format('YYYY-MM-DD'));

  // Get column name from label or name
  const getColumnName = () => {
    return label || name.charAt(0).toUpperCase() + name.slice(1);
  };

  return (
    <>
      <FormField
        control={control}
        name={name}
        render={({ field }) => {
          const dateValue = field.value;
          
          // Check if date is later than Raw Material ETA (synchronized date)
          const isDelayed = () => {
            if (!dateValue || !rawMaterialETAValue) return false;
            const dateValueStr = dayjs(dateValue instanceof Date ? dateValue : new Date(dateValue)).format('YYYY-MM-DD');
            const rawMaterialETAStr = dayjs(rawMaterialETAValue instanceof Date ? rawMaterialETAValue : new Date(rawMaterialETAValue)).format('YYYY-MM-DD');
            return dayjs(dateValueStr).isAfter(dayjs(rawMaterialETAStr));
          };

          const shouldShowRed = isDelayed();
          const isFieldDisabled = disabled;

          const handleDateClick = () => {
            if (isFieldDisabled) return;
            setShowConfirmModal(true);
          };

          const handleConfirm = async () => {
            setIsUpdating(true);

            try {
              const today = new Date();
              field.onChange(today);
              setShowConfirmModal(false);
              onConfirmOutside?.(today);
            } catch (error) {
              console.error('Error updating date:', error);
            } finally {
              setIsUpdating(false);
            }
          };

          const handleCancel = () => {
            setShowConfirmModal(false);
          };

          const formattedDate = dateValue 
            ? formateDate(dayjs(dateValue instanceof Date ? dateValue : new Date(dateValue)).format('YYYY-MM-DD')) 
            : '';

          return (
            <>
              <FormItem className="flex flex-col">
                {label && <FormLabel>{label} {isRequired && <span className="text-red-500">*</span>}</FormLabel>}
                <FormControl>
                  <div 
                    className={cn(
                      "px-3 py-2 rounded-md text-sm font-normal text-left w-full min-h-[40px] flex items-center justify-between",
                      isFieldDisabled 
                        ? 'bg-[#dddddd] border-[#dddddd] opacity-50 pointer-events-none cursor-not-allowed' 
                        : shouldShowRed 
                          ? 'bg-red-50 text-red-600 border border-red-200 cursor-pointer hover:bg-red-100' 
                          : 'text-gray-700 border border-gray-200 cursor-pointer hover:bg-gray-50',
                      "transition-colors shadow-sm"
                    )}
                  >
                    <span 
                      // onClick={handleDateClick}
                      className="flex-1"
                    >
                      {formattedDate === '01 Jan 1900' ? '' : formattedDate || 'Click to set today'}
                    </span>
                    <ArrowUpToLine 
                      onClick={handleDateClick}
                      className={cn(
                        "h-4 w-4 ml-2 flex-shrink-0",
                        isFieldDisabled 
                          ? 'opacity-50 pointer-events-none cursor-not-allowed' 
                          : shouldShowRed 
                            ? 'text-red-600 cursor-pointer' 
                            : 'text-gray-500 cursor-pointer hover:text-gray-700'
                      )}
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>

              <ConfirmModal
                open={showConfirmModal}
                onOpenChange={setShowConfirmModal}
                title={`Task Completion Confirmation (${getColumnName()})`}
                description={
                  <span>
                    Do you really want to confirm this was completed by{' '}
                    <span className="font-bold inline-block">
                      {todayDate}
                    </span>
                    ?
                  </span>
                }
                onConfirm={handleConfirm}
                onCancel={handleCancel}
                confirmText={isUpdating ? "Updating..." : "Yes"}
              />
            </>
          );
        }}
      />
    </>
  );
}

