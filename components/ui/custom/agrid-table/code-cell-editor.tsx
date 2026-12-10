"use client";

import { useEffect, useRef, useState } from "react";
import type { CustomCellEditorProps } from "ag-grid-react";
import { useGridCellEditor } from "ag-grid-react";

/** Uppercase letters and digits only: no spaces or special characters. */
export const sanitizeCode = (value: unknown) =>
    String(value ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");

export default function CodeCellEditor({ value, onValueChange }: CustomCellEditorProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [text, setText] = useState(() => sanitizeCode(value));

    useEffect(() => {
        onValueChange(text);
    }, [text, onValueChange]);

    useGridCellEditor({
        isCancelAfterEnd: () => false,
    });

    useEffect(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
    }, []);

    return (
        <input
            ref={inputRef}
            className="ag-input-field-input ag-text-field-input h-full w-full"
            value={text}
            onChange={(event) => setText(sanitizeCode(event.target.value))}
        />
    );
}
