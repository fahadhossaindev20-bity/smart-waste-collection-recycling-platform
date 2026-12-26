"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import { CollectionRequest, User } from "@/types";
import { statusColors, formatDate, formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Eye, CheckCircle, XCircle, UserCog, ChevronLeft, ChevronRight } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");

  const [approveDialog, setApproveDialog] = useState(false);
  const [rejectDialog, setRejectDialog] = useState(false);
  const [reassignDialog, setReassignDialog] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<CollectionRequest | null>(null);
  const [operators, setOperators] = useState<User[]>([]);
  const [selectedOperator, setSelectedOperator] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 10 };
      if (search) params.search = search;
      if (customerName) params.customerName = customerName;
      if (statusFilter !== "all") params.status = statusFilter;
      if (paymentFilter !== "all") params.paymentStatus = paymentFilter;
      const res = await api.get("/requests/admin/all", { params });
      setRequests(res.data.requests);
      setTotalPages(res.data.pages);
    } catch {
      toast.error("Failed to load requests");
    } finally {
      setLoading(false);
    }
  };

  const fetchOperators = async () => {
    try {
      const res = await api.get("/operators/active");
      setOperators(res.data);
    } catch {
      toast.error("Failed to load operators");
    }
  };

  useEffect(() => { fetchRequests(); }, [page, statusFilter, paymentFilter]);

  const handleSearch = () => { setPage(1); fetchRequests(); };

  const openApprove = (req: CollectionRequest) => {
    setSelectedRequest(req);
    setSelectedOperator("");
    fetchOperators();
    setApproveDialog(true);
  };

  const openReject = (req: CollectionRequest) => {
    setSelectedRequest(req);
    setRejectionReason("");
    setRejectDialog(true);
  };

  const openReassign = (req: CollectionRequest) => {
    setSelectedRequest(req);
    setSelectedOperator("");
    fetchOperators();
    setReassignDialog(true);
  };

  const handleApprove = async () => {
    if (!selectedOperator) return toast.error("Select an operator");
    setSubmitting(true);
    try {
      await api.patch(`/requests/admin/${selectedRequest?._id}/approve`, { operatorId: selectedOperator });
      toast.success("Request approved");
      setApproveDialog(false);
      fetchRequests();
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to approve");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) return toast.error("Enter a rejection reason");
    setSubmitting(true);
    try {
      await api.patch(`/requests/admin/${selectedRequest?._id}/reject`, { rejectionReason });
      toast.success("Request rejected");
      setRejectDialog(false);
      fetchRequests();
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to reject");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReassign = async () => {
    if (!selectedOperator) return toast.error("Select an operator");
    setSubmitting(true);
    try {
      await api.patch(`/requests/admin/${selectedRequest?._id}/reassign`, { operatorId: selectedOperator });
      toast.success("Operator reassigned");
      setReassignDialog(false);
      fetchRequests();
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to reassign");
    } finally {
      setSubmitting(false);
    }
  };

  const statuses = ["REQUESTED","APPROVED","REJECTED","SCHEDULED","COLLECTED","AWAITING_PAYMENT","PAID","COMPLETED","CANCELLED"];
  const paymentStatuses = ["UNPAID","PENDING","PAID","FAILED"];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Manage Collection Requests</h1>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search request number..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSearch()} className="pl-9" />
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search customer name..." value={customerName} onChange={(e) => setCustomerName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSearch()} className="pl-9" />
        </div>
        <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v ?? "all"); setPage(1); }}>
          <SelectTrigger><SelectValue placeholder="Request Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {statuses.map((s) => <SelectItem key={s} value={s}>{s.replace(/_/g, " ")}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={paymentFilter} onValueChange={(v) => { setPaymentFilter(v ?? "all"); setPage(1); }}>
          <SelectTrigger><SelectValue placeholder="Payment Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Payment</SelectItem>
            {paymentStatuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="border rounded-lg overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Request #</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Categories</TableHead>
              <TableHead>Pickup Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 7 }).map((_, j) => <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>)}
                </TableRow>
              ))
            ) : requests.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No requests found</TableCell></TableRow>
            ) : (
              requests.map((req) => {
                const customer = req.customer as User;
                return (
                  <TableRow key={req._id}>
                    <TableCell className="font-mono text-sm">{req.requestNumber}</TableCell>
                    <TableCell>{customer?.name || "N/A"}</TableCell>
                    <TableCell>{req.wasteItems.map((w) => w.categoryName).join(", ")}</TableCell>
                    <TableCell>{formatDate(req.preferredDate)}</TableCell>
                    <TableCell><Badge className={statusColors[req.status]}>{req.status.replace(/_/g, " ")}</Badge></TableCell>
                    <TableCell><Badge className={statusColors[req.paymentStatus]}>{req.paymentStatus}</Badge></TableCell>
                    <TableCell>
                      <div className="flex gap-1 flex-wrap">
                        <Link href={`/admin/requests/${req._id}`}>
                          <Button size="sm" variant="outline"><Eye className="h-4 w-4" /></Button>
                        </Link>
                        {req.status === "REQUESTED" && (
                          <>
                            <Button size="sm" variant="default" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => openApprove(req)}><CheckCircle className="h-4 w-4" /></Button>
                            <Button size="sm" variant="destructive" onClick={() => openReject(req)}><XCircle className="h-4 w-4" /></Button>
                          </>
                        )}
                        {["APPROVED", "SCHEDULED"].includes(req.status) && (
                          <Button size="sm" variant="outline" onClick={() => openReassign(req)}><UserCog className="h-4 w-4" /></Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}><ChevronLeft className="h-4 w-4" /></Button>
          <span className="text-sm">Page {page} of {totalPages}</span>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}><ChevronRight className="h-4 w-4" /></Button>
        </div>
      )}

      {/* Approve Dialog */}
      <Dialog open={approveDialog} onOpenChange={setApproveDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Approve Request & Assign Operator</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground mb-2">Request: {selectedRequest?.requestNumber}</p>
          <Select value={selectedOperator} onValueChange={(v) => setSelectedOperator(v ?? "")}>
            <SelectTrigger><SelectValue placeholder="Select an operator" /></SelectTrigger>
            <SelectContent>
              {operators.map((op) => <SelectItem key={op.id} value={op.id}>{op.name} ({op.email})</SelectItem>)}
            </SelectContent>
          </Select>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApproveDialog(false)}>Cancel</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleApprove} disabled={submitting}>{submitting ? "Approving..." : "Approve"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={rejectDialog} onOpenChange={setRejectDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Reject Request</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground mb-2">Request: {selectedRequest?.requestNumber}</p>
          <Textarea placeholder="Enter rejection reason..." value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)} rows={3} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectDialog(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleReject} disabled={submitting}>{submitting ? "Rejecting..." : "Reject"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reassign Dialog */}
      <Dialog open={reassignDialog} onOpenChange={setReassignDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Reassign Operator</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground mb-2">Request: {selectedRequest?.requestNumber}</p>
          <Select value={selectedOperator} onValueChange={(v) => setSelectedOperator(v ?? "")}>
            <SelectTrigger><SelectValue placeholder="Select a new operator" /></SelectTrigger>
            <SelectContent>
              {operators.map((op) => <SelectItem key={op.id} value={op.id}>{op.name} ({op.email})</SelectItem>)}
            </SelectContent>
          </Select>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReassignDialog(false)}>Cancel</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleReassign} disabled={submitting}>{submitting ? "Reassigning..." : "Reassign"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
