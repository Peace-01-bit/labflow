"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BoxIcon,
  ClockIcon,
  FlaskIcon,
  HomeIcon,
  XCircleIcon,
} from "@/components/icons";

const links = [
  { href: "/", label: "Dashboard", icon: HomeIcon },
  { href: "/samples", label: "Sample Management", icon: FlaskIcon },
  { href: "/tat", label: "Turnaround Time", icon: ClockIcon },
  { href: "/rejections", label: "Sample Rejection", icon: XCircleIcon },
  { href: "/inventory", label: "Inventory Management", icon: BoxIcon },
];

export function NavLinks({
  collapsed = false,
  userRole,
}: {
  collapsed?: boolean;
  userRole?: string;
}) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      {links.map(({ href, label, icon: Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`flex min-h-11 items-center gap-3 rounded-control px-3 py-2 text-sm font-medium transition-colors ${
              active
                ? "bg-accent text-white shadow-sm"
                : "text-sidebar-text/70 hover:bg-white/10 hover:text-white"
            }`}
            title={collapsed ? label : undefined}
          >
            <Icon className="h-5 w-5 shrink-0" />
            <span className={`truncate ${collapsed ? "md:hidden" : "hidden md:inline"}`}>{label}</span>
          </Link>
        );
      })}
      {userRole === "admin" && (
        <Link
          href="/users"
          className={`flex min-h-11 items-center gap-3 rounded-control px-3 py-2 text-sm font-medium transition-colors ${
            pathname.startsWith("/users")
              ? "bg-accent text-white shadow-sm"
              : "text-sidebar-text/70 hover:bg-white/10 hover:text-white"
          }`}
          title={collapsed ? "User Management" : undefined}
        >
          <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-3.438-3.44 4.125 4.125 0 00-3.815 2.025M15 19.128v.003M15 19.128a48.47 48.47 0 01-6.364 0M15 19.128v.003M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M12 14.25h3.75m-3.75 2.25h3.75m-3.75 2.25h3.75M5.25 19.5h13.5m-13.5 0v-2.625a3.375 3.375 0 013.375-3.375h1.5A1.125 1.125 0 0113.5 12.75v-1.5a3.375 3.375 0 013.375-3.375h1.5A3.375 3.375 0 0119.5 14.25v2.625M5.25 19.5v-2.625a3.375 3.375 0 013.375-3.375h1.5A1.125 1.125 0 0113.5 12.75v-1.5a3.375 3.375 0 013.375-3.375h1.5A3.375 3.375 0 0119.5 14.25v2.625" />
          </svg>
          <span className={`truncate ${collapsed ? "md:hidden" : "hidden md:inline"}`}>User Management</span>
        </Link>
      )}
    </nav>
  );
}
