"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import api from "@/lib/api";
import { statusColors, formatDate } from "@/lib/utils";
import { CollectionRequest } from "@/types";
import { Recycle, Eye, Leaf, Trash2 } from "lucide-react";

export default function OperatorRecyclingPage() {
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [totals, setTotals] = useState({ recyclable: 0, nonRecyclable: 0, total: 0 });

  useEffect(() => {
    api
      .get("/requests/operator/assigned", { params: { limit: 100, sort: "-updatedAt" } })
      .then((r) => {
        const all: CollectionRequest[] = r.data.requests || [];
        const withRecycling = all.filter(
          (req) => req.recyclingInfo && req.recyclingInfo.length > 0
        );
        setRequests(withRecycling);

        let recyclable = 0;
        let nonRecyclable = 0;
        withRecycling.forEach((req) => {
          req.recyclingInfo?.forEach((ri) => {
            recyclable += ri.recyclableWeight || 0;
            nonRecyclable += ri.nonRecyclableWeight || 0;
          });
        });
        setTotals({ recyclable, nonRecyclable, total: recyclable + nonRecyclable });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  const recyclingRate = totals.total > 0 ? ((totals.recyclable / totals.total) * 100).toFixed(1) : "0";

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Recycling Overview</h2>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="shadow-sm">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-600">
              <Leaf className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Recyclable Waste</p>
              <p className="text-2xl font-bold text-green-600">{totals.recyclable.toFixed(1)} kg</p>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Trash2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Non-Recyclable Waste</p>
              <p className="text-2xl font-bold text-red-600">{totals.nonRecyclable.toFixed(1)} kg</p>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Recycle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Recycling Rate</p>
              <p className="text-2xl font-bold text-indigo-600">{recyclingRate}%</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Requests with Recycling Data</CardTitle>
        </CardHeader>
        <CardContent>
          {requests.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">No recycling data recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Request #</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Categories</TableHead>
                    <TableHead className="hidden md:table-cell">Recyclable</TableHead>
                    <TableHead className="hidden md:table-cell">Non-Recyclable</TableHead>
                    <TableHead className="hidden lg:table-cell">Processing</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requests.map((req) => {
                    const recyclable = req.recyclingInfo?.reduce((s, ri) => s + (ri.recyclableWeight || 0), 0) ?? 0;
                    const nonRecyclable = req.recyclingInfo?.reduce((s, ri) => s + (ri.nonRecyclableWeight || 0), 0) ?? 0;
                    const allProcessed = req.recyclingInfo?.every((ri) => ri.status === "PROCESSED");
                    return (
                      <TableRow key={req._id}>
                        <TableCell className="font-medium">{req.requestNumber}</TableCell>
                        <TableCell>
                          <Badge className={statusColors[req.status]}>{req.status.replace(/_/g, " ")}</Badge>
                        </TableCell>
                        <TableCell>{req.recyclingInfo?.map((ri) => ri.categoryName).join(", ")}</TableCell>
                        <TableCell className="hidden md:table-cell text-green-600 font-medium">{recyclable.toFixed(1)} kg</TableCell>
                        <TableCell className="hidden md:table-cell text-red-600 font-medium">{nonRecyclable.toFixed(1)} kg</TableCell>
                        <TableCell className="hidden lg:table-cell">
                          <Badge className={allProcessed ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}>
                            {allProcessed ? "Processed" : "Pending"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Link href={`/operator/requests/${req._id}`}>
                            <Button size="sm" variant="outline" className="gap-1">
                              <Eye className="h-4 w-4" /> View
                            </Button>
                          </Link>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
