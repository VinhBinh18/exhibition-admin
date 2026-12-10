import React from "react";

interface BorderedValueBoxProps {
  value?: string;
  colorHex?: string; // e.g. "#FF0000"
  minWidth?: number | string;
  minHeight?: number | string;
  className?: string;
}

export const BorderedValueBox: React.FC<BorderedValueBoxProps> = ({
  value,
  colorHex = "#e53e3e", // fallback color
  minWidth = 60,
  minHeight = 22,
  className = "",
}) => (
  <span
    className={`inline-flex items-center justify-center px-1 py-0.5 rounded border text-[11px] font-medium bg-white ${className}`}
    style={{
      borderColor: colorHex,
      color: "#222",
      minWidth,
      minHeight,
      borderWidth: 1,
      borderStyle: "solid",
      background: "#fff",
      boxSizing: "border-box",
      transition: "border-color 0.2s",
      lineHeight: 1.1,
    }}
  >
    {value || <span style={{ opacity: 0 }}>-</span>}
  </span>
); 