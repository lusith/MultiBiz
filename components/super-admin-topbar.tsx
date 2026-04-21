"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FiChevronDown, FiUser } from "react-icons/fi";

type SuperAdminTopbarProps = {
  userEmail?: string;
  forcePasswordChange?: boolean;
};

export function SuperAdminTopbar({
  userEmail,
  forcePasswordChange = false,
}: SuperAdminTopbarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const navItems = [{ href: "/super-admin", label: "Portal Control" }];

  async function handleLogout() {
    await signOut(auth);
    router.push("/super-admin/login");
  }

  return (
    <header className="sticky top-0 z-20 border-b border-gray-200 bg-white">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Platform Workspace
          </p>
          <h1 className="text-lg font-bold text-slate-900">Super Admin</h1>
        </div>

        <nav className="hidden items-center gap-2 md:flex">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-slate-900 text-white"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-gray-50"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-white">
                <FiUser size={14} />
              </span>
              <span className="hidden max-w-40 truncate sm:inline">
                {userEmail || "Profile"}
              </span>
              <FiChevronDown size={16} />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel>Profile</DropdownMenuLabel>
            {userEmail && (
              <p className="px-2 pb-2 text-xs text-gray-500">{userEmail}</p>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={() => router.push("/super-admin/change-password")}
            >
              Change password
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => router.push("/super-admin")}>
              Portal home
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {forcePasswordChange && (
              <p className="px-2 pb-2 text-xs font-medium text-amber-700">
                Password update required
              </p>
            )}
            <DropdownMenuItem
              onSelect={() => void handleLogout()}
              className="text-red-600 focus:text-red-600"
            >
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
