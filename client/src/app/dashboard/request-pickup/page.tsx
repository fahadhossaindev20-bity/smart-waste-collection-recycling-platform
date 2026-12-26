"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { Category, Area } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Loader2,
  Trash2,
  X,
} from "lucide-react";

interface SelectedCategory {
  categoryId: string;
  name: string;
  image: string;
  pricePerKg: number;
  estimatedWeight: number;
  description: string;
  image_url: string;
}

const TIME_SLOTS = [
  "Morning (8:00 AM - 12:00 PM)",
  "Afternoon (12:00 PM - 4:00 PM)",
  "Evening (4:00 PM - 8:00 PM)",
];

const STEPS = [
  "Select Categories",
  "Enter Quantities",
  "Pickup Info",
  "Review",
  "Submit",
];

export default function RequestPickupPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [requestNumber, setRequestNumber] = useState("");

  // Step 1 state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Step 2 state
  const [itemDetails, setItemDetails] = useState<
    Record<
      string,
      { estimatedWeight: number; description: string; image: string }
    >
  >({});

  // Upload state
  const [uploading, setUploading] = useState<Record<string, boolean>>({});

  const handleImageUpload = async (catId: string, file: File) => {
    setUploading((prev) => ({ ...prev, [catId]: true }));
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      updateItemDetail(catId, "image", res.data.url);
    } catch (error: any) {
      alert(error.response?.data?.error || "Image upload failed");
    } finally {
      setUploading((prev) => ({ ...prev, [catId]: false }));
    }
  };

  // Step 3 state
  const [pickupAddress, setPickupAddress] = useState("");
  const [areaId, setAreaId] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTimeSlot, setPreferredTimeSlot] = useState("");
  const [additionalInstructions, setAdditionalInstructions] = useState("");

  useEffect(() => {
    Promise.all([api.get("/categories/active"), api.get("/areas/active")])
      .then(([catRes, areaRes]) => {
        setCategories(catRes.data);
        setAreas(areaRes.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const toggleCategory = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        setItemDetails((old) => {
          const copy = { ...old };
          delete copy[id];
          return copy;
        });
      } else {
        next.add(id);
        setItemDetails((old) => ({
          ...old,
          [id]: { estimatedWeight: 1, description: "", image: "" },
        }));
      }
      return next;
    });
  };

  const updateItemDetail = (
    id: string,
    field: string,
    value: string | number
  ) => {
    setItemDetails((old) => ({
      ...old,
      [id]: { ...old[id], [field]: value },
    }));
  };

  const selectedCategories = categories.filter((c) => selectedIds.has(c._id));

  const estimatedFee = selectedCategories.reduce((sum, cat) => {
    const detail = itemDetails[cat._id];
    return sum + (detail?.estimatedWeight || 0) * cat.pricePerKg;
  }, 0);

  const canNext = () => {
    switch (step) {
      case 0:
        return selectedIds.size > 0;
      case 1:
        return selectedCategories.every(
          (c) => (itemDetails[c._id]?.estimatedWeight || 0) > 0
        );
      case 2:
        return pickupAddress && areaId && preferredDate && preferredTimeSlot;
      default:
        return true;
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const wasteItems = selectedCategories.map((cat) => ({
        categoryId: cat._id,
        estimatedWeight: itemDetails[cat._id]?.estimatedWeight || 0,
        description: itemDetails[cat._id]?.description || "",
        image: itemDetails[cat._id]?.image || "",
      }));

      const res = await api.post("/requests", {
        wasteItems,
        pickupAddress,
        areaId,
        preferredDate,
        preferredTimeSlot,
        additionalInstructions,
      });

      setRequestNumber(res.data.request.requestNumber);
      setSubmitted(true);
      setStep(4);
    } catch (error: any) {
      alert(error.response?.data?.error || "Failed to submit request");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Step indicator */}
      <div className="flex items-center justify-between">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                  i < step
                    ? "bg-emerald-600 text-white"
                    : i === step
                      ? "bg-emerald-100 text-emerald-700 ring-2 ring-emerald-600"
                      : "bg-gray-100 text-gray-400"
                }`}
              >
                {i < step ? <CheckCircle2 className="h-5 w-5" /> : i + 1}
              </div>
              <span className="hidden sm:block text-xs mt-1 text-gray-500">
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={`hidden sm:block w-12 md:w-20 h-0.5 mx-1 ${
                  i < step ? "bg-emerald-500" : "bg-gray-200"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step 1: Select Categories */}
      {step === 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Select Waste Categories</CardTitle>
            <p className="text-sm text-gray-500">
              Choose one or more waste categories for collection
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  onClick={() => toggleCategory(cat._id)}
                  className={`text-left p-4 rounded-xl border-2 transition-all ${
                    selectedIds.has(cat._id)
                      ? "border-emerald-500 bg-emerald-50 shadow-md"
                      : "border-gray-200 hover:border-gray-300 hover:shadow-sm"
                  }`}
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-28 object-cover rounded-lg mb-3"
                  />
                  <h3 className="font-semibold text-sm">{cat.name}</h3>
                  <p className="text-xs text-gray-500 line-clamp-2 mt-1">
                    {cat.description}
                  </p>
                  <Badge variant="outline" className="mt-2 text-emerald-700">
                    {formatCurrency(cat.pricePerKg)}/kg
                  </Badge>
                </button>
              ))}
            </div>
            {categories.length === 0 && (
              <p className="text-center text-gray-500 py-8">
                No active categories available.
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Step 2: Enter Quantities */}
      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Enter Estimated Quantities</CardTitle>
            <p className="text-sm text-gray-500">
              Provide weight estimates for each selected category
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            {selectedCategories.map((cat) => (
              <div
                key={cat._id}
                className="p-4 border rounded-xl space-y-3 bg-gray-50"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="w-10 h-10 rounded-lg object-cover"
                    />
                    <div>
                      <h4 className="font-medium">{cat.name}</h4>
                      <p className="text-xs text-gray-500">
                        {formatCurrency(cat.pricePerKg)}/kg
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => toggleCategory(cat._id)}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <Label>Estimated Weight (kg) *</Label>
                    <Input
                      type="number"
                      min="0.1"
                      step="0.1"
                      value={itemDetails[cat._id]?.estimatedWeight || ""}
                      onChange={(e) =>
                        updateItemDetail(
                          cat._id,
                          "estimatedWeight",
                          parseFloat(e.target.value) || 0
                        )
                      }
                    />
                  </div>
                  <div>
                    <Label>Waste Image (optional)</Label>
                    {itemDetails[cat._id]?.image ? (
                      <div className="relative w-full h-24 mt-1 rounded-lg overflow-hidden border">
                        <img
                          src={itemDetails[cat._id].image}
                          alt="Uploaded waste"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => updateItemDetail(cat._id, "image", "")}
                          className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ) : (
                      <label className="flex items-center gap-2 mt-1 px-3 py-2 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-emerald-400 hover:bg-emerald-50 transition-colors">
                        {uploading[cat._id] ? (
                          <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
                        ) : (
                          <ImagePlus className="h-4 w-4 text-gray-400" />
                        )}
                        <span className="text-sm text-gray-500">
                          {uploading[cat._id] ? "Uploading..." : "Upload image"}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleImageUpload(cat._id, file);
                          }}
                          disabled={uploading[cat._id]}
                        />
                      </label>
                    )}
                  </div>
                </div>
                <div>
                  <Label>Description (optional)</Label>
                  <Textarea
                    rows={2}
                    placeholder="Describe the waste..."
                    value={itemDetails[cat._id]?.description || ""}
                    onChange={(e) =>
                      updateItemDetail(cat._id, "description", e.target.value)
                    }
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Step 3: Pickup Info */}
      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>Pickup Information</CardTitle>
            <p className="text-sm text-gray-500">
              Provide your pickup address and preferred schedule
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Pickup Address *</Label>
              <Textarea
                rows={2}
                placeholder="Enter your full address..."
                value={pickupAddress}
                onChange={(e) => setPickupAddress(e.target.value)}
              />
            </div>
            <div>
              <Label>City / Area *</Label>
              <Select value={areaId} onValueChange={(v) => setAreaId(v ?? "")}>
                <SelectTrigger>
                  <SelectValue placeholder="Select your area" />
                </SelectTrigger>
                <SelectContent>
                  {areas.map((area) => (
                    <SelectItem key={area._id} value={area._id}>
                      {area.name} - {area.city}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Preferred Pickup Date *</Label>
                <Input
                  type="date"
                  min={new Date().toISOString().split("T")[0]}
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                />
              </div>
              <div>
                <Label>Preferred Time Slot *</Label>
                <Select
                  value={preferredTimeSlot}
                  onValueChange={(v) => setPreferredTimeSlot(v ?? "")}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select time" />
                  </SelectTrigger>
                  <SelectContent>
                    {TIME_SLOTS.map((slot) => (
                      <SelectItem key={slot} value={slot}>
                        {slot}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Additional Instructions (optional)</Label>
              <Textarea
                rows={3}
                placeholder="Any special instructions for the collection team..."
                value={additionalInstructions}
                onChange={(e) => setAdditionalInstructions(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 4: Review */}
      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle>Review Your Request</CardTitle>
            <p className="text-sm text-gray-500">
              Please review before submitting
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="font-semibold mb-3">Selected Categories</h3>
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left p-3">Category</th>
                      <th className="text-left p-3">Weight (kg)</th>
                      <th className="text-left p-3">Price/kg</th>
                      <th className="text-right p-3">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedCategories.map((cat) => {
                      const detail = itemDetails[cat._id];
                      const sub = (detail?.estimatedWeight || 0) * cat.pricePerKg;
                      return (
                        <tr key={cat._id} className="border-t">
                          <td className="p-3 font-medium">{cat.name}</td>
                          <td className="p-3">
                            {detail?.estimatedWeight || 0}
                          </td>
                          <td className="p-3">
                            {formatCurrency(cat.pricePerKg)}
                          </td>
                          <td className="p-3 text-right font-medium">
                            {formatCurrency(sub)}
                          </td>
                        </tr>
                      );
                    })}
                    <tr className="border-t bg-emerald-50">
                      <td colSpan={3} className="p-3 font-bold">
                        Estimated Total
                      </td>
                      <td className="p-3 text-right font-bold text-emerald-700">
                        {formatCurrency(estimatedFee)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Pickup Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <span className="text-gray-500">Address:</span>
                  <p className="font-medium">{pickupAddress}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <span className="text-gray-500">Area:</span>
                  <p className="font-medium">
                    {areas.find((a) => a._id === areaId)?.name} -{" "}
                    {areas.find((a) => a._id === areaId)?.city}
                  </p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <span className="text-gray-500">Date:</span>
                  <p className="font-medium">{preferredDate}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <span className="text-gray-500">Time:</span>
                  <p className="font-medium">{preferredTimeSlot}</p>
                </div>
              </div>
              {additionalInstructions && (
                <div className="bg-gray-50 p-3 rounded-lg mt-3">
                  <span className="text-gray-500 text-sm">Instructions:</span>
                  <p className="text-sm">{additionalInstructions}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 5: Submitted */}
      {step === 4 && submitted && (
        <Card>
          <CardContent className="pt-10 pb-10 text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center">
              <CheckCircle2 className="h-10 w-10 text-emerald-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800">
              Request Submitted!
            </h2>
            <p className="text-gray-500">
              Your request number is{" "}
              <span className="font-mono font-bold text-emerald-700">
                {requestNumber}
              </span>
            </p>
            <p className="text-sm text-gray-400">
              You will be notified when an admin reviews your request.
            </p>
            <div className="flex justify-center gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => router.push("/dashboard/requests")}
              >
                View My Requests
              </Button>
              <Button
                className="bg-emerald-600 hover:bg-emerald-700"
                onClick={() => router.push("/dashboard")}
              >
                Go to Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Navigation buttons */}
      {!submitted && (
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={() => setStep((s) => s - 1)}
            disabled={step === 0}
          >
            <ChevronLeft className="h-4 w-4 mr-1" /> Previous
          </Button>
          {step < 3 ? (
            <Button
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={() => setStep((s) => s + 1)}
              disabled={!canNext()}
            >
              Next <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          ) : (
            step === 3 && (
              <Button
                className="bg-emerald-600 hover:bg-emerald-700"
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting && (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                )}
                Submit Request
              </Button>
            )
          )}
        </div>
      )}
    </div>
  );
}
