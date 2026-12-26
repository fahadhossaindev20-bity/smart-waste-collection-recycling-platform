"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import api from "@/lib/api";
import {
  ClipboardList,
  ClipboardCheck,
  CalendarClock,
  Truck,
  CheckCircle2,
  Weight,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const PIE_COLORS = ["#6366f1", "#22c55e", "#f59e0b", "#ef4444", "#3b82f6", "#8b5cf6", "#ec4899"];

export default function OperatorDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/dashboard/operator")
      .then((r) => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    );
  }

  const stats = data?.stats || {};
  const cards = [
    { title: "Total Assigned", value: stats.totalAssigned ?? 0, icon: ClipboardList, color: "text-indigo-600 bg-indigo-50" },
    { title: "New Assigned", value: stats.newAssigned ?? 0, icon: ClipboardCheck, color: "text-blue-600 bg-blue-50" },
    { title: "Scheduled Pickups", value: stats.scheduledPickups ?? 0, icon: CalendarClock, color: "text-purple-600 bg-purple-50" },
    { title: "Collected", value: stats.collected ?? 0, icon: Truck, color: "text-amber-600 bg-amber-50" },
    { title: "Completed", value: stats.completed ?? 0, icon: CheckCircle2, color: "text-green-600 bg-green-50" },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Dashboard Overview</h2>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((c) => (
          <Card key={c.title} className="shadow-sm">
            <CardContent className="flex items-center gap-4 p-5">
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${c.color}`}>
                <c.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{c.title}</p>
                <p className="text-2xl font-bold">{c.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Total collected weight card */}
      <Card className="shadow-sm">
        <CardContent className="flex items-center gap-4 p-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl text-teal-600 bg-teal-50">
            <Weight className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Total Collected Weight</p>
            <p className="text-2xl font-bold">{(stats.totalCollectedWeight ?? 0).toFixed(1)} kg</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Monthly collection statistics */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Monthly Collection Statistics</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {data?.monthlyStats?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.monthlyStats}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="_id" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#6366f1" name="Collections" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="totalWeight" fill="#22c55e" name="Weight (kg)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">No data yet</div>
            )}
          </CardContent>
        </Card>

        {/* Waste category distribution */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Waste Category Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {data?.categoryDistribution?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.categoryDistribution}
                    dataKey="totalWeight"
                    nameKey="_id"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    label={({ _id, percent }: any) => `${_id} ${(percent * 100).toFixed(0)}%`}
                  >
                    {data.categoryDistribution.map((_: any, i: number) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: any) => `${Number(v).toFixed(1)} kg`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">No data yet</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
