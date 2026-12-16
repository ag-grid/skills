import { useCallback, useMemo, useState } from "react";
import { AgGridReact } from "ag-grid-react";
import "ag-grid-enterprise";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import "./acme-grid-theme.css";
import type { ColDef, GridReadyEvent, ValueFormatterParams } from "ag-grid-community";
import { orders, type Order } from "./orders";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const formatCurrency = (p: ValueFormatterParams<Order, number>) =>
  p.value == null ? "" : currency.format(p.value);

export function OrdersGrid() {
  const [rowData] = useState<Order[]>(orders);

  const columnDefs = useMemo<ColDef<Order>[]>(
    () => [
      {
        field: "id",
        headerName: "Order",
        pinned: "left",
        width: 150,
        checkboxSelection: true,
        headerCheckboxSelection: true,
      },
      { field: "region", rowGroup: true, hide: true, enableRowGroup: true },
      { field: "customer", rowGroup: true, hide: true, enableRowGroup: true, filter: "agTextColumnFilter" },
      {
        field: "status",
        editable: true,
        enableRowGroup: true,
        filter: "agSetColumnFilter",
        cellEditor: "agSelectCellEditor",
        cellEditorParams: { values: ["Pending", "Picking", "Shipped", "Delivered", "Cancelled"] },
        cellClass: (p) => (p.value ? `order-status order-status--${String(p.value).toLowerCase()}` : ""),
      },
      { field: "orderDate", headerName: "Ordered", filter: "agDateColumnFilter", width: 130 },
      {
        field: "quantity",
        headerName: "Qty",
        editable: true,
        cellEditor: "agNumberCellEditor",
        filter: "agNumberColumnFilter",
        aggFunc: "sum",
        width: 110,
        type: "rightAligned",
      },
      {
        field: "unitPrice",
        headerName: "Unit price",
        valueFormatter: formatCurrency,
        filter: "agNumberColumnFilter",
        width: 130,
        type: "rightAligned",
      },
      {
        colId: "total",
        headerName: "Total",
        valueGetter: (p) => (p.data ? p.data.quantity * p.data.unitPrice : undefined),
        valueFormatter: formatCurrency,
        aggFunc: "sum",
        enableCellChangeFlash: true,
        width: 140,
        type: "rightAligned",
      },
      { field: "notes", editable: true, tooltipField: "notes", flex: 1, minWidth: 200 },
    ],
    [],
  );

  const defaultColDef = useMemo<ColDef>(
    () => ({ floatingFilter: true, resizable: true, sortable: true }),
    [],
  );

  const autoGroupColumnDef = useMemo<ColDef>(() => ({ headerName: "Region / Customer", minWidth: 260 }), []);

  const onGridReady = useCallback((e: GridReadyEvent) => {
    // Expose the API for debugging in the browser console.
    (window as unknown as { ordersGridApi: unknown }).ordersGridApi = e.api;
  }, []);

  return (
    <div className="ag-theme-alpine orders-grid">
      <AgGridReact<Order>
        rowData={rowData}
        columnDefs={columnDefs}
        defaultColDef={defaultColDef}
        autoGroupColumnDef={autoGroupColumnDef}
        groupDefaultExpanded={-1}
        rowGroupPanelShow="always"
        rowSelection="multiple"
        suppressRowClickSelection
        enableRangeSelection
        columnHoverHighlight
        tooltipShowDelay={300}
        pagination
        paginationPageSize={20}
        paginationPageSizeSelector={[20, 50, 100]}
        sideBar={["columns", "filters"]}
        statusBar={{
          statusPanels: [
            { statusPanel: "agTotalAndFilteredRowCountComponent" },
            { statusPanel: "agSelectedRowCountComponent" },
            { statusPanel: "agAggregationComponent" },
          ],
        }}
        onGridReady={onGridReady}
      />
    </div>
  );
}
