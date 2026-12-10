"use client";

import type { ReactElement, ReactNode } from "react";

type CanProps = {
  permission?: unknown;
  categoryCode?: string;
  productGroupId?: string;
  children: ReactNode;
  fallback?: ReactNode;
};

export function Can({ children }: CanProps): ReactElement | null {
  return <>{children}</>;
}
