"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
  LayoutDashboard, Truck, FileText, CreditCard, UserCircle, LogOut, Menu, Bell, Recycle,
} from "lucide-react";
import api from "@/lib/api";

const sidebarLinks = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/request-pickup", label: "Request Pickup", icon: Truck },
  { href: "/dashboard/requests", label: "My Requests", icon: FileText },
  { href: "/dashboard/payments", label: "Payments", icon: CreditCard },
  { href: "/dashboard/profile", label: "Profile", icon: UserCircle },
];

function SidebarContent({ pathname, user, logout, onLinkClick }: { pathname: string; user: any; logout: () => void; onLinkClick?: () => void }) {
  return (
    <div className="flex flex-col h-full bg-emerald-900 text-white">
      <div className="flex items-center gap-2 px-6 py-5">
        <Recycle className="h-8 w-8 text-emerald-300" />
        <span className="text-xl font-bold tracking-tight">WasteWise</span>
      </div>
      <Separator className="bg-emerald-700" />
      <nav className="flex-1 px-3 py-4 space-y-1">
        {sidebarLinks.map((link) => {
          const isActive = pathname === link.href || (link.href !== "/dashboard" && pathname.startsWith(link.href));
          return (
            <Link key={link.href} href={link.href} onClick={onLinkClick}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive ? "bg-emerald-700 text-white" : "text-emerald-200 hover:bg-emerald-800 hover:text-white"}`}>
              <link.icon className="h-5 w-5" />
              {link.label}
            </Link>
          );
        })}
      </nav>
      <Separator className="bg-emerald-700" />
      <div className="p-4">
        <div className="flex items-center gap-3 mb-3">
          <Avatar className="h-9 w-9 border-2 border-emerald-500">
            <AvatarImage src={user?.image} />
            <AvatarFallback className="bg-emerald-700 text-white text-sm">{user?.name?.charAt(0)?.toUpperCase() || "U"}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{user?.name}</p>
            <p className="text-xs text-emerald-300 truncate">{user?.email}</p>
          </div>
        </div>
        <Button variant="ghost" size="sm" className="w-full justify-start text-emerald-200 hover:text-white hover:bg-emerald-800" onClick={logout}>
          <LogOut className="h-4 w-4 mr-2" /> Logout
        </Button>
      </div>
    </div>
  );
}

export default function DashboardLayoutClient({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!loading && !user) { router.push("/login"); return; }
    if (!loading && user && user.role !== "customer") {
      if (user.role === "admin") router.push("/admin/dashboard");
      else if (user.role === "operator") router.push("/operator/dashboard");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      api.get("/notifications?unreadOnly=true&limit=1").then((res) => setUnreadCount(res.data.unreadCount || 0)).catch(() => {});
    }
  }, [user, pathname]);

  if (loading || !user || user.role !== "customer") {
    return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin h-8 w-8 border-4 border-emerald-500 border-t-transparent rounded-full" /></div>;
  }

  const pageTitle = sidebarLinks.find((l) => pathname === l.href || (l.href !== "/dashboard" && pathname.startsWith(l.href)))?.label || "Dashboard";

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="hidden lg:block w-64 shrink-0">
        <div className="fixed top-0 left-0 h-screen w-64 overflow-y-auto">
          <SidebarContent pathname={pathname} user={user} logout={logout} />
        </div>
      </aside>
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white border-b px-4 md:px-6 h-16 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
              <SheetTrigger>
                <Button variant="ghost" size="icon" className="lg:hidden"><Menu className="h-5 w-5" /></Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-64">
                <SidebarContent pathname={pathname} user={user} logout={logout} onLinkClick={() => setSheetOpen(false)} />
              </SheetContent>
            </Sheet>
            <h1 className="text-lg font-semibold text-gray-800">{pageTitle}</h1>
          </div>
          <Link href="/dashboard" className="relative">
            <Bell className="h-5 w-5 text-gray-600" />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">{unreadCount > 9 ? "9+" : unreadCount}</span>
            )}
          </Link>
        </header>
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
