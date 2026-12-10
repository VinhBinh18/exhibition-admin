'use client'
import React, { useMemo, useRef } from "react";
import { AgGridReact } from "ag-grid-react";
import {
  ModuleRegistry,
  AllCommunityModule,
  themeQuartz,
  colorSchemeDarkBlue,
  colorSchemeLightWarm,
  ColDef,
  GridApi,
  RowSelectionOptions,
} from 'ag-grid-community';

interface ExtendedColDef extends ColDef {
  preserveWidth?: boolean;
  disabled?: boolean;
}
import { useTheme } from "next-themes";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

ModuleRegistry.registerModules([AllCommunityModule]);

const themeLight = themeQuartz.withPart(colorSchemeLightWarm);
const themeDark = themeQuartz.withPart(colorSchemeDarkBlue);

/** Single stable style object — never return fresh objects from cellStyle callbacks (React #185). */
const DEFAULT_CELL_STYLE = {
  display: 'flex',
  alignItems: 'center',
  padding: '0 10px',
} as const;

function sanitizeColDef(col: ExtendedColDef): ColDef {
  const { preserveWidth: _preserveWidth, disabled: _disabled, ...rest } = col;
  return rest;
}

const defaultValueFormatter = (params: { value: unknown }) => {
  const v = params.value;
  if (v == null) return "";
  if (typeof v === "object") return "";
  return String(v);
};

const defaultColDef: ColDef = {
  sortable: false,
  resizable: true,
  headerClass: 'header-cell',
  cellStyle: DEFAULT_CELL_STYLE,
  valueFormatter: defaultValueFormatter,
};

export interface AgridTableProps {
  columnDefs: ColDef[];
  rowData: any[];
  getRowId?: (params: { data: any }) => string;
  gridOptions?: any;
  gridRef?: React.RefObject<AgGridReact<any> | null> | null;
  localeText?: any;
  isLoading?: boolean;
  tableRef?: React.RefObject<any>;
  isHideSelection?: boolean;
  isShowPagination?: boolean;
  onRowClicked?: (rowData: any) => void;
  onSelectionChanged?: (selectedRows: any[]) => void;
  selectMode?: 'multiRow' | 'singleRow';
}

