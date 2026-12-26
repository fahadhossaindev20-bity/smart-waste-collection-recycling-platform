"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  LayoutDashboard, FolderTree, Users, MapPin, ClipboardList, UserCircle, Bell, LogOut, Menu, Shield,
} from "lucide-react";
import api from "@/lib/api";

const sidebarLinks = [
  { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/operators", label: "Operators", icon: Users },
  { href: "/admin/areas", label: "Areas", icon: MapPin },
  { href: "/admin/requests", label: "Requests", icon: ClipboardList },
];

export default function AdminLayoutClient({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [unreadCount, setUnreadCount] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && (!user || user.role !== "admin")) router.push("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (user) api.get("/notifications?unreadOnly=true&limit=1").then((r) => setUnreadCount(r.data.unreadCount)).catch(() => {});
  }, [user, pathname]);

  if (loading || !user || user.role !== "admin") return null;

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-gradient-to-b from-rose-950 to-rose-900 text-white">
      <div className="flex items-center gap-2 px-6 py-5 border-b border-rose-800/50">
        <Shield className="h-7 w-7 text-rose-300" />
        <span className="font-bold text-lg tracking-tight">WasteWise Admin</span>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {sidebarLinks.map((link) => {
          const Icon = link.icon;
          const active = pathname === link.href;
          return (
            <Link key={link.href} href={link.href} onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${active ? "bg-white/15 text-white" : "text-rose-200 hover:bg-white/10 hover:text-white"}`}>
              <Icon className="h-4 w-4" /> {link.label}
            </Link>
          );
        })}
      </nav>
      <div className="px-4 py-4 border-t border-rose-800/50">
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8 bg-rose-700"><AvatarFallback className="bg-rose-700 text-white text-xs">{user.name?.charAt(0).toUpperCase()}</AvatarFallback></Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user.name}</p>
            <p className="text-xs text-rose-300 truncate">{user.email}</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="hidden lg:block w-64 fixed inset-y-0 left-0 z-30"><SidebarContent /></aside>
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetContent side="left" className="p-0 w-64"><SidebarContent /></SheetContent>
      </Sheet>
      <div className="flex-1 lg:ml-64">
        <header className="sticky top-0 z-20 bg-white border-b px-4 lg:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(true)}><Menu className="h-5 w-5" /></Button>
            <h1 className="text-lg font-semibold text-gray-800 capitalize">{sidebarLinks.find((l) => l.href === pathname)?.label || "Admin"}</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="relative" onClick={() => router.push("/admin/dashboard")}>
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-rose-500 text-[10px] text-white flex items-center justify-center">{unreadCount > 9 ? "9+" : unreadCount}</span>}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger>
                <Avatar className="h-8 w-8 cursor-pointer"><AvatarFallback className="bg-rose-100 text-rose-700 text-sm">{user.name?.charAt(0).toUpperCase()}</AvatarFallback></Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => router.push("/admin/dashboard")}><UserCircle className="mr-2 h-4 w-4" /> Profile</DropdownMenuItem>
                <DropdownMenuItem onClick={logout} className="text-red-600"><LogOut className="mr-2 h-4 w-4" /> Logout</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
