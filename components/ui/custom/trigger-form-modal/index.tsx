"use client";
import TriggerModal from "../trigger-modal";
import { CustomForm, FormItem } from "../custom-form";

interface TriggerEditModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  handleConfirm: () => void;
  isDisabled: boolean;
  title: string;
  items: FormItem[];
  confirmText?: string;
  extraComponent?: React.ReactNode;
  disableTrigger?: boolean;
  topExtraComponent?: React.ReactNode;
  triggerPart?: React.ReactNode;
  flexDirection?: 'row' | 'column';
}

export default function TriggerFormModal({ 
    open, 
    onOpenChange, 
    handleConfirm, 
    isDisabled, 
    title,
    items,
    confirmText,
    extraComponent,
    disableTrigger,
    topExtraComponent,
    triggerPart,
    flexDirection = 'column'
}: TriggerEditModalProps) {
  return (
    <TriggerModal
      open={open}
      onOpenChange={onOpenChange}
      handleConfirm={handleConfirm}
      isDisabled={isDisabled}
      title={title}
      triggetpart={triggerPart}
      confirmText={confirmText}
      disableTrigger={disableTrigger}
    >
      {topExtraComponent}
      <CustomForm items={items} flexDirection={flexDirection} />
      {extraComponent}
    </TriggerModal>
  );
}