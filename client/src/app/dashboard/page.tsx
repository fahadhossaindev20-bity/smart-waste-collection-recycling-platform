"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import { formatCurrency, formatDate, statusColors } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  FileText,
  Clock,
  CalendarCheck,
  CheckCircle2,
  Weight,
  DollarSign,
} from "lucide-react";

interface Stats {
  totalRequests: number;
  pendingRequests: number;
  scheduledPickups: number;
  completedCollections: number;
  totalWasteCollected: number;
}

interface DashboardData {
  stats: Stats;
  totalAmountPaid: number;
  recentRequests: any[];
  statusCounts: { _id: string; count: number }[];
}

export default function CustomerDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/dashboard/customer")
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  const stats = data?.stats || {
    totalRequests: 0,
    pendingRequests: 0,
    scheduledPickups: 0,
    completedCollections: 0,
    totalWasteCollected: 0,
  };

  const cards = [
    {
      title: "Total Requests",
      value: stats.totalRequests,
      icon: FileText,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Pending",
      value: stats.pendingRequests,
      icon: Clock,
      color: "text-orange-600",
      bg: "bg-orange-50",
    },
    {
      title: "Scheduled Pickups",
      value: stats.scheduledPickups,
      icon: CalendarCheck,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
    {
      title: "Completed",
      value: stats.completedCollections,
      icon: CheckCircle2,
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      title: "Waste Collected",
      value: `${stats.totalWasteCollected.toFixed(1)} kg`,
      icon: Weight,
      color: "text-teal-600",
      bg: "bg-teal-50",
    },
    {
      title: "Total Paid",
      value: formatCurrency(data?.totalAmountPaid || 0),
      icon: DollarSign,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => (
          <Card key={card.title} className="shadow-sm">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.title}</p>
                  <p className="text-2xl font-bold mt-1">{card.value}</p>
                </div>
                <div className={`${card.bg} p-3 rounded-xl`}>
                  <card.icon className={`h-6 w-6 ${card.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Status Overview */}
      {data?.statusCounts && data.statusCounts.length > 0 && (
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Request Status Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {data.statusCounts.map((s) => (
                <div
                  key={s._id}
                  className="flex items-center gap-2 bg-gray-50 rounded-lg px-4 py-2"
                >
                  <Badge className={statusColors[s._id] || "bg-gray-100"}>
                    {s._id}
                  </Badge>
                  <span className="font-semibold">{s.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent requests */}
      <Card className="shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Recent Requests</CardTitle>
          <Link
            href="/dashboard/requests"
            className="text-sm text-emerald-600 hover:underline"
          >
            View All
          </Link>
        </CardHeader>
        <CardContent>
          {data?.recentRequests && data.recentRequests.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-gray-500">
                    <th className="pb-3 pr-4">Request #</th>
                    <th className="pb-3 pr-4">Status</th>
                    <th className="pb-3 pr-4">Fee</th>
                    <th className="pb-3">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentRequests.map((req: any) => (
                    <tr key={req._id} className="border-b last:border-0">
                      <td className="py-3 pr-4">
                        <Link
                          href={`/dashboard/requests/${req._id}`}
                          className="text-emerald-600 hover:underline font-medium"
                        >
                          {req.requestNumber}
                        </Link>
                      </td>
                      <td className="py-3 pr-4">
                        <Badge className={statusColors[req.status]}>
                          {req.status}
                        </Badge>
                      </td>
                      <td className="py-3 pr-4">
                        {formatCurrency(req.finalFee || req.estimatedFee)}
                      </td>
                      <td className="py-3 text-gray-500">
                        {formatDate(req.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              No requests yet.{" "}
              <Link
                href="/dashboard/request-pickup"
                className="text-emerald-600 hover:underline"
              >
                Create your first request
              </Link>
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
