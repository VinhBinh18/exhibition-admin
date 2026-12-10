"use client";

import { useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

/** Same visual language as {@link SaveLoading} (spinner ring), sized for inline use (e.g. combobox). */
export function InlineLoadingSpinner({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "border-primary box-border h-5 w-5 shrink-0 animate-spin rounded-full border-b-4",
        className
      )}
      role="status"
      aria-busy="true"
      aria-label="Loading"
    />
  );
}

interface SaveButtonWithLoadingProps {
  isLoading: boolean;
  message?: string;
}

export function SaveLoading({ isLoading, message = "Processing..." }: SaveButtonWithLoadingProps) {
  const [mounted, setMounted] = useState(false);

  useLayoutEffect(() => {
    setMounted(true);
  }, []);

  if (!isLoading) {
    return null;
  }

  const loadingOverlay = (
    <div
      className="fixed inset-0 top-0 left-0 w-screen h-screen z-[100] flex items-center justify-center bg-black/50"
      role="status"
      aria-live="polite"
      aria-busy="true"
      style={{ overflow: "hidden" }}
    >
      <div className="bg-card rounded-lg p-8 shadow-lg">
        <div className="flex flex-col items-center space-y-4">
          <InlineLoadingSpinner className="h-12 w-12 border-b-4" />
          <p className="text-muted-foreground font-medium">{message}</p>
        </div>
      </div>
    </div>
  );

  // Render in-place in the initial HTML so loading is visible before hydration.
  // Once mounted, move it to body to avoid parent stacking/overflow constraints.
  return mounted ? createPortal(loadingOverlay, document.body) : loadingOverlay;
}
