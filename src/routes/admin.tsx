import { createFileRoute, Link, Outlet, redirect, useLocation } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getMyRole } from "@/lib/auth.functions";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  LayoutDashboard,
  Package,
  Layers,
  Inbox,
  Settings,
  Menu,
  LogOut,
  FileText,
  Image,
  Users,
  UserCircle,
  Shield,
} from "lucide-react";

export const Route = createFileRoute("/admin")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      throw redirect({ to: "/auth", search: { next: location.pathname } });
    }
  },
  component: AdminLayout,
});

type Role = "admin" | "sales" | "product_manager" | "content_editor";

const nav: { to: string; label: string; icon: typeof LayoutDashboard; roles: Role[] }[] = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, roles: ["admin", "sales", "product_manager", "content_editor"] },
  { to: "/admin/products", label: "Products", icon: Package, roles: ["admin", "product_manager"] },
  { to: "/admin/categories", label: "Categories", icon: Layers, roles: ["admin", "product_manager"] },
  { to: "/admin/inquiries", label: "Inquiries", icon: Inbox, roles: ["admin", "sales", "product_manager"] },
  { to: "/admin/site-settings", label: "Site settings", icon: Settings, roles: ["admin", "content_editor"] },
  { to: "/admin/content", label: "Content", icon: FileText, roles: ["admin", "content_editor"] },
  { to: "/admin/media", label: "Media", icon: Image, roles: ["admin", "content_editor", "product_manager"] },
  { to: "/admin/staff", label: "Staff", icon: Users, roles: ["admin"] },
  { to: "/admin/account", label: "Account", icon: UserCircle, roles: ["admin", "sales", "product_manager", "content_editor"] },
];

function AdminLayout() {
  const { signOut, user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const fetchRole = useServerFn(getMyRole);
  const { data: roleData } = useQuery({ queryKey: ["my-role"], queryFn: fetchRole });
  const role = (roleData?.role ?? null) as Role | null;
  const visibleNav = role ? nav.filter((item) => item.roles.includes(role)) : nav;

  const renderNav = () => (
    <nav className="flex flex-col gap-1 p-3">
      {visibleNav.map((item) => {
        const Icon = item.icon;
        const active = location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
        return (
          <Link
            key={item.to}
            to={item.to as string}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              active
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  const userMenu = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="w-full justify-start gap-2">
          <UserCircle className="h-4 w-4" />
          <span className="truncate">{user?.email ?? "Staff"}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        <DropdownMenuItem asChild>
          <Link to="/admin/account" className="cursor-pointer">
            <Shield className="mr-2 h-4 w-4" />
            Account settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={signOut} className="cursor-pointer text-destructive focus:text-destructive">
          <LogOut className="mr-2 h-4 w-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 flex-col border-r border-border bg-card lg:flex">
        <div className="flex h-16 items-center border-b border-border px-6">
          <Link to="/" className="font-display text-lg font-bold text-foreground">
            JAFKA Brothers
          </Link>
        </div>
        <div className="flex-1 overflow-auto py-4">{renderNav()}</div>
        <div className="border-t border-border p-4">{userMenu}</div>
      </aside>

      {/* Mobile + desktop top header */}
      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-border px-4 lg:px-8">
          <Link to="/" className="font-display text-lg font-bold text-foreground lg:hidden">
            JAFKA Brothers
          </Link>
          <div className="hidden items-center gap-4 lg:flex">
            <h1 className="font-display text-lg font-bold text-foreground">Admin</h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden w-56 lg:block">{userMenu}</div>
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0">
                <div className="flex h-16 items-center border-b border-border px-6">
                  <span className="font-display text-lg font-bold">JAFKA Brothers</span>
                </div>
                <div className="py-4">{renderNav()}</div>
                <div className="border-t border-border p-4">{userMenu}</div>
              </SheetContent>
            </Sheet>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
