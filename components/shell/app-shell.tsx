"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { logout } from "@/app/actions/auth";
import { BeakerIcon, LogoutIcon, MenuIcon, XIcon } from "@/components/icons";
import { NavLinks } from "@/components/shell/nav-links";
import type { SafeUser } from "@/lib/types";

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function AppShell({
  user,
  children,
}: {
  user: SafeUser;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen">
      {!mobileOpen && (
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="fixed top-6 left-5 z-50 flex h-11 w-11 items-center justify-center rounded-xl bg-surface shadow-md text-muted md:hidden"
          aria-label="Open menu"
          aria-expanded={mobileOpen}
          aria-controls="primary-navigation"
        >
          <MenuIcon className="h-5 w-5" />
        </button>
      )}

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        id="primary-navigation"
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-gradient-to-b from-sidebar via-sidebar-deep to-sidebar-deep transition-all duration-300 md:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } w-20 ${collapsed ? "md:w-20" : "md:w-64"}`}
      >
        <div className="flex items-center gap-3 px-5 py-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-primary text-white shadow-lg shadow-sidebar/60">
            <BeakerIcon className="h-6 w-6" />
          </span>
          {!collapsed && (
            <div className="hidden md:block">
              <p className="text-base font-bold leading-tight text-white">
                LabFlow
              </p>
              <p className="text-[11px] leading-tight text-sidebar-text/70">
                Laboratory Operations Intelligence
              </p>
            </div>
          )}
        </div>

        <div className="mx-5 border-t border-white/10" />

        <div className="flex-1 overflow-y-auto px-4 py-4">
          <NavLinks collapsed={collapsed} userRole={user.role} />
        </div>

        <div className="border-t border-white/10 px-4 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-danger text-sm font-semibold text-white">
              {initials(user.name)}
            </span>
            {!collapsed && (
              <div className="hidden md:flex min-w-0 flex-1 flex-col">
                <p className="truncate text-sm font-medium text-white">
                  {user.name}
                </p>
                <p className="truncate text-xs text-sidebar-text/70">{user.rank}</p>
              </div>
            )}
            <form action={logout} className="shrink-0">
              <button
                type="submit"
                aria-label="Log out"
                className="flex h-11 w-11 items-center justify-center rounded-control text-sidebar-text/70 transition-colors hover:bg-white/10 hover:text-white"
              >
                <LogoutIcon className="h-5 w-5" />
              </button>
            </form>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 hidden md:flex h-6 w-6 items-center justify-center rounded-full bg-surface shadow-md text-muted hover:text-text"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <MenuIcon className="h-3 w-3" /> : <XIcon className="h-3 w-3" />}
        </button>
      </aside>

      <main
        className={`flex-1 transition-all duration-300 ${
          collapsed ? "md:ml-20" : "md:ml-64"
        } mt-16 p-4 md:mt-0 md:p-8`}
      >
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
