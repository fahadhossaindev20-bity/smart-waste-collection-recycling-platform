"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import { CollectionRequest, User } from "@/types";
import { statusColors, formatDate, formatDateTime, formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, CheckCircle, XCircle, UserCog, MapPin, Calendar, DollarSign, Recycle, User as UserIcon, Package } from "lucide-react";
import toast from "react-hot-toast";

const STATUS_STEPS = ["REQUESTED", "APPROVED", "SCHEDULED", "COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED"];

export default function AdminRequestDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [request, setRequest] = useState<CollectionRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [operators, setOperators] = useState<User[]>([]);
  const [selectedOperator, setSelectedOperator] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [approveDialog, setApproveDialog] = useState(false);
  const [rejectDialog, setRejectDialog] = useState(false);
  const [reassignDialog, setReassignDialog] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchRequest = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/requests/admin/${params.id}`);
      setRequest(res.data);
    } catch {
      toast.error("Failed to load request");
    } finally {
      setLoading(false);
    }
  };

  const fetchOperators = async () => {
    try {
      const res = await api.get("/operators/active");
      setOperators(res.data);
    } catch {}
  };

  useEffect(() => { fetchRequest(); }, [params.id]);

  const handleApprove = async () => {
    if (!selectedOperator) return toast.error("Select an operator");
    setSubmitting(true);
    try {
      await api.patch(`/requests/admin/${params.id}/approve`, { operatorId: selectedOperator });
      toast.success("Request approved");
      setApproveDialog(false);
      fetchRequest();
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed");
    } finally { setSubmitting(false); }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) return toast.error("Enter a reason");
    setSubmitting(true);
    try {
      await api.patch(`/requests/admin/${params.id}/reject`, { rejectionReason });
      toast.success("Request rejected");
      setRejectDialog(false);
      fetchRequest();
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed");
    } finally { setSubmitting(false); }
  };

  const handleReassign = async () => {
    if (!selectedOperator) return toast.error("Select an operator");
    setSubmitting(true);
    try {
      await api.patch(`/requests/admin/${params.id}/reassign`, { operatorId: selectedOperator });
      toast.success("Operator reassigned");
      setReassignDialog(false);
      fetchRequest();
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed");
    } finally { setSubmitting(false); }
  };

  if (loading) return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-64 w-full" />
      <Skeleton className="h-48 w-full" />
    </div>
  );

  if (!request) return <p className="text-center py-12 text-muted-foreground">Request not found</p>;

  const customer = request.customer as User;
  const operator = request.operator as User | undefined;
  const currentStepIdx = STATUS_STEPS.indexOf(request.status);
  const isTerminal = ["REJECTED", "CANCELLED"].includes(request.status);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" onClick={() => router.back()}><ArrowLeft className="h-4 w-4 mr-1" /> Back</Button>
        <h1 className="text-2xl font-bold">Request {request.requestNumber}</h1>
        <Badge className={statusColors[request.status] + " ml-auto text-sm"}>{request.status.replace(/_/g, " ")}</Badge>
      </div>

      {/* Status Timeline */}
      <Card>
        <CardHeader><CardTitle className="text-lg">Status Timeline</CardTitle></CardHeader>
        <CardContent>
          {isTerminal ? (
            <p className="text-red-600 font-medium">Request {request.status.toLowerCase()}{request.rejectionReason ? `: ${request.rejectionReason}` : ""}</p>
          ) : (
            <div className="flex items-center gap-1 overflow-auto pb-2">
              {STATUS_STEPS.map((step, i) => {
                const done = i <= currentStepIdx;
                return (
                  <div key={step} className="flex items-center">
                    <div className={`flex flex-col items-center min-w-[80px]`}>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${done ? "bg-emerald-600 text-white" : "bg-gray-200 text-gray-500"}`}>{i + 1}</div>
                      <span className={`text-[10px] mt-1 text-center ${done ? "text-emerald-700 font-medium" : "text-gray-400"}`}>{step.replace(/_/g, " ")}</span>
                    </div>
                    {i < STATUS_STEPS.length - 1 && <div className={`w-6 h-0.5 ${i < currentStepIdx ? "bg-emerald-600" : "bg-gray-200"}`} />}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Customer Info */}
        <Card>
          <CardHeader><CardTitle className="text-lg flex items-center gap-2"><UserIcon className="h-5 w-5" /> Customer</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p><span className="font-medium">Name:</span> {customer?.name}</p>
            <p><span className="font-medium">Email:</span> {customer?.email}</p>
            <p><span className="font-medium">Phone:</span> {customer?.phone || "N/A"}</p>
          </CardContent>
        </Card>

        {/* Pickup Info */}
        <Card>
          <CardHeader><CardTitle className="text-lg flex items-center gap-2"><MapPin className="h-5 w-5" /> Pickup Info</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p><span className="font-medium">Address:</span> {request.pickupAddress}</p>
            <p><span className="font-medium">Area:</span> {request.areaName}</p>
            <p><span className="font-medium">Preferred Date:</span> {formatDate(request.preferredDate)}</p>
            <p><span className="font-medium">Time Slot:</span> {request.preferredTimeSlot}</p>
            {request.scheduledDate && <p><span className="font-medium">Scheduled:</span> {formatDate(request.scheduledDate)} {request.scheduledTimeSlot}</p>}
            {request.additionalInstructions && <p><span className="font-medium">Instructions:</span> {request.additionalInstructions}</p>}
          </CardContent>
        </Card>

        {/* Waste Items */}
        <Card>
          <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Package className="h-5 w-5" /> Waste Items</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {request.wasteItems.map((item, i) => (
                <div key={i} className="flex justify-between items-center border-b pb-2 last:border-0 text-sm">
                  <div>
                    <p className="font-medium">{item.categoryName}</p>
                    <p className="text-muted-foreground">Est: {item.estimatedWeight} kg | {formatCurrency(item.pricePerKg)}/kg</p>
                    {item.actualWeight !== undefined && <p className="text-emerald-700">Actual: {item.actualWeight} kg</p>}
                  </div>
                  <p className="font-medium">{formatCurrency(item.estimatedWeight * item.pricePerKg)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Fees & Payment */}
        <Card>
          <CardHeader><CardTitle className="text-lg flex items-center gap-2"><DollarSign className="h-5 w-5" /> Fees & Payment</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p><span className="font-medium">Estimated Fee:</span> {formatCurrency(request.estimatedFee)}</p>
            {request.finalFee !== undefined && <p><span className="font-medium">Final Fee:</span> {formatCurrency(request.finalFee)}</p>}
            <p><span className="font-medium">Payment Status:</span> <Badge className={statusColors[request.paymentStatus]}>{request.paymentStatus}</Badge></p>
          </CardContent>
        </Card>

        {/* Operator Info */}
        {operator && (
          <Card>
            <CardHeader><CardTitle className="text-lg flex items-center gap-2"><UserCog className="h-5 w-5" /> Assigned Operator</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p><span className="font-medium">Name:</span> {operator.name}</p>
              <p><span className="font-medium">Email:</span> {operator.email}</p>
              <p><span className="font-medium">Phone:</span> {operator.phone || "N/A"}</p>
              {request.collectionDate && <p><span className="font-medium">Collected:</span> {formatDateTime(request.collectionDate)}</p>}
              {request.collectionNotes && <p><span className="font-medium">Notes:</span> {request.collectionNotes}</p>}
            </CardContent>
          </Card>
        )}

        {/* Recycling Info */}
        {request.recyclingInfo.length > 0 && (
          <Card>
            <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Recycle className="h-5 w-5" /> Recycling</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-3">
                {request.recyclingInfo.map((info, i) => (
                  <div key={i} className="border-b pb-2 last:border-0 text-sm">
                    <div className="flex justify-between items-center">
                      <p className="font-medium">{info.categoryName}</p>
                      <Badge className={info.status === "PROCESSED" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}>{info.status}</Badge>
                    </div>
                    <p className="text-muted-foreground">Recyclable: {info.recyclableWeight} kg | Non-recyclable: {info.nonRecyclableWeight} kg</p>
                    {info.recyclingCenter && <p className="text-muted-foreground">Center: {info.recyclingCenter}</p>}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex gap-3">
        {request.status === "REQUESTED" && (
          <>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { fetchOperators(); setApproveDialog(true); }}><CheckCircle className="h-4 w-4 mr-2" /> Approve & Assign</Button>
            <Button variant="destructive" onClick={() => setRejectDialog(true)}><XCircle className="h-4 w-4 mr-2" /> Reject</Button>
          </>
        )}
        {["APPROVED", "SCHEDULED"].includes(request.status) && (
          <Button variant="outline" onClick={() => { fetchOperators(); setReassignDialog(true); }}><UserCog className="h-4 w-4 mr-2" /> Reassign Operator</Button>
        )}
      </div>

      {/* Approve Dialog */}
      <Dialog open={approveDialog} onOpenChange={setApproveDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Approve & Assign Operator</DialogTitle></DialogHeader>
          <Select value={selectedOperator} onValueChange={(v) => setSelectedOperator(v ?? "")}>
            <SelectTrigger><SelectValue placeholder="Select operator" /></SelectTrigger>
            <SelectContent>{operators.map((op) => <SelectItem key={op.id} value={op.id}>{op.name} ({op.email})</SelectItem>)}</SelectContent>
          </Select>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApproveDialog(false)}>Cancel</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleApprove} disabled={submitting}>{submitting ? "..." : "Approve"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={rejectDialog} onOpenChange={setRejectDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Reject Request</DialogTitle></DialogHeader>
          <Textarea placeholder="Rejection reason..." value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)} rows={3} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectDialog(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleReject} disabled={submitting}>{submitting ? "..." : "Reject"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reassign Dialog */}
      <Dialog open={reassignDialog} onOpenChange={setReassignDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Reassign Operator</DialogTitle></DialogHeader>
          <Select value={selectedOperator} onValueChange={(v) => setSelectedOperator(v ?? "")}>
            <SelectTrigger><SelectValue placeholder="Select operator" /></SelectTrigger>
            <SelectContent>{operators.map((op) => <SelectItem key={op.id} value={op.id}>{op.name} ({op.email})</SelectItem>)}</SelectContent>
          </Select>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReassignDialog(false)}>Cancel</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleReassign} disabled={submitting}>{submitting ? "..." : "Reassign"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
