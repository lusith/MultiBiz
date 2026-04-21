"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FiMail, FiLock, FiEye, FiEyeOff } from "react-icons/fi";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import {
  getBootstrapSuperAdminEmail,
  getBootstrapSuperAdminPassword,
  isConfiguredSuperAdmin,
  shouldForcePasswordChange,
  toEmailKey,
} from "@/lib/super-admin";

export default function SuperAdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const bootstrapEmail = getBootstrapSuperAdminEmail();
  const bootstrapPassword = getBootstrapSuperAdminPassword();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const normalizedEmail = email.trim().toLowerCase();

      if (!isConfiguredSuperAdmin(normalizedEmail)) {
        setError("This login is only for platform super admin accounts.");
        setLoading(false);
        return;
      }

      try {
        await signInWithEmailAndPassword(auth, normalizedEmail, password);
      } catch (authError: any) {
        if (
          authError?.code === "auth/user-not-found" &&
          normalizedEmail === bootstrapEmail &&
          password === bootstrapPassword
        ) {
          await createUserWithEmailAndPassword(auth, normalizedEmail, password);
        } else {
          throw authError;
        }
      }

      const adminRef = doc(db, "platformAdmins", toEmailKey(normalizedEmail));
      const adminSnapshot = await getDoc(adminRef);

      if (!adminSnapshot.exists()) {
        await setDoc(adminRef, {
          email: normalizedEmail,
          active: true,
          forcePasswordChange: normalizedEmail === bootstrapEmail,
          addedBy: "super-admin-login",
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      const forcePasswordChange = adminSnapshot.exists()
        ? shouldForcePasswordChange(adminSnapshot.data().forcePasswordChange)
        : normalizedEmail === bootstrapEmail;

      router.push(
        forcePasswordChange ? "/super-admin/change-password" : "/super-admin",
      );
    } catch (loginError: any) {
      setError(loginError?.message || "Failed to login as super admin.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900/80 p-8 shadow-xl backdrop-blur">
        <div className="mb-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Platform Workspace
          </p>
          <h1 className="mt-2 text-3xl font-bold text-white">
            Super Admin Login
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Manage business portals, access policies, and global feature
            controls.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-200">
              Email
            </label>
            <div className="relative">
              <FiMail
                className="absolute left-3 top-3 text-slate-400"
                size={18}
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="superadmin@yourcompany.com"
                className="w-full rounded-lg border border-slate-600 bg-slate-800 py-2 pl-10 pr-4 text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-200">
              Password
            </label>
            <div className="relative">
              <FiLock
                className="absolute left-3 top-3 text-slate-400"
                size={18}
              />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-lg border border-slate-600 bg-slate-800 py-2 pl-10 pr-10 text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-200"
              >
                {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-cyan-500 py-2 font-medium text-slate-900 transition-colors hover:bg-cyan-400 disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Enter Super Admin"}
          </button>

          {error && (
            <p
              className="rounded-lg border border-red-500/40 bg-red-500/10 p-2 text-sm text-red-300"
              role="alert"
            >
              {error}
            </p>
          )}
        </form>

        <p className="mt-6 text-center text-xs text-slate-400">
          Business admins should login from /login.
        </p>
      </div>
    </div>
  );
}
