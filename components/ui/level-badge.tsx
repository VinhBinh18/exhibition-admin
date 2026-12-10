import React from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface LevelBadgeProps {
  name: string;
  level?: string | number;
  variant?: "default" | "secondary" | "destructive" | "outline";
  className?: string;
  onClick?: () => void;
  children?: React.ReactNode;
}

export function LevelBadge({
  name,
  level,
  variant = "secondary",
  className,
  onClick,
  children,
  ...props
}: LevelBadgeProps) {
  return (
    <Badge
      variant={variant}
      className={cn(
        "bg-orange-100 text-orange-800 border-orange-200 text-xs px-2 py-1 transition-colors",
        onClick && "cursor-pointer hover:bg-orange-200",
        className
      )}
      onClick={onClick}
      {...props}
    >
      {children || name}
      {level && (
        <sup className="ml-1 text-xs text-[#08356c]">{level}</sup>
      )}
    </Badge>
  );
}
