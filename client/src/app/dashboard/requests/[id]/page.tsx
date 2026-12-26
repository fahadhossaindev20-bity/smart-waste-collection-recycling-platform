"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "@/lib/api";
import { CollectionRequest } from "@/types";
import { statusColors, formatDate, formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, CreditCard, XCircle, MapPin, Calendar, Clock, User, Phone, Recycle, FileText } from "lucide-react";

const TIMELINE_STEPS = ["REQUESTED", "APPROVED", "SCHEDULED", "COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED"];

export default function RequestDetails() {
  const params = useParams();
  const router = useRouter();
  const [request, setRequest] = useState<CollectionRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get(`/requests/my/${params.id}`);
        setRequest(res.data);
      } catch {
        router.push("/dashboard/requests");
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [params.id]);

  const handlePay = async () => {
    if (!request) return;
    setPaying(true);
    try {
      const res = await api.post("/payments/create-session", { requestId: request._id });
      if (res.data.url) window.location.href = res.data.url;
    } catch {
      alert("Failed to initiate payment. Please try again.");
    } finally {
      setPaying(false);
    }
  };

  const handleCancel = async () => {
    if (!request || !confirm("Are you sure you want to cancel this request?")) return;
    try {
      await api.patch(`/requests/my/${request._id}/cancel`);
      setRequest({ ...request, status: "CANCELLED" });
    } catch {
      alert("Failed to cancel request");
    }
  };

  if (loading) return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-48 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  );

  if (!request) return null;

  const currentStep = TIMELINE_STEPS.indexOf(request.status);
  const isTerminal = ["REJECTED", "CANCELLED"].includes(request.status);
  const operator = typeof request.operator === "object" ? request.operator : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard/requests")}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back
        </Button>
        <h1 className="text-2xl font-bold">Request {request.requestNumber}</h1>
        <Badge className={statusColors[request.status] || ""}>{request.status.replace(/_/g, " ")}</Badge>
      </div>

      {/* Status Timeline */}
      {!isTerminal && (
        <Card>
          <CardHeader><CardTitle className="text-lg">Progress</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center justify-between overflow-x-auto pb-2">
              {TIMELINE_STEPS.map((step, i) => (
                <div key={step} className="flex items-center">
                  <div className="flex flex-col items-center min-w-[80px]">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${i <= currentStep ? "bg-emerald-500 text-white" : "bg-gray-200 text-gray-500"}`}>
                      {i + 1}
                    </div>
                    <span className="text-[10px] mt-1 text-center">{step.replace(/_/g, " ")}</span>
                  </div>
                  {i < TIMELINE_STEPS.length - 1 && (
                    <div className={`h-0.5 w-6 md:w-12 ${i < currentStep ? "bg-emerald-500" : "bg-gray-200"}`} />
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {isTerminal && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <p className="text-red-700 font-medium">
              This request has been {request.status.toLowerCase()}.
              {request.rejectionReason && ` Reason: ${request.rejectionReason}`}
            </p>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Waste Categories */}
        <Card>
          <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Recycle className="h-5 w-5 text-emerald-600" /> Waste Categories</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Category</TableHead>
                  <TableHead>Est. Weight</TableHead>
                  <TableHead>Actual Weight</TableHead>
                  <TableHead>Price/KG</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {request.wasteItems.map((item, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-medium">{item.categoryName}</TableCell>
                    <TableCell>{item.estimatedWeight} kg</TableCell>
                    <TableCell>{item.actualWeight != null ? `${item.actualWeight} kg` : "—"}</TableCell>
                    <TableCell>{formatCurrency(item.pricePerKg)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Pickup Info */}
        <Card>
          <CardHeader><CardTitle className="text-lg flex items-center gap-2"><MapPin className="h-5 w-5 text-emerald-600" /> Pickup Information</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-2"><MapPin className="h-4 w-4 mt-1 text-gray-400" /><div><p className="text-sm text-gray-500">Address</p><p>{request.pickupAddress}</p></div></div>
            <div className="flex items-start gap-2"><MapPin className="h-4 w-4 mt-1 text-gray-400" /><div><p className="text-sm text-gray-500">Area</p><p>{request.areaName}</p></div></div>
            <div className="flex items-start gap-2"><Calendar className="h-4 w-4 mt-1 text-gray-400" /><div><p className="text-sm text-gray-500">Preferred Date</p><p>{formatDate(request.preferredDate)}</p></div></div>
            <div className="flex items-start gap-2"><Clock className="h-4 w-4 mt-1 text-gray-400" /><div><p className="text-sm text-gray-500">Time Slot</p><p>{request.preferredTimeSlot}</p></div></div>
            {request.scheduledDate && (
              <>
                <Separator />
                <div className="flex items-start gap-2"><Calendar className="h-4 w-4 mt-1 text-emerald-500" /><div><p className="text-sm text-gray-500">Scheduled Date</p><p className="font-medium text-emerald-700">{formatDate(request.scheduledDate)}</p></div></div>
                {request.scheduledTimeSlot && <div className="flex items-start gap-2"><Clock className="h-4 w-4 mt-1 text-emerald-500" /><div><p className="text-sm text-gray-500">Scheduled Time</p><p className="font-medium text-emerald-700">{request.scheduledTimeSlot}</p></div></div>}
              </>
            )}
          </CardContent>
        </Card>

        {/* Operator Info */}
        {operator && (
          <Card>
            <CardHeader><CardTitle className="text-lg flex items-center gap-2"><User className="h-5 w-5 text-emerald-600" /> Assigned Operator</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2"><User className="h-4 w-4 text-gray-400" /><span>{operator.name}</span></div>
              {operator.phone && <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-gray-400" /><span>{operator.phone}</span></div>}
            </CardContent>
          </Card>
        )}

        {/* Fee & Payment */}
        <Card>
          <CardHeader><CardTitle className="text-lg flex items-center gap-2"><CreditCard className="h-5 w-5 text-emerald-600" /> Fee & Payment</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between"><span className="text-gray-500">Estimated Fee</span><span className="font-medium">{formatCurrency(request.estimatedFee)}</span></div>
            {request.finalFee != null && <div className="flex justify-between"><span className="text-gray-500">Final Fee</span><span className="font-bold text-lg">{formatCurrency(request.finalFee)}</span></div>}
            <div className="flex justify-between items-center"><span className="text-gray-500">Payment Status</span><Badge className={statusColors[request.paymentStatus] || ""}>{request.paymentStatus}</Badge></div>
          </CardContent>
        </Card>
      </div>

      {/* Collection Notes */}
      {request.collectionNotes && (
        <Card>
          <CardHeader><CardTitle className="text-lg flex items-center gap-2"><FileText className="h-5 w-5 text-emerald-600" /> Collection Notes</CardTitle></CardHeader>
          <CardContent><p className="text-gray-700">{request.collectionNotes}</p></CardContent>
        </Card>
      )}

      {/* Recycling Summary */}
      {request.recyclingInfo && request.recyclingInfo.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Recycle className="h-5 w-5 text-emerald-600" /> Recycling Summary</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Category</TableHead>
                  <TableHead>Collected</TableHead>
                  <TableHead>Recyclable</TableHead>
                  <TableHead>Non-Recyclable</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {request.recyclingInfo.map((ri, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-medium">{ri.categoryName}</TableCell>
                    <TableCell>{ri.actualWeight} kg</TableCell>
                    <TableCell className="text-emerald-600">{ri.recyclableWeight} kg</TableCell>
                    <TableCell className="text-red-600">{ri.nonRecyclableWeight} kg</TableCell>
                    <TableCell><Badge className={ri.status === "PROCESSED" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}>{ri.status}</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3">
        {request.status === "AWAITING_PAYMENT" && request.paymentStatus !== "PAID" && (
          <Button onClick={handlePay} disabled={paying} className="bg-emerald-600 hover:bg-emerald-700 gap-2">
            <CreditCard className="h-4 w-4" /> {paying ? "Processing..." : "Pay Now"}
          </Button>
        )}
        {["REQUESTED", "APPROVED", "SCHEDULED"].includes(request.status) && (
          <Button variant="destructive" onClick={handleCancel} className="gap-2">
            <XCircle className="h-4 w-4" /> Cancel Request
          </Button>
        )}
      </div>
    </div>
  );
}
