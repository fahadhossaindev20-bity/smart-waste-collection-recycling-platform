"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
import { Eye, ChevronLeft, ChevronRight } from "lucide-react";

const STATUSES = ["ALL", "APPROVED", "SCHEDULED", "COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED"];

export default function OperatorRequestsPage() {
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchRequests = () => {
    setLoading(true);
    const params: any = { page, limit: 10, sort: "-createdAt" };
    if (status !== "ALL") params.status = status;
    api
      .get("/requests/operator/assigned", { params })
      .then((r) => {
        setRequests(r.data.requests);
        setTotalPages(r.data.pages);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchRequests();
  }, [status, page]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-bold text-gray-800">My Assigned Requests</h2>
        <Select value={status} onValueChange={(v) => { setStatus(v ?? "ALL"); setPage(1); }}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>{s === "ALL" ? "All Statuses" : s.replace(/_/g, " ")}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Requests</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : requests.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">No assigned requests found.</p>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Request #</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead className="hidden md:table-cell">Pickup Address</TableHead>
                      <TableHead className="hidden lg:table-cell">Preferred Date</TableHead>
                      <TableHead className="hidden lg:table-cell">Categories</TableHead>
                      <TableHead className="hidden md:table-cell">Est. Weight</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {requests.map((r) => {
                      const customer = typeof r.customer === "object" ? r.customer : null;
                      const totalWeight = r.wasteItems.reduce((s, w) => s + w.estimatedWeight, 0);
                      return (
                        <TableRow key={r._id}>
                          <TableCell className="font-medium">{r.requestNumber}</TableCell>
                          <TableCell>{customer?.name ?? "—"}</TableCell>
                          <TableCell className="hidden md:table-cell max-w-[180px] truncate">{r.pickupAddress}</TableCell>
                          <TableCell className="hidden lg:table-cell">{formatDate(r.preferredDate)}</TableCell>
                          <TableCell className="hidden lg:table-cell">
                            {r.wasteItems.map((w) => w.categoryName).join(", ")}
                          </TableCell>
                          <TableCell className="hidden md:table-cell">{totalWeight} kg</TableCell>
                          <TableCell>
                            <Badge className={statusColors[r.status] ?? ""}>{r.status.replace(/_/g, " ")}</Badge>
                          </TableCell>
                          <TableCell>
                            <Link href={`/operator/requests/${r._id}`}>
                              <Button size="sm" variant="outline" className="gap-1">
                                <Eye className="h-4 w-4" /> Manage
                              </Button>
                            </Link>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {totalPages > 1 && (
                <div className="mt-4 flex items-center justify-center gap-2">
                  <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-muted-foreground">Page {page} of {totalPages}</span>
                  <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
