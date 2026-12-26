"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import api from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import {
  Users,
  UserCog,
  ClipboardList,
  Clock,
  Calendar,
  CheckCircle2,
  Weight,
  Recycle,
  DollarSign,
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
  AreaChart,
  Area,
  Legend,
} from "recharts";

const COLORS = ["#e11d48", "#f43f5e", "#fb7185", "#fda4af", "#fecdd3", "#881337", "#be123c", "#9f1239"];

export default function AdminDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/dashboard/admin")
      .then((r) => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 9 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-72 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) return <p className="text-gray-500">Failed to load dashboard data.</p>;

  const cards = [
    { label: "Total Customers", value: data.totalCustomers, icon: Users, color: "text-blue-600 bg-blue-50" },
    { label: "Total Operators", value: data.totalOperators, icon: UserCog, color: "text-indigo-600 bg-indigo-50" },
    { label: "Total Requests", value: data.stats?.totalRequests ?? 0, icon: ClipboardList, color: "text-purple-600 bg-purple-50" },
    { label: "Pending Requests", value: data.stats?.pending ?? 0, icon: Clock, color: "text-orange-600 bg-orange-50" },
    { label: "Scheduled Pickups", value: data.stats?.scheduled ?? 0, icon: Calendar, color: "text-cyan-600 bg-cyan-50" },
    { label: "Completed", value: data.stats?.completed ?? 0, icon: CheckCircle2, color: "text-green-600 bg-green-50" },
    { label: "Waste Collected", value: `${(data.stats?.totalWasteCollected ?? 0).toFixed(1)} kg`, icon: Weight, color: "text-amber-600 bg-amber-50" },
    { label: "Recycled Waste", value: `${(data.stats?.totalRecycledWaste ?? 0).toFixed(1)} kg`, icon: Recycle, color: "text-emerald-600 bg-emerald-50" },
    { label: "Total Revenue", value: formatCurrency(data.totalRevenue ?? 0), icon: DollarSign, color: "text-rose-600 bg-rose-50" },
  ];

  const monthlyReqData = (data.monthlyRequests || []).map((m: any) => ({ month: m._id, count: m.count }));
  const monthlyRevData = (data.monthlyRevenue || []).map((m: any) => ({ month: m._id, revenue: m.total }));
  const catData = (data.categoryDistribution || []).map((c: any) => ({ name: c._id, value: c.totalWeight }));
  const statusData = (data.statusDistribution || []).map((s: any) => ({ name: s._id, value: s.count }));
  const recycleData = [
    { name: "Recyclable", value: data.recyclingStats?.totalRecyclable ?? 0 },
    { name: "Non-Recyclable", value: data.recyclingStats?.totalNonRecyclable ?? 0 },
  ];

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.label} className="shadow-sm">
              <CardContent className="flex items-center gap-4 p-5">
                <div className={`p-3 rounded-xl ${c.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">{c.label}</p>
                  <p className="text-xl font-bold">{c.value}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Requests */}
        <Card className="shadow-sm">
          <CardHeader><CardTitle className="text-base">Monthly Collection Requests</CardTitle></CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyReqData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#e11d48" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Monthly Revenue */}
        <Card className="shadow-sm">
          <CardHeader><CardTitle className="text-base">Monthly Revenue</CardTitle></CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyRevData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                <Area type="monotone" dataKey="revenue" stroke="#e11d48" fill="#ffe4e6" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Category Distribution */}
        <Card className="shadow-sm">
          <CardHeader><CardTitle className="text-base">Waste Category Distribution</CardTitle></CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={catData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                  {catData.map((_: any, i: number) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recycled vs Non-Recycled */}
        <Card className="shadow-sm">
          <CardHeader><CardTitle className="text-base">Recycled vs Non-Recycled</CardTitle></CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={recycleData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                  <Cell fill="#16a34a" />
                  <Cell fill="#dc2626" />
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Status Distribution */}
        <Card className="shadow-sm lg:col-span-2">
          <CardHeader><CardTitle className="text-base">Request Status Distribution</CardTitle></CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
