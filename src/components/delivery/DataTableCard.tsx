"use client";
import React, { useMemo, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../ui/table";
import Badge from "../ui/badge/Badge";
import Button from "../ui/button/Button";
import {
  PencilIcon,
  TrashBinIcon,
  EyeIcon,
  DownloadIcon,
  MoreDotIcon,
  PlusIcon,
} from "@/icons";
import { Dropdown } from "../ui/dropdown/Dropdown";
import { DropdownItem } from "../ui/dropdown/DropdownItem";
import { Modal } from "../ui/modal";
import Label from "../form/Label";
import { useModal } from "@/hooks/useModal";
import { useRbac } from "@/context/RbacContext";
import { useToast } from "@/context/ToastContext";

export interface Column<T> {
  key: string;
  header: string;
  render?: (row: T) => React.ReactNode;
  className?: string;
  filterable?: boolean;
  searchable?: boolean;
}

export interface DataTableCardProps<T extends { id: string | number }> {
  title: string;
  subtitle?: string;
  columns: Column<T>[];
  data: T[];
  actionLabel?: string;          // e.g. "New Order"
  onAction?: () => void;        // opens the create modal on parent
  onRowClick?: (row: T) => void;
  renderDetail?: (row: T, close: () => void) => React.ReactNode;
  renderEdit?: (row: T, close: () => void) => React.ReactNode;
  renderFilters?: React.ReactNode;
  rowActions?: (row: T, close: () => void) => React.ReactNode;
  onDelete?: (row: T) => void;     // if provided, enables Delete in menu
  searchPlaceholder?: string;
  filename?: string;
  /** Override row id for CSV naming */
  getRowId?: (row: T) => string;
}

// Excel-friendly CSV downloader with UTF-8 BOM
function downloadCsv(filename: string, headers: string[], rows: string[][]) {
  const esc = (v: string) => {
    if (v == null) return "";
    const s = String(v).replace(/"/g, '""');
    return /[",\n]/.test(s) ? `"${s}"` : s;
  };
  const csv = [headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Extract plain text from a rendered cell (best-effort) for CSV export
function cellToPlain(val: unknown): string {
  if (val == null) return "";
  if (typeof val === "string" || typeof val === "number" || typeof val === "boolean") return String(val);
  if (React.isValidElement(val)) {
    // Try to use children text
    const kids = (val.props as { children?: React.ReactNode }).children;
    if (typeof kids === "string" || typeof kids === "number") return String(kids);
    if (Array.isArray(kids)) return kids.map(cellToPlain).join(" ").trim();
  }
  if (Array.isArray(val)) return val.map(cellToPlain).join(" ");
  return "";
}

export default function DataTableCard<T extends { id: string | number }>({
  title,
  subtitle,
  columns,
  data,
  actionLabel,
  onAction,
  onRowClick,
  renderDetail,
  renderEdit,
  renderFilters,
  rowActions,
  onDelete,
  searchPlaceholder = "Search...",
  filename = "export",
}: DataTableCardProps<T>) {
  const [search, setSearch] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [activeRow, setActiveRow] = useState<T | null>(null);
  const [editingRow, setEditingRow] = useState<T | null>(null);
  const [deleteRow, setDeleteRow] = useState<T | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | number | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const { isReadOnly } = useRbac();
  const toast = useToast();
  const { isOpen: detailOpen, openModal: openDetailModal, closeModal: closeDetail } = useModal();
  const { isOpen: editOpen, openModal: openEditModal, closeModal: closeEdit } = useModal();
  const { isOpen: deleteOpen, openModal: openDeleteModal, closeModal: closeDelete } = useModal();

  const statusOptions = useMemo(() => {
    const set = new Set<string>();
    data.forEach((r) => {
      const v = (r as Record<string, unknown>)["status"];
      if (typeof v === "string") set.add(v);
    });
    return Array.from(set);
  }, [data]);

  const filtered = useMemo(() => {
    let rows = [...data];
    if (selectedStatus !== "all") {
      rows = rows.filter(
        (r) => (r as Record<string, unknown>)["status"] === selectedStatus
      );
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      rows = rows.filter((r) => {
        return columns.some((c) => {
          if (c.searchable === false) return false;
          const raw = (r as Record<string, unknown>)[c.key];
          const asText = c.render ? cellToPlain(c.render(r)) : String(raw ?? "");
          return asText.toLowerCase().includes(q);
        });
      });
    }
    return rows;
  }, [data, search, selectedStatus, columns]);

  const exportVisible = () => {
    const headers = columns.map((c) => c.header);
    const rows = filtered.map((r) =>
      columns.map((c) => {
        if (c.render) return cellToPlain(c.render(r));
        const v = (r as Record<string, unknown>)[c.key];
        return v == null ? "" : String(v);
      })
    );
    downloadCsv(filename, headers, rows);
    toast.success("Export started", `${filtered.length} rows downloaded as ${filename}.csv`);
  };

  const exportRow = (row: T) => {
    const headers = columns.map((c) => c.header);
    const rows = [
      columns.map((c) => {
        if (c.render) return cellToPlain(c.render(row));
        const v = (row as Record<string, unknown>)[c.key];
        return v == null ? "" : String(v);
      }),
    ];
    downloadCsv(`${filename}-row`, headers, rows);
    toast.info("Row exported", "Single-record CSV downloaded");
    setOpenMenuId(null);
  };

  const openDetail = (row: T) => {
    setActiveRow(row);
    openDetailModal();
  };
  const closeDetailModal = () => {
    closeDetail();
    setActiveRow(null);
  };

  const startEdit = (row: T) => {
    setEditingRow(row);
    openEditModal();
    setOpenMenuId(null);
  };
  const closeEditModal = () => {
    closeEdit();
    setEditingRow(null);
  };

  const confirmDelete = (row: T) => {
    setDeleteRow(row);
    openDeleteModal();
    setOpenMenuId(null);
  };
  const doDelete = () => {
    if (deleteRow && onDelete) {
      onDelete(deleteRow);
      toast.success("Record deleted", "The item has been removed");
    }
    setDeleteRow(null);
    closeDelete();
  };
  const closeDeleteModal = () => {
    setDeleteRow(null);
    closeDelete();
  };

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white px-4 pb-3 pt-4 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6">
        <div className="flex flex-col gap-3 mb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {subtitle}{" "}
                <span className="text-gray-400 dark:text-gray-500">
                  · {filtered.length} of {data.length}
                </span>
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative">
              <span className="absolute -translate-y-1/2 left-3 top-1/2 pointer-events-none">
                <svg
                  className="fill-gray-500 dark:fill-gray-400"
                  width="18"
                  height="18"
                  viewBox="0 0 20 20"
                  fill="none"
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M3.04175 9.37363C3.04175 5.87693 5.87711 3.04199 9.37508 3.04199C12.8731 3.04199 15.7084 5.87693 15.7084 9.37363C15.7084 12.8703 12.8731 15.7053 9.37508 15.7053C5.87711 15.7053 3.04175 12.8703 3.04175 9.37363ZM9.37508 1.54199C5.04902 1.54199 1.54175 5.04817 1.54175 9.37363C1.54175 13.6991 5.04902 17.2053 9.37508 17.2053C11.2674 17.2053 13.003 16.5344 14.357 15.4176L17.177 18.238C17.4699 18.5309 17.9448 18.5309 18.2377 18.238C18.5306 17.9451 18.5306 17.4703 18.2377 17.1774L15.418 14.3573C16.5365 13.0033 17.2084 11.2669 17.2084 9.37363C17.2084 5.04817 13.7011 1.54199 9.37508 1.54199Z"
                  />
                </svg>
              </span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                type="text"
                placeholder={searchPlaceholder}
                className="h-10 w-48 lg:w-64 rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-sm text-gray-700 outline-none focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:placeholder:text-gray-500"
              />
            </div>
            {statusOptions.length > 1 && (
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
              >
                <option value="all">All Status</option>
                {statusOptions.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            )}
            <button
              onClick={() => setFilterOpen((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-theme-sm font-medium shadow-theme-xs transition ${
                filterOpen
                  ? "border-brand-300 bg-brand-50 text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300"
                  : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
              }`}
            >
              <svg
                className="stroke-current fill-white dark:fill-gray-800"
                width="20" height="20" viewBox="0 0 20 20" fill="none"
              >
                <path d="M2.29004 5.90393H17.7067" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M17.7075 14.0961H2.29085" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M12.0826 3.33331C13.5024 3.33331 14.6534 4.48431 14.6534 5.90414C14.6534 7.32398 13.5024 8.47498 12.0826 8.47498C10.6627 8.47498 9.51172 7.32398 9.51172 5.90415C9.51172 4.48432 10.6627 3.33331 12.0826 3.33331Z" strokeWidth="1.5" />
                <path d="M7.91745 11.525C6.49762 11.525 5.34662 12.676 5.34662 14.0959C5.34661 15.5157 6.49762 16.6667 7.91745 16.6667C9.33728 16.6667 10.4883 15.5157 10.4883 14.0959C10.4883 12.676 9.33728 11.525 7.91745 11.525Z" strokeWidth="1.5" />
              </svg>
              Filters
            </button>
            <button
              onClick={exportVisible}
              title="Export filtered rows to CSV"
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-theme-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
            >
              <DownloadIcon />
              Export
            </button>
            {actionLabel && onAction && (
              <Button
                size="sm"
                onClick={onAction}
                disabled={isReadOnly}
                startIcon={<PlusIcon className="size-4" />}
              >
                {actionLabel}
              </Button>
            )}
          </div>
        </div>

        {filterOpen && (renderFilters || (
          <div className="mb-4 rounded-xl border border-gray-100 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-800/40">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <div>
                <Label>Date Range</Label>
                <input
                  type="text"
                  defaultValue="Last 7 days"
                  className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
                />
              </div>
              <div>
                <Label>Zone</Label>
                <select className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200">
                  <option>All Zones</option>
                  <option>Accra Central</option><option>East Legon</option><option>Osu</option><option>Tema</option><option>Spintex</option>
                </select>
              </div>
              <div>
                <Label>Payment Method</Label>
                <select className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200">
                  <option>All</option><option>Card</option><option>Mobile Money</option><option>Cash</option>
                </select>
              </div>
              <div className="flex items-end gap-2">
                <Button size="sm" onClick={() => { setFilterOpen(false); toast.success("Filters applied", "Showing matching results"); }}>Apply</Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => { setSearch(""); setSelectedStatus("all"); toast.info("Filters reset", "All filters cleared"); }}
                >
                  Reset
                </Button>
              </div>
            </div>
          </div>
        ))}

        <div className="max-w-full overflow-x-auto">
          <Table>
            <TableHeader className="border-gray-100 dark:border-gray-800 border-y">
              <TableRow>
                {columns.map((col) => (
                  <TableCell
                    key={col.key}
                    isHeader
                    className={`py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400 ${col.className || ""}`}
                  >
                    {col.header}
                  </TableCell>
                ))}
                <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400 w-32">
                  Actions
                </TableCell>
              </TableRow>
            </TableHeader>

            <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
              {filtered.map((row) => (
                <tr
                  key={String(row.id)}
                  className="cursor-pointer hover:bg-gray-50 dark:hover:bg-white/[0.02]"
                  onClick={() => (onRowClick ? onRowClick(row) : openDetail(row))}
                >
                  {columns.map((col) => {
                    const val = (row as Record<string, unknown>)[col.key];
                    return (
                      <TableCell
                        key={col.key}
                        className="py-3 text-gray-700 text-theme-sm dark:text-gray-300"
                      >
                        {col.render ? col.render(row) : String(val ?? "")}
                      </TableCell>
                    );
                  })}
                  <td
                    className="py-3 text-gray-500 text-theme-sm dark:text-gray-400"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center gap-1">
                      <button
                        title="View details"
                        onClick={() => openDetail(row)}
                        className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500 hover:text-brand-500 dark:hover:bg-gray-800 dark:text-gray-400 dark:hover:text-brand-400"
                      >
                        <EyeIcon className="size-4" />
                      </button>
                      {!isReadOnly && renderEdit && (
                        <button
                          title="Edit"
                          onClick={() => startEdit(row)}
                          className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500 hover:text-brand-500 dark:hover:bg-gray-800 dark:text-gray-400 dark:hover:text-brand-400"
                        >
                          <PencilIcon className="size-4" />
                        </button>
                      )}
                      {!isReadOnly && (
                        <div className="relative">
                          <button
                            title="More actions"
                            onClick={() =>
                              setOpenMenuId(openMenuId === row.id ? null : row.id)
                            }
                            className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500 hover:text-gray-700 dark:hover:bg-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
                          >
                            <MoreDotIcon className="size-4" />
                          </button>
                          <Dropdown
                            isOpen={openMenuId === row.id}
                            onClose={() => setOpenMenuId(null)}
                            className="absolute right-0 z-20 mt-1 w-48 p-2"
                          >
                            <DropdownItem
                              onItemClick={() => { openDetail(row); setOpenMenuId(null); }}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
                            >
                              <EyeIcon className="size-4" /> View details
                            </DropdownItem>
                            {renderEdit && (
                              <DropdownItem
                                onItemClick={() => startEdit(row)}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
                              >
                                <PencilIcon className="size-4" /> Edit
                              </DropdownItem>
                            )}
                            <DropdownItem
                              onItemClick={() => exportRow(row)}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
                            >
                              <DownloadIcon className="size-4" /> Export row
                            </DropdownItem>
                            {rowActions ? (
                              rowActions(row, () => setOpenMenuId(null))
                            ) : null}
                            {onDelete && (
                              <DropdownItem
                                onItemClick={() => confirmDelete(row)}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-error-600 hover:bg-error-50 dark:hover:bg-error-500/10"
                              >
                                <TrashBinIcon className="size-4" /> Delete
                              </DropdownItem>
                            )}
                          </Dropdown>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={columns.length + 1}
                    className="py-8 text-center text-sm text-gray-500 dark:text-gray-400"
                  >
                    No results. Try adjusting your filters.
                  </td>
                </tr>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Detail modal */}
      {activeRow && renderDetail && (
        <Modal isOpen={detailOpen} onClose={closeDetailModal} className="max-w-[760px] m-4">
          <div className="no-scrollbar relative w-full max-w-[760px] overflow-y-auto rounded-3xl bg-white p-4 dark:bg-gray-900 lg:p-8">
            {renderDetail(activeRow, closeDetailModal)}
          </div>
        </Modal>
      )}

      {/* Edit modal */}
      {editingRow && renderEdit && (
        <Modal isOpen={editOpen} onClose={closeEditModal} className="max-w-[640px] m-4">
          <div className="no-scrollbar relative w-full max-w-[640px] overflow-y-auto rounded-3xl bg-white p-4 dark:bg-gray-900 lg:p-8">
            {renderEdit(editingRow, closeEditModal)}
          </div>
        </Modal>
      )}

      {/* Delete confirmation */}
      <Modal isOpen={deleteOpen} onClose={closeDeleteModal} className="max-w-[440px] m-4">
        <div className="p-6">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-error-50 dark:bg-error-500/10">
            <TrashBinIcon className="size-6 text-error-500" />
          </div>
          <h4 className="text-center text-lg font-semibold text-gray-800 dark:text-white/90">Delete this record?</h4>
          <p className="mt-2 text-center text-sm text-gray-500 dark:text-gray-400">
            This action cannot be undone. The record will be removed from the dashboard and an audit entry will be created.
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <Button size="sm" variant="outline" onClick={closeDeleteModal}>Cancel</Button>
            <button
              onClick={doDelete}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-error-500 px-4 py-3 text-sm font-medium text-white shadow-theme-xs transition hover:bg-error-600"
            >
              Delete
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
