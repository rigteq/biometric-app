"use client";

import React, { useState, useMemo } from "react";
import { 
  Users, 
  UserPlus, 
  Search, 
  Filter, 
  Check, 
  X, 
  UserX, 
  UserCheck, 
  Calendar,
  AlertCircle,
  FileSpreadsheet,
  ChevronDown
} from "lucide-react";

import { 
  useReactTable, 
  getCoreRowModel, 
  getFilteredRowModel, 
  getSortedRowModel, 
  getPaginationRowModel,
  flexRender,
  ColumnDef,
  SortingState,
  ColumnFiltersState
} from "@tanstack/react-table";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { useAegisStore } from "@/store/useAegisStore";
import { Visitor } from "@/lib/mockData";

export default function VisitorsPage() {
  const { 
    currentTenant, 
    visitors, 
    addVisitor, 
    updateVisitorStatus, 
    toggleBlacklistVisitor 
  } = useAegisStore();

  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  
  // Modals state
  const [isRegModalOpen, setIsRegModalOpen] = useState(false);
  const [regType, setRegType] = useState<"walkin" | "prereg">("walkin");
  
  // Registration Form state
  const [formName, setFormName] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formCompany, setFormCompany] = useState("");
  const [formHost, setFormHost] = useState("");
  const [formHostEmail, setFormHostEmail] = useState("");
  const [formPurpose, setFormPurpose] = useState("");
  const [formScheduled, setFormScheduled] = useState(new Date().toISOString().substring(0, 16));
  const [formNotes, setFormNotes] = useState("");

  const tenantVisitors = useMemo(() => {
    return visitors.filter((v) => v.tenantId === currentTenant.id);
  }, [visitors, currentTenant]);

  const handleRegisterVisitor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formPhone || !formHost) return;

    addVisitor({
      name: formName,
      phone: formPhone,
      email: formEmail || "walkin@guest.com",
      company: formCompany || "Independent",
      hostName: formHost,
      hostEmail: formHostEmail || "host@company.com",
      purpose: formPurpose || "General Visit",
      scheduledTime: regType === "walkin" ? new Date().toISOString() : new Date(formScheduled).toISOString(),
      visitType: regType === "walkin" ? "Single" : "Repeat",
      notes: formNotes,
      status: regType === "walkin" ? "Checked In" : "Pre-registered"
    });

    // Reset Form
    setFormName("");
    setFormPhone("");
    setFormEmail("");
    setFormCompany("");
    setFormHost("");
    setFormHostEmail("");
    setFormPurpose("");
    setFormScheduled(new Date().toISOString().substring(0, 16));
    setFormNotes("");
    
    setIsRegModalOpen(false);
  };

  const columns = useMemo<ColumnDef<Visitor>[]>(() => [
    {
      accessorKey: "name",
      header: "Visitor Detail",
      cell: ({ row }) => {
        const v = row.original;
        return (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center font-bold text-zinc-600 dark:text-zinc-300 text-xs shrink-0">
              {v.name.split(" ").map(n => n[0]).join("")}
            </div>
            <div>
              <div className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm flex items-center gap-1.5">
                {v.name}
                {v.visitType === "VIP" && (
                  <span className="bg-purple-500/10 text-purple-600 border border-purple-500/20 text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                    VIP
                  </span>
                )}
              </div>
              <div className="text-zinc-400 text-xs">{v.company} • {v.phone}</div>
            </div>
          </div>
        );
      }
    },
    {
      accessorKey: "hostName",
      header: "Host Employee",
      cell: ({ cell }) => <span className="font-medium text-sm">{cell.getValue() as string}</span>
    },
    {
      accessorKey: "purpose",
      header: "Purpose of Visit",
      cell: ({ cell }) => <span className="text-zinc-500 dark:text-zinc-400 text-xs max-w-[200px] truncate block">{cell.getValue() as string}</span>
    },
    {
      accessorKey: "scheduledTime",
      header: "Schedule Time",
      cell: ({ cell }) => {
        const date = new Date(cell.getValue() as string);
        return (
          <span className="text-zinc-500 dark:text-zinc-400 font-mono text-xs">
            {date.toLocaleDateString()} {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        );
      }
    },
    {
      accessorKey: "status",
      header: "Status Status",
      cell: ({ cell }) => {
        const status = cell.getValue() as Visitor["status"];
        switch (status) {
          case "Checked In":
            return <Badge variant="success">Checked In</Badge>;
          case "Checked Out":
            return <Badge variant="secondary">Checked Out</Badge>;
          case "Pre-registered":
            return <Badge variant="info">Pre-registered</Badge>;
          case "Pending Approval":
            return <Badge variant="warning">Host Approval Pending</Badge>;
          case "Blacklisted":
            return <Badge variant="destructive">Blacklisted</Badge>;
          default:
            return <Badge>{status}</Badge>;
        }
      }
    },
    {
      id: "actions",
      header: "Lobby Operations",
      cell: ({ row }) => {
        const v = row.original;
        return (
          <div className="flex items-center gap-1.5 justify-end">
            {/* Approvals */}
            {v.status === "Pending Approval" && (
              <>
                <button
                  onClick={() => updateVisitorStatus(v.id, "Checked In")}
                  className="p-1.5 hover:bg-emerald-500/10 text-emerald-500 hover:text-emerald-600 rounded-lg transition-colors border border-transparent hover:border-emerald-500/20"
                  title="Approve Entrance"
                >
                  <UserCheck className="h-4.5 w-4.5" />
                </button>
                <button
                  onClick={() => updateVisitorStatus(v.id, "Checked Out")}
                  className="p-1.5 hover:bg-red-500/10 text-red-500 hover:text-red-650 rounded-lg transition-colors border border-transparent hover:border-red-500/20"
                  title="Reject / Deny"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </>
            )}

            {/* Check-in / Checkout Toggles */}
            {v.status === "Pre-registered" && (
              <Button 
                variant="outline" 
                size="sm" 
                className="h-8 py-0 px-2 text-xs border-zinc-300 hover:border-zinc-400"
                onClick={() => updateVisitorStatus(v.id, "Checked In")}
              >
                Check In
              </Button>
            )}
            
            {v.status === "Checked In" && (
              <Button 
                variant="secondary" 
                size="sm" 
                className="h-8 py-0 px-2 text-xs hover:bg-zinc-200 dark:hover:bg-zinc-800"
                onClick={() => updateVisitorStatus(v.id, "Checked Out")}
              >
                Checkout
              </Button>
            )}

            {/* Blacklist Control */}
            <button
              onClick={() => toggleBlacklistVisitor(v.id)}
              className={`p-1.5 rounded-lg border transition-colors ${
                v.status === "Blacklisted"
                  ? "bg-red-500/15 text-red-500 border-red-500/20 hover:bg-red-500/25"
                  : "text-zinc-400 hover:text-red-500 border-transparent hover:bg-red-500/5 hover:border-red-500/10"
              }`}
              title={v.status === "Blacklisted" ? "Remove from Blacklist" : "Blacklist Visitor"}
            >
              <UserX className="h-4.5 w-4.5" />
            </button>
          </div>
        );
      }
    }
  ], [updateVisitorStatus, toggleBlacklistVisitor]);

  // TanStack Table Instance
  const table = useReactTable({
    data: tenantVisitors,
    columns,
    state: {
      sorting,
      globalFilter
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize: 7
      }
    }
  });

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Visitor Registry Lobby
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Securely coordinate guest check-ins, pre-registrations, and active host approvals.
          </p>
        </div>

        <div className="flex gap-2">
          <Button 
            onClick={() => {
              setRegType("walkin");
              setIsRegModalOpen(true);
            }} 
            variant="outline" 
            className="border-zinc-300 hover:bg-zinc-100"
          >
            <UserPlus className="h-4.5 w-4.5 mr-2" />
            Register Walk-In
          </Button>

          <Button 
            onClick={() => {
              setRegType("prereg");
              setIsRegModalOpen(true);
            }} 
            variant="primary"
          >
            <Calendar className="h-4.5 w-4.5 mr-2" />
            Pre-Register
          </Button>
        </div>
      </div>

      {/* Warning Blacklist Banner */}
      {tenantVisitors.some(v => v.status === "Blacklisted") && (
        <div className="p-3.5 bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 rounded-xl text-xs flex items-center gap-2">
          <AlertCircle className="h-4.5 w-4.5 shrink-0" />
          <span>ALERT: Blacklisted entries detected in the database. Gateway security relays are instructed to auto-reject corresponding credentials.</span>
        </div>
      )}

      {/* Registry Table Card */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-900 pb-5">
          <CardTitle className="text-sm font-semibold uppercase tracking-wider">
            Visitor Directory ({tenantVisitors.length})
          </CardTitle>

          {/* Table Controls (Search & Status Filter) */}
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-3.5 h-4 w-4 text-zinc-400" />
              <input
                type="text"
                placeholder="Search visitor, host, company..."
                value={globalFilter}
                onChange={(e) => setGlobalFilter(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm bg-white dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-zinc-400"
              />
            </div>
            
            <div className="flex gap-2">
              <select
                onChange={(e) => {
                  const val = e.target.value;
                  table.getColumn("status")?.setFilterValue(val === "all" ? undefined : val);
                }}
                className="px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-white dark:bg-zinc-950 text-zinc-650 dark:text-zinc-300 focus:outline-none"
              >
                <option value="all">All States</option>
                <option value="Checked In">Checked In</option>
                <option value="Checked Out">Checked Out</option>
                <option value="Pre-registered">Pre-registered</option>
                <option value="Pending Approval">Pending Approval</option>
                <option value="Blacklisted">Blacklisted</option>
              </select>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="pt-4">
          <div className="relative w-full overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-sm">
              <thead className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/30">
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id} className="border-b border-zinc-150 dark:border-zinc-800">
                    {headerGroup.headers.map((header) => (
                      <th 
                        key={header.id} 
                        className="h-11 px-4 text-left align-middle font-medium text-zinc-500 dark:text-zinc-400 font-semibold text-xs tracking-wider"
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(header.column.columnDef.header, header.getContext())}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {table.getRowModel().rows.length === 0 ? (
                  <tr>
                    <td colSpan={columns.length} className="h-32 text-center text-zinc-450 dark:text-zinc-550 text-xs">
                      Zero matching visitor credentials found.
                    </td>
                  </tr>
                ) : (
                  table.getRowModel().rows.map((row) => (
                    <tr 
                      key={row.id} 
                      className={`hover:bg-zinc-50/50 dark:hover:bg-zinc-900/10 transition-colors ${
                        row.original.status === "Blacklisted" ? "bg-red-500/5 dark:bg-red-950/5" : ""
                      }`}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id} className="p-4 align-middle text-zinc-650 dark:text-zinc-300">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          <div className="flex items-center justify-between pt-4 text-xs">
            <span className="text-zinc-500">
              Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount() || 1}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* REGISTRATION MODAL */}
      <Dialog isOpen={isRegModalOpen} onClose={() => setIsRegModalOpen(false)}>
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-zinc-950 dark:text-zinc-50">
            {regType === "walkin" ? "Register New Walk-In Visitor" : "Pre-Register Visitor Schedule"}
          </DialogTitle>
          <DialogDescription className="text-zinc-400">
            {regType === "walkin" 
              ? "Instantly verify and check in a guest arriving at the reception desk."
              : "Pre-schedule security validation codes for a scheduled guest."
            }
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleRegisterVisitor} className="space-y-4 mt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Visitor Full Name *"
              placeholder="e.g. Liam Sterling"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              required
            />
            
            <Input
              label="Phone Number *"
              placeholder="e.g. +1 (555) 019-2831"
              value={formPhone}
              onChange={(e) => setFormPhone(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Email Address"
              placeholder="e.g. liam@acme.com"
              type="email"
              value={formEmail}
              onChange={(e) => setFormEmail(e.target.value)}
            />
            
            <Input
              label="Visitor Company"
              placeholder="e.g. Apex Corp"
              value={formCompany}
              onChange={(e) => setFormCompany(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Host Employee *"
              placeholder="e.g. Sarah Jenkins"
              value={formHost}
              onChange={(e) => setFormHost(e.target.value)}
              required
            />

            <Input
              label="Host Email Scope"
              placeholder="e.g. host@company.com"
              type="email"
              value={formHostEmail}
              onChange={(e) => setFormHostEmail(e.target.value)}
            />
          </div>

          {regType === "prereg" && (
            <Input
              label="Schedule Date & Time *"
              type="datetime-local"
              value={formScheduled}
              onChange={(e) => setFormScheduled(e.target.value)}
              required
            />
          )}

          <Input
            label="Purpose of Visit"
            placeholder="e.g. Strategy Align Meeting"
            value={formPurpose}
            onChange={(e) => setFormPurpose(e.target.value)}
          />

          <div className="space-y-1">
            <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">
              Security Notes
            </label>
            <textarea
              placeholder="e.g. Carrying equipment, requires lift clearance..."
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              className="w-full min-h-16 px-3 py-2 text-sm border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-zinc-400"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setIsRegModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant={regType === "walkin" ? "glow" : "primary"}
            >
              {regType === "walkin" ? "Check In Guest" : "Pre-Register Guest"}
            </Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  );
}
