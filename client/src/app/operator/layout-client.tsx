"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  LayoutDashboard, ClipboardList, Recycle, UserCircle, LogOut, Menu, Bell, ChevronRight,
} from "lucide-react";
import api from "@/lib/api";

const sidebarLinks = [
  { label: "Overview", href: "/operator/dashboard", icon: LayoutDashboard },
  { label: "My Requests", href: "/operator/requests", icon: ClipboardList },
  { label: "Recycling", href: "/operator/recycling", icon: Recycle },
];

export default function OperatorLayoutClient({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [unread, setUnread] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && (!user || user.role !== "operator")) router.push("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (user) api.get("/notifications?unreadOnly=true&limit=1").then((r) => setUnread(r.data.unreadCount)).catch(() => {});
  }, [user, pathname]);

  if (loading || !user) return null;

  const Sidebar = ({ mobile = false }: { mobile?: boolean }) => (
    <div className={`flex h-full flex-col bg-indigo-950 text-white ${mobile ? "w-full" : "w-64"}`}>
      <div className="flex items-center gap-2 px-6 py-5 border-b border-indigo-800">
        <Recycle className="h-7 w-7 text-indigo-300" />
        <span className="text-lg font-bold tracking-tight">WasteWise</span>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {sidebarLinks.map((link) => {
          const active = pathname === link.href || pathname.startsWith(link.href + "/");
          return (
            <Link key={link.href} href={link.href} onClick={() => mobile && setSidebarOpen(false)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${active ? "bg-indigo-700/60 text-white" : "text-indigo-200 hover:bg-indigo-800/50 hover:text-white"}`}>
              <link.icon className="h-5 w-5" /> {link.label}
              {active && <ChevronRight className="ml-auto h-4 w-4" />}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-indigo-800 p-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9 border-2 border-indigo-600">
            <AvatarImage src={user.image} />
            <AvatarFallback className="bg-indigo-700 text-white text-xs">{user.name?.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user.name}</p>
            <p className="text-xs text-indigo-300 truncate">{user.email}</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50">
      <aside className="hidden lg:block"><Sidebar /></aside>
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-16 items-center justify-between border-b bg-white px-4 lg:px-6 shadow-sm">
          <div className="flex items-center gap-3">
            <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
              <SheetContent side="left" className="p-0 w-72"><Sidebar mobile /></SheetContent>
            </Sheet>
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(true)}><Menu className="h-5 w-5" /></Button>
            <h1 className="text-lg font-semibold text-gray-800">Operator Dashboard</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="relative" onClick={() => router.push("/operator/requests")}>
              <Bell className="h-5 w-5" />
              {unread > 0 && <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">{unread > 9 ? "9+" : unread}</span>}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger>
                <Avatar className="h-8 w-8 cursor-pointer">
                  <AvatarImage src={user.image} />
                  <AvatarFallback className="bg-indigo-100 text-indigo-700 text-xs">{user.name?.charAt(0)}</AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => router.push("/operator/dashboard")}><UserCircle className="mr-2 h-4 w-4" /> Profile</DropdownMenuItem>
                <DropdownMenuItem onClick={logout} className="text-red-600"><LogOut className="mr-2 h-4 w-4" /> Logout</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