const AgridTable: React.FC<AgridTableProps> = ({
  columnDefs,
  rowData,
  getRowId,
  gridOptions,
  gridRef,
  localeText,
  isLoading,
  isHideSelection = false,
  isShowPagination = true,
  onRowClicked,
  onSelectionChanged: onSelectionChangedProp,
  selectMode = 'multiRow',
}) => {
  const { resolvedTheme } = useTheme();
  const currentTheme = resolvedTheme === 'light' ? themeLight : themeDark;
  const containerRef = useRef<HTMLDivElement>(null);
  const gridApi = useRef<GridApi | null>(null);
  const [selectedCount, setSelectedCount] = React.useState(0);
  const [currentPage, setCurrentPage] = React.useState(1);
  const itemsPerPage = 20;
  const totalPages = Math.ceil(rowData.length / itemsPerPage);
  const parentOnGridReady = gridOptions?.onGridReady;
  const parentOnSelectionChanged = gridOptions?.onSelectionChanged;

  // No setState for column layout — identity churn + width adjust was a #185 source.
  const sanitizedColumnDefs = useMemo(
    () => (columnDefs as ExtendedColDef[]).map(sanitizeColDef),
    [columnDefs]
  );

  const restGridOptions = useMemo(() => {
    if (!gridOptions) return undefined;
    const {
      onGridReady: _onGridReady,
      onSelectionChanged: _onSelectionChanged,
      rowSelectable: _rowSelectable,
      onRowDragStart: _onRowDragStart,
      ...rest
    } = gridOptions;
    return rest;
  }, [gridOptions]);

  const parentGetRowClass = restGridOptions?.getRowClass;

  const mergedGridOptions = useMemo(() => {
    const {
      getRowClass: _dropGetRowClass,
      getRowStyle: _dropGetRowStyle,
      defaultColDef: parentDefaultColDef,
      ...restSafe
    } = restGridOptions ?? {};

    return {
      theme: currentTheme,
      localeText,
      defaultColDef: {
        ...defaultColDef,
        ...parentDefaultColDef,
        cellStyle:
          typeof parentDefaultColDef?.cellStyle === 'function'
            ? DEFAULT_CELL_STYLE
            : (parentDefaultColDef?.cellStyle ?? DEFAULT_CELL_STYLE),
      },
      onRowClicked: (params: { data?: unknown }) => {
        if (onRowClicked && params.data) {
          onRowClicked(params.data);
        }
      },
      ...restSafe,
      getRowClass: (params: { node?: { rowPinned?: string }; data?: unknown }) => {
        const classes: string[] = [];
        if (params.node?.rowPinned === 'bottom') {
          classes.push('ag-agrid-table-pinned-bottom');
        }
        const fromParent = parentGetRowClass?.(params);
        if (typeof fromParent === 'string' && fromParent) classes.push(fromParent);
        else if (Array.isArray(fromParent)) classes.push(...fromParent.filter(Boolean));
        return classes.length > 0 ? classes.join(' ') : undefined;
      },
    };
  }, [restGridOptions, currentTheme, localeText, onRowClicked, parentGetRowClass]);

  const onGridReady = (params: { api: GridApi }) => {
    gridApi.current = params.api;
    parentOnGridReady?.(params);
  };

  const onSelectionChanged = () => {
    if (gridApi.current) {
      const rows = gridApi.current.getSelectedRows().filter((row: any) => !row.isGroupRow);
      setSelectedCount(rows.length);
      onSelectionChangedProp?.(rows);
    }
    parentOnSelectionChanged?.();
  };

  const rowSelection = useMemo<
    RowSelectionOptions | "single" | "multiple" | undefined
  >(() => {
    if (isHideSelection) return undefined;
    return {
      mode: selectMode,
      enableClickSelection: false,
      isRowSelectable: (node: { data?: { isGroupRow?: boolean }; rowPinned?: string | null }) =>
        !node.data?.isGroupRow && node.rowPinned !== 'bottom',
    };
  }, [selectMode, isHideSelection]);

  return (
    <div ref={containerRef} style={{ width: "100%", height: '100%', position: 'relative', display: 'flex', flexDirection: 'column' }}>
      <style>
        {`
          .ag-header-cell-text {
            white-space: normal !important;
            word-wrap: break-word !important;
            line-height: 1.2 !important;
          }
          .ag-header-cell {
            height: auto !important;
            min-height: 33px !important;
            height: 100% !important;
          }
          .ag-cell {
            user-select: text !important;
            -webkit-user-select: text !important;
            -moz-user-select: text !important;
            -ms-user-select: text !important;
          }
          .ag-cell-value {
            user-select: text !important;
            -webkit-user-select: text !important;
            -moz-user-select: text !important;
            -ms-user-select: text !important;
          }
          .ag-row.ag-agrid-table-pinned-bottom {
            background-color: #b1d6e5;
            font-weight: bold;
            border-top: 2px solid #dde2eb;
          }
        `}
      </style>
      {isLoading && (
          <div className="absolute inset-0 bg-background/50 flex items-center justify-center z-50">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}
      <div className="flex-1">
          <AgGridReact
            ref={gridRef}
            columnDefs={sanitizedColumnDefs}
            rowData={rowData}
            getRowId={getRowId}
            onGridReady={onGridReady}
            onSelectionChanged={onSelectionChanged}
            rowHeight={33}
            headerHeight={33}
            rowSelection={rowSelection}
            suppressColumnVirtualisation={true}
            {...mergedGridOptions}
          />
      </div>
      {isShowPagination && (
        <div className="flex flex-row justify-between">
        <div className="flex items-center mb-2 bottom-0 left-2">
          <span className="text-xs text-muted-foreground">
            {selectedCount} of {rowData.filter((row: any) => !row.isGroupRow).length} row(s) selected.
          </span>
        </div>
        <div className="flex items-center justify-end gap-4 px-4 py-2 border-t text-xs text-muted-foreground z-10">
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            &#60;
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
          >
            &#62;
          </Button>
        </div>
      </div>
      )}
    </div>
  );
};

export default AgridTable;
