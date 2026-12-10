"use client";
import * as React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface InfoRow {
  label: React.ReactNode;
  value: React.ReactNode;
  grouped?: boolean;
}

interface OrderInfoCardProps {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  rows?: InfoRow[];
  children?: React.ReactNode;
  className?: string;
}

export const OrderInfoCard: React.FC<OrderInfoCardProps> = ({
  title,
  subtitle,
  rows,
  children,
  className = "",
}) => (
  <Card className={`mb-4 ${className}`}>
    {(title || subtitle) && (
      <CardHeader className="pb-2">
        {title && <CardTitle className="text-lg">{title}</CardTitle>}
        {subtitle && <div className="text-xs text-muted-foreground">{subtitle}</div>}
      </CardHeader>
    )}
    <CardContent className="pt-2">
      {rows && (
        <div className="mb-2">
          {rows.filter(row => !row.grouped).map((row, idx) =>
            (row.value === undefined || row.value === null || row.value === "") ? (
              <div key={idx} className="text-sm mb-1 w-full font-medium text-muted-foreground">
                {row.label}
              </div>
            ) : (
              <div key={idx} className="flex text-sm mb-1">
                <div className="w-50 font-medium text-muted-foreground">{row.label}</div>
                <div className="flex-1">{row.value}</div>
              </div>
            )
          )}
          {rows.some(row => row.grouped) && (
            <div className="bg-muted px-4 py-2 rounded-md text-sm mt-2 ml-[-16px]">
              {rows.filter(row => row.grouped).map((row, idx) => (
                <div key={idx} className="flex mb-1">
                  <span className="font-medium text-muted-foreground w-50">{row.label}</span>
                  <span className="flex-1">{row.value}</span>
                </div>
              ))}
            </div>
          )}
          <Separator className="my-2" />
        </div>
      )}
      {children}
    </CardContent>
  </Card>
);