"use client";
import * as React from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";

interface TriggerModalProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
  handleConfirm: () => void;
  isDisabled: boolean;
  title: string;
  triggetpart?: React.ReactNode;
  confirmText?: string;
  handleCancel?: () => void;
  disableTrigger?: boolean;
  contentWidth?: string;
  contentHeight?: string;
  /** Tailwind/classes for the scrollable body wrapper (default max-h-[500px]). */
  /** Extra buttons rendered in the footer before Confirm. */
  footerActions?: React.ReactNode;
  hideClose?: boolean;
  bodyScrollClassName?: string;
  /** Keep the dialog open when the user clicks outside it. */
  preventOutsideClose?: boolean;
}

export default function TriggerModal({ 
  open: controlledOpen, 
  onOpenChange, 
  children, 
  handleConfirm, 
  isDisabled, 
  title, 
  triggetpart, 
  confirmText, 
  handleCancel: handleCancelProp,
  disableTrigger,
  contentWidth = 'max-w-full',
  contentHeight = 'max-h-full',
  footerActions,
  hideClose = false,
  bodyScrollClassName = 'max-h-[500px] overflow-y-auto px-2 max-w-full',
  preventOutsideClose = false,
}: TriggerModalProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;
  
  const handleOpenChange = (open: boolean) => {
    if (controlledOpen === undefined) {
      setInternalOpen(open);
    }
    onOpenChange?.(open);
  };

  const handleCancel = () => {
    if(handleCancelProp) {
      handleCancelProp();
    }
    setInternalOpen(false);
    onOpenChange?.(false);
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      {triggetpart && (
        <DialogTrigger asChild>
          {triggetpart}
        </DialogTrigger>
      )}
      {!disableTrigger && <DialogContent style={{
          width: contentWidth,
          maxWidth: contentWidth,
          maxHeight: contentHeight,
          height: contentHeight,
        }} onInteractOutside={preventOutsideClose ? (event) => event.preventDefault() : undefined}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className={bodyScrollClassName}>
          {children}
        </div>
        <DialogFooter>
          {footerActions}
          {confirmText && <Button className="bg-[#08356c] text-white hover:bg-[#07233b]" onClick={handleConfirm} disabled={isDisabled}>{confirmText}</Button>}
          {!hideClose && <Button className="h-9 cursor-pointer bg-red-500 px-5 text-white hover:bg-red-600" onClick={handleCancel} variant="outline">Close</Button>}
        </DialogFooter> 
      </DialogContent>}
    </Dialog>
  );
}
