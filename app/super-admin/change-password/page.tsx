"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  onAuthStateChanged,
  reauthenticateWithCredential,
  EmailAuthProvider,
  updatePassword,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { SuperAdminTopbar } from "@/components/super-admin-topbar";
import { auth, db } from "@/lib/firebase";
import {
  getBootstrapSuperAdminEmail,
  isBootstrapSuperAdmin,
  toEmailKey,
} from "@/lib/super-admin";

export default function ChangePasswordPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user?.email || !isBootstrapSuperAdmin(user.email)) {
        router.push("/super-admin/login");
        return;
      }

      setUserEmail(user.email);

      const adminRef = doc(db, "platformAdmins", toEmailKey(user.email));
      const adminSnap = await getDoc(adminRef);

      if (!adminSnap.exists()) {
        await setDoc(adminRef, {
          email: user.email,
          active: true,
          forcePasswordChange: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, [router]);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    const user = auth.currentUser;
    if (!user?.email) {
      setError("You must be signed in.");
      return;
    }

    setSaving(true);

    try {
      const credential = EmailAuthProvider.credential(
        user.email,
        currentPassword,
      );
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);

      const adminRef = doc(db, "platformAdmins", toEmailKey(user.email));
      await setDoc(
        adminRef,
        {
          email: user.email,
          active: true,
          forcePasswordChange: false,
          passwordUpdatedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );

      setMessage(
        "Password updated successfully. Redirecting to Super Admin...",
      );
      setTimeout(() => router.push("/super-admin"), 1000);
    } catch (updateError: any) {
      setError(updateError?.message || "Failed to update password.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <SuperAdminTopbar userEmail={userEmail} />
        <main className="mx-auto max-w-2xl p-4 md:p-6">
          <p className="text-gray-600">Loading password settings...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <SuperAdminTopbar userEmail={userEmail} />
      <main className="mx-auto max-w-2xl space-y-6 p-4 md:p-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Change Super Admin Password
          </h1>
          <p className="text-gray-600">
            {userEmail || getBootstrapSuperAdminEmail()} must update the
            temporary password before continuing.
          </p>
        </div>

        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Temporary password is still active until you save a new one.
        </div>

        <form
          onSubmit={handleUpdatePassword}
          className="bg-white rounded-lg border border-gray-200 p-6 space-y-4"
        >
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Current password
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3"
              placeholder="Enter current password"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              New password
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3"
              placeholder="Enter new password"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Confirm new password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3"
              placeholder="Confirm new password"
              required
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="bg-blue-600 text-white rounded-lg px-5 py-3 hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Update Password"}
            </button>
            <button
              type="button"
              onClick={() => router.push("/super-admin")}
              className="border border-gray-300 rounded-lg px-5 py-3 hover:bg-gray-50"
            >
              Skip for now
            </button>
          </div>

          {message && <p className="text-sm text-green-700">{message}</p>}
          {error && <p className="text-sm text-red-600">{error}</p>}
        </form>
      </main>
    </div>
  );
}
