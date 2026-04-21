"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  FiMenu,
  FiX,
  FiHome,
  FiShoppingCart,
  FiPackage,
  FiUsers,
  FiBarChart,
  FiSettings,
  FiLogOut,
} from "react-icons/fi";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  const tenantBasePath = (() => {
    const match = pathname.match(/^\/b\/[^/]+/);
    return match ? match[0] : "";
  })();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        router.push("/login");
      }
    });

    return () => unsubscribe();
  }, [router]);

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: FiHome },
    { href: "/orders", label: "Orders", icon: FiShoppingCart },
    { href: "/inventory", label: "Inventory", icon: FiPackage },
    { href: "/customers", label: "Customers", icon: FiUsers },
    { href: "/analytics", label: "Analytics", icon: FiBarChart },
    { href: "/settings", label: "Settings", icon: FiSettings },
  ];

  const isActive = (href: string) => {
    const target = `${tenantBasePath}${href}` || href;
    return pathname === target;
  };

  return (
    <>
      {/* Mobile Toggle */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-40 p-2 rounded-lg lg:hidden bg-white border border-gray-200"
      >
        {isOpen ? <FiX size={24} /> : <FiMenu size={24} />}
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-screen w-64 bg-gradient-to-b from-slate-900 to-slate-800 text-white p-6 transform transition-transform duration-300 z-30 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="mb-8 pt-2">
          <h1 className="text-2xl font-bold text-white">MultiBiz</h1>
          <p className="text-sm text-gray-400">Business Dashboard</p>
        </div>

        {/* Navigation */}
        <nav className="space-y-2">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={`${tenantBasePath}${href}` || href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                isActive(href)
                  ? "bg-blue-600 text-white"
                  : "text-gray-300 hover:bg-slate-700"
              }`}
            >
              <Icon size={20} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>

        {/* Logout */}
        <div className="absolute bottom-6 left-6 right-6">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-slate-700 transition-all"
          >
            <FiLogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
