"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import api from "@/lib/api";
import { statusColors, formatDate, formatCurrency } from "@/lib/utils";
import { CollectionRequest } from "@/types";
import {
  ArrowLeft,
  User as UserIcon,
  MapPin,
  CalendarDays,
  Package,
  DollarSign,
  Recycle,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";

const TIME_SLOTS = [
  "08:00 - 10:00",
  "10:00 - 12:00",
  "12:00 - 14:00",
  "14:00 - 16:00",
  "16:00 - 18:00",
];

export default function OperatorRequestDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [request, setRequest] = useState<CollectionRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Schedule state
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTimeSlot, setScheduledTimeSlot] = useState("");

  // Collection state
  const [actualWeights, setActualWeights] = useState<Record<string, number>>({});
  const [collectionProofImage, setCollectionProofImage] = useState("");
  const [collectionNotes, setCollectionNotes] = useState("");

  // Recycling state
  const [recyclingData, setRecyclingData] = useState<Record<string, { recyclableWeight: number; nonRecyclableWeight: number; recyclingCenter: string; processingNotes: string }>>({});

  const fetchRequest = () => {
    setLoading(true);
    api
      .get(`/requests/operator/${id}`)
      .then((r) => {
        setRequest(r.data);
        // Initialize actual weights
        const weights: Record<string, number> = {};
        r.data.wasteItems.forEach((w: any) => {
          weights[w.category] = w.actualWeight || w.estimatedWeight;
        });
        setActualWeights(weights);
        // Initialize recycling data
        const rd: Record<string, any> = {};
        (r.data.recyclingInfo || []).forEach((ri: any) => {
          rd[ri.category] = {
            recyclableWeight: ri.recyclableWeight || 0,
            nonRecyclableWeight: ri.nonRecyclableWeight || 0,
            recyclingCenter: ri.recyclingCenter || "",
            processingNotes: ri.processingNotes || "",
          };
        });
        setRecyclingData(rd);
      })
      .catch(() => toast.error("Failed to load request"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchRequest();
  }, [id]);

  const handleSchedule = async () => {
    if (!scheduledDate || !scheduledTimeSlot) {
      toast.error("Please select a date and time slot");
      return;
    }
    setSubmitting(true);
    try {
      await api.patch(`/requests/operator/${id}/schedule`, { scheduledDate, scheduledTimeSlot });
      toast.success("Pickup scheduled successfully");
      fetchRequest();
    } catch (e: any) {
      toast.error(e.response?.data?.error || "Failed to schedule");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCollect = async () => {
    const payload = {
      actualWeights: Object.entries(actualWeights).map(([categoryId, actualWeight]) => ({ categoryId, actualWeight })),
      collectionProofImage: collectionProofImage || undefined,
      collectionNotes: collectionNotes || undefined,
    };
    setSubmitting(true);
    try {
      await api.patch(`/requests/operator/${id}/collect`, payload);
      toast.success("Collection recorded successfully");
      fetchRequest();
    } catch (e: any) {
      toast.error(e.response?.data?.error || "Failed to record collection");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecycling = async () => {
    const payload = {
      recyclingData: Object.entries(recyclingData).map(([categoryId, d]) => ({
        categoryId,
        recyclableWeight: d.recyclableWeight,
        nonRecyclableWeight: d.nonRecyclableWeight,
        recyclingCenter: d.recyclingCenter || undefined,
        processingNotes: d.processingNotes || undefined,
      })),
    };
    setSubmitting(true);
    try {
      const res = await api.patch(`/requests/operator/${id}/recycling`, payload);
      toast.success(res.data.message);
      fetchRequest();
    } catch (e: any) {
      toast.error(e.response?.data?.error || "Failed to save recycling data");
    } finally {
      setSubmitting(false);
    }
  };

  const handleComplete = async () => {
    setSubmitting(true);
    try {
      await api.patch(`/requests/operator/${id}/complete`);
      toast.success("Request marked as completed!");
      fetchRequest();
    } catch (e: any) {
      toast.error(e.response?.data?.error || "Failed to complete");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full rounded-xl" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  if (!request) {
    return <p className="text-center py-12 text-muted-foreground">Request not found.</p>;
  }

  const customer = typeof request.customer === "object" ? request.customer : null;
  const allRecyclingProcessed = request.recyclingInfo?.length > 0 && request.recyclingInfo.every((ri) => ri.status === "PROCESSED");

  return (
    <div className="space-y-6 max-w-4xl">
      <Button variant="ghost" className="gap-2" onClick={() => router.push("/operator/requests")}>
        <ArrowLeft className="h-4 w-4" /> Back to Requests
      </Button>

      {/* Header */}
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-2xl font-bold">{request.requestNumber}</h2>
        <Badge className={statusColors[request.status]}>{request.status.replace(/_/g, " ")}</Badge>
        <Badge variant="outline">{request.paymentStatus}</Badge>
      </div>

      {/* Request Info */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <UserIcon className="h-5 w-5 text-indigo-600" /> Customer & Pickup Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {customer && (
            <div className="grid gap-2 sm:grid-cols-3">
              <div><span className="text-muted-foreground">Name:</span> {customer.name}</div>
              <div><span className="text-muted-foreground">Email:</span> {customer.email}</div>
              <div><span className="text-muted-foreground">Phone:</span> {customer.phone || "—"}</div>
            </div>
          )}
          <Separator />
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 text-muted-foreground" />{request.pickupAddress}</div>
            <div className="flex items-start gap-2"><CalendarDays className="mt-0.5 h-4 w-4 text-muted-foreground" />Preferred: {formatDate(request.preferredDate)} {request.preferredTimeSlot}</div>
          </div>
          {request.additionalInstructions && (
            <div><span className="text-muted-foreground">Instructions:</span> {request.additionalInstructions}</div>
          )}
        </CardContent>
      </Card>

      {/* Waste Categories */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Package className="h-5 w-5 text-indigo-600" /> Waste Categories
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {request.wasteItems.map((item, i) => (
              <div key={i} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3">
                <div>
                  <p className="font-medium">{item.categoryName}</p>
                  <p className="text-sm text-muted-foreground">Est: {item.estimatedWeight} kg &middot; {formatCurrency(item.pricePerKg)}/kg</p>
                  {item.description && <p className="text-sm text-muted-foreground">{item.description}</p>}
                </div>
                {item.actualWeight != null && (
                  <Badge variant="outline">Actual: {item.actualWeight} kg</Badge>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Schedule Section */}
      {request.status === "APPROVED" && (
        <Card className="shadow-sm border-indigo-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarDays className="h-5 w-5 text-indigo-600" /> Schedule Pickup
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Pickup Date</Label>
                <Input type="date" value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)} min={new Date().toISOString().split("T")[0]} />
              </div>
              <div>
                <Label>Time Slot</Label>
                <Select value={scheduledTimeSlot} onValueChange={(v) => setScheduledTimeSlot(v ?? "")}>
                  <SelectTrigger><SelectValue placeholder="Select time" /></SelectTrigger>
                  <SelectContent>
                    {TIME_SLOTS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button onClick={handleSchedule} disabled={submitting} className="bg-indigo-600 hover:bg-indigo-700">
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Confirm Schedule
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Scheduled info */}
      {request.scheduledDate && (
        <Card className="shadow-sm">
          <CardContent className="flex items-center gap-3 p-4">
            <CalendarDays className="h-5 w-5 text-purple-600" />
            <div>
              <p className="font-medium">Scheduled Pickup</p>
              <p className="text-sm text-muted-foreground">{formatDate(request.scheduledDate)} &middot; {request.scheduledTimeSlot}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Collection Section */}
      {request.status === "SCHEDULED" && (
        <Card className="shadow-sm border-amber-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Package className="h-5 w-5 text-amber-600" /> Record Waste Collection
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">Record the actual weight for each waste category after collection.</p>
            {request.wasteItems.map((item) => (
              <div key={item.category} className="flex flex-wrap items-center gap-3 rounded-lg border p-3">
                <div className="flex-1 min-w-[150px]">
                  <p className="font-medium">{item.categoryName}</p>
                  <p className="text-xs text-muted-foreground">Estimated: {item.estimatedWeight} kg</p>
                </div>
                <div className="w-36">
                  <Label className="text-xs">Actual Weight (kg)</Label>
                  <Input
                    type="number"
                    min={0}
                    step={0.1}
                    value={actualWeights[item.category] ?? ""}
                    onChange={(e) => setActualWeights({ ...actualWeights, [item.category]: parseFloat(e.target.value) || 0 })}
                  />
                </div>
              </div>
            ))}
            <div>
              <Label>Collection Proof Image URL (optional)</Label>
              <Input value={collectionProofImage} onChange={(e) => setCollectionProofImage(e.target.value)} placeholder="https://..." />
            </div>
            <div>
              <Label>Collection Notes (optional)</Label>
              <Textarea value={collectionNotes} onChange={(e) => setCollectionNotes(e.target.value)} placeholder="Notes about the collection..." />
            </div>
            <Button onClick={handleCollect} disabled={submitting} className="bg-amber-600 hover:bg-amber-700">
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Record Collection
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Final Fee */}
      {(request.status === "AWAITING_PAYMENT" || request.status === "PAID" || request.status === "COMPLETED") && request.finalFee != null && (
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <DollarSign className="h-5 w-5 text-green-600" /> Final Collection Fee
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              {request.wasteItems.map((item, i) => (
                <div key={i} className="flex justify-between">
                  <span>{item.categoryName}: {item.actualWeight ?? 0} kg &times; {formatCurrency(item.pricePerKg)}/kg</span>
                  <span className="font-medium">{formatCurrency((item.actualWeight ?? 0) * item.pricePerKg)}</span>
                </div>
              ))}
              <Separator />
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>{formatCurrency(request.finalFee)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recycling Section */}
      {request.status === "PAID" && (
        <Card className="shadow-sm border-green-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Recycle className="h-5 w-5 text-green-600" /> Waste Sorting & Recycling
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">Record how the collected waste was processed for each category.</p>
            {(request.recyclingInfo || []).map((ri) => {
              const data = recyclingData[ri.category] || { recyclableWeight: 0, nonRecyclableWeight: 0, recyclingCenter: "", processingNotes: "" };
              const isProcessed = ri.status === "PROCESSED";
              return (
                <div key={ri.category} className={`rounded-lg border p-4 space-y-3 ${isProcessed ? "bg-green-50 border-green-200" : ""}`}>
                  <div className="flex items-center justify-between">
                    <p className="font-medium">{ri.categoryName} — Actual: {ri.actualWeight} kg</p>
                    <Badge className={isProcessed ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}>{ri.status}</Badge>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <Label className="text-xs">Recyclable Weight (kg)</Label>
                      <Input
                        type="number"
                        min={0}
                        step={0.1}
                        value={data.recyclableWeight}
                        disabled={isProcessed}
                        onChange={(e) => setRecyclingData({ ...recyclingData, [ri.category]: { ...data, recyclableWeight: parseFloat(e.target.value) || 0 } })}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Non-Recyclable Weight (kg)</Label>
                      <Input
                        type="number"
                        min={0}
                        step={0.1}
                        value={data.nonRecyclableWeight}
                        disabled={isProcessed}
                        onChange={(e) => setRecyclingData({ ...recyclingData, [ri.category]: { ...data, nonRecyclableWeight: parseFloat(e.target.value) || 0 } })}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Recycling Center (optional)</Label>
                      <Input
                        value={data.recyclingCenter}
                        disabled={isProcessed}
                        onChange={(e) => setRecyclingData({ ...recyclingData, [ri.category]: { ...data, recyclingCenter: e.target.value } })}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Processing Notes</Label>
                      <Input
                        value={data.processingNotes}
                        disabled={isProcessed}
                        onChange={(e) => setRecyclingData({ ...recyclingData, [ri.category]: { ...data, processingNotes: e.target.value } })}
                      />
                    </div>
                  </div>
                  {!isProcessed && data.recyclableWeight + data.nonRecyclableWeight !== ri.actualWeight && data.recyclableWeight + data.nonRecyclableWeight > 0 && (
                    <p className="text-xs text-red-500">Recyclable + Non-recyclable must equal {ri.actualWeight} kg</p>
                  )}
                </div>
              );
            })}
            <Button onClick={handleRecycling} disabled={submitting} className="bg-green-600 hover:bg-green-700">
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Save Recycling Data
            </Button>

            {allRecyclingProcessed && (
              <>
                <Separator />
                <Button onClick={handleComplete} disabled={submitting} className="w-full bg-indigo-600 hover:bg-indigo-700 gap-2" size="lg">
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-5 w-5" />}
                  Mark as Completed
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Completed recycling summary */}
      {request.status === "COMPLETED" && request.recyclingInfo?.length > 0 && (
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Recycle className="h-5 w-5 text-green-600" /> Recycling Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              {request.recyclingInfo.map((ri, i) => (
                <div key={i} className="flex flex-wrap justify-between gap-2 rounded-lg border p-3">
                  <span className="font-medium">{ri.categoryName}</span>
                  <div className="flex gap-4">
                    <span className="text-green-600">Recyclable: {ri.recyclableWeight} kg</span>
                    <span className="text-red-600">Non-recyclable: {ri.nonRecyclableWeight} kg</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
