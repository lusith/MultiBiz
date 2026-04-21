"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { SuperAdminTopbar } from "@/components/super-admin-topbar";
import { onAuthStateChanged, User } from "firebase/auth";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import {
  FEATURE_CATALOG,
  FeatureFlags,
  getDefaultFeatureFlags,
  normalizeFeatureFlags,
} from "@/lib/feature-catalog";
import {
  getConfiguredSuperAdminEmails,
  isConfiguredSuperAdmin,
  shouldForcePasswordChange,
  toEmailKey,
} from "@/lib/super-admin";

type BusinessRecord = {
  id: string;
  name: string;
  slug: string;
  ownerEmail: string;
  plan: string;
  status: string;
  dataRetentionDays: number;
  features: FeatureFlags;
  createdBy: string;
};

type SuperAdminRecord = {
  id: string;
  email: string;
  active: boolean;
};

type AuditRecord = {
  id: string;
  action: string;
  target: string;
  actorEmail: string;
  details: string;
  createdAtLabel: string;
};

type SupportNoteRecord = {
  businessId: string;
  priority: "low" | "medium" | "high";
  note: string;
  updatedAtLabel: string;
  updatedBy: string;
};

const PLAN_OPTIONS = ["basic", "pro", "enterprise"];
const PRIORITY_OPTIONS: Array<"low" | "medium" | "high"> = [
  "low",
  "medium",
  "high",
];

const defaultBusinessForm = {
  name: "",
  slug: "",
  ownerEmail: "",
  adminEmail: "",
};

function membershipDocId(businessId: string, email: string): string {
  return `${businessId}__${email.trim().toLowerCase()}`;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function SuperAdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [accessMessage, setAccessMessage] = useState("Checking access...");

  const [businesses, setBusinesses] = useState<BusinessRecord[]>([]);
  const [platformAdmins, setPlatformAdmins] = useState<SuperAdminRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditRecord[]>([]);
  const [invitedMembersCount, setInvitedMembersCount] = useState(0);
  const [memberTotals, setMemberTotals] = useState<Record<string, number>>({});
  const [memberAdmins, setMemberAdmins] = useState<Record<string, number>>({});
  const [supportNotes, setSupportNotes] = useState<
    Record<string, SupportNoteRecord>
  >({});
  const [supportDrafts, setSupportDrafts] = useState<
    Record<string, { priority: "low" | "medium" | "high"; note: string }>
  >({});
  const [loadingData, setLoadingData] = useState(false);

  const [businessForm, setBusinessForm] = useState(defaultBusinessForm);
  const [businessFeatures, setBusinessFeatures] = useState<FeatureFlags>(
    getDefaultFeatureFlags(),
  );
  const [newSuperAdminEmail, setNewSuperAdminEmail] = useState("");
  const [businessAdminEmails, setBusinessAdminEmails] = useState<
    Record<string, string>
  >({});

  const [savingBusiness, setSavingBusiness] = useState(false);
  const [savingSuperAdmin, setSavingSuperAdmin] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [forcePasswordChange, setForcePasswordChange] = useState(false);

  const configuredAdmins = useMemo(() => getConfiguredSuperAdminEmails(), []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      setUser(authUser);

      if (!authUser?.email) {
        setIsSuperAdmin(false);
        setAccessMessage("Login required.");
        setInitializing(false);
        router.push("/super-admin/login");
        return;
      }

      if (isConfiguredSuperAdmin(authUser.email)) {
        setIsSuperAdmin(true);
        setAccessMessage("");
        setInitializing(false);
        const adminDoc = await getDoc(
          doc(db, "platformAdmins", toEmailKey(authUser.email)),
        );
        setForcePasswordChange(
          adminDoc.exists()
            ? shouldForcePasswordChange(adminDoc.data().forcePasswordChange)
            : true,
        );
        return;
      }

      if (configuredAdmins.length === 0) {
        const existingAdmins = await getDocs(collection(db, "platformAdmins"));
        if (existingAdmins.empty) {
          await setDoc(doc(db, "platformAdmins", toEmailKey(authUser.email)), {
            email: authUser.email.toLowerCase(),
            active: true,
            forcePasswordChange: true,
            addedBy: "bootstrap",
            updatedAt: serverTimestamp(),
            createdAt: serverTimestamp(),
          });

          setIsSuperAdmin(true);
          setAccessMessage("");
          setForcePasswordChange(true);
          setInitializing(false);
          return;
        }
      }

      const adminDoc = await getDoc(
        doc(db, "platformAdmins", toEmailKey(authUser.email)),
      );

      if (adminDoc.exists() && adminDoc.data().active === true) {
        setIsSuperAdmin(true);
        setAccessMessage("");
        setForcePasswordChange(
          shouldForcePasswordChange(adminDoc.data().forcePasswordChange),
        );
      } else {
        setIsSuperAdmin(false);
        setAccessMessage("Your account is not authorized as super admin.");
        router.push("/dashboard");
      }

      setInitializing(false);
    });

    return () => unsubscribe();
  }, [configuredAdmins.length, router]);

  useEffect(() => {
    if (!isSuperAdmin) return;
    void loadSuperAdminData();
  }, [isSuperAdmin]);

  async function loadSuperAdminData() {
    setLoadingData(true);
    setStatusMessage("");

    try {
      const [
        businessSnapshot,
        adminSnapshot,
        membersSnapshot,
        logsSnapshot,
        supportSnapshot,
      ] = await Promise.all([
        getDocs(collection(db, "businesses")),
        getDocs(collection(db, "platformAdmins")),
        getDocs(collection(db, "businessMembers")),
        getDocs(
          query(
            collection(db, "platformAuditLogs"),
            orderBy("createdAt", "desc"),
            limit(20),
          ),
        ),
        getDocs(collection(db, "platformSupportNotes")),
      ]);

      const loadedBusinesses: BusinessRecord[] = businessSnapshot.docs.map(
        (entry) => {
          const data = entry.data();
          return {
            id: entry.id,
            name: String(data.name || "Untitled Business"),
            slug: String(data.slug || entry.id),
            ownerEmail: String(data.ownerEmail || ""),
            plan: String(data.plan || "basic"),
            status: String(data.status || "active"),
            dataRetentionDays: Number(data.dataRetentionDays || 365),
            features: normalizeFeatureFlags(
              data.features as FeatureFlags | undefined,
            ),
            createdBy: String(data.createdBy || ""),
          };
        },
      );

      loadedBusinesses.sort((a, b) => a.name.localeCompare(b.name));
      setBusinesses(loadedBusinesses);

      const loadedAdmins: SuperAdminRecord[] = adminSnapshot.docs.map(
        (entry) => {
          const data = entry.data();
          return {
            id: entry.id,
            email: String(data.email || ""),
            active: Boolean(data.active),
          };
        },
      );

      loadedAdmins.sort((a, b) => a.email.localeCompare(b.email));
      setPlatformAdmins(loadedAdmins);

      const invited = membersSnapshot.docs.filter(
        (entry) => String(entry.data().status || "") === "invited",
      ).length;
      setInvitedMembersCount(invited);

      const totals: Record<string, number> = {};
      const admins: Record<string, number> = {};
      for (const entry of membersSnapshot.docs) {
        const data = entry.data();
        const businessId = String(data.businessId || "");
        if (!businessId) continue;
        totals[businessId] = (totals[businessId] || 0) + 1;
        if (String(data.role || "") === "admin") {
          admins[businessId] = (admins[businessId] || 0) + 1;
        }
      }
      setMemberTotals(totals);
      setMemberAdmins(admins);

      const logs: AuditRecord[] = logsSnapshot.docs.map((entry) => {
        const data = entry.data();
        const timestamp = data.createdAt?.toDate?.();
        return {
          id: entry.id,
          action: String(data.action || "unknown_action"),
          target: String(data.target || "platform"),
          actorEmail: String(data.actorEmail || "unknown"),
          details: String(data.details || ""),
          createdAtLabel: timestamp
            ? new Date(timestamp).toLocaleString()
            : "Pending timestamp",
        };
      });
      setAuditLogs(logs);

      const loadedSupportNotes: Record<string, SupportNoteRecord> = {};
      const drafts: Record<
        string,
        { priority: "low" | "medium" | "high"; note: string }
      > = {};

      for (const entry of supportSnapshot.docs) {
        const data = entry.data();
        const businessId = String(data.businessId || entry.id);
        const priority = String(data.priority || "medium") as
          | "low"
          | "medium"
          | "high";
        const note = String(data.note || "");
        const timestamp =
          data.updatedAt?.toDate?.() || data.createdAt?.toDate?.();

        loadedSupportNotes[businessId] = {
          businessId,
          priority,
          note,
          updatedBy: String(data.updatedBy || data.createdBy || "unknown"),
          updatedAtLabel: timestamp
            ? new Date(timestamp).toLocaleString()
            : "Pending timestamp",
        };

        drafts[businessId] = {
          priority,
          note,
        };
      }

      setSupportNotes(loadedSupportNotes);
      setSupportDrafts(drafts);
    } catch (error) {
      setStatusMessage(
        "Failed to load super admin data. Check Firestore permissions.",
      );
      console.error(error);
    } finally {
      setLoadingData(false);
    }
  }

  function updateBusinessForm(
    key: keyof typeof defaultBusinessForm,
    value: string,
  ) {
    setBusinessForm((current) => ({ ...current, [key]: value }));

    if (key === "name" && !businessForm.slug) {
      setBusinessForm((current) => ({ ...current, slug: slugify(value) }));
    }
  }

  function toggleNewBusinessFeature(featureId: string, enabled: boolean) {
    const feature = FEATURE_CATALOG.find((item) => item.id === featureId);
    if (!feature || feature.required) return;

    setBusinessFeatures((current) => ({ ...current, [featureId]: enabled }));
  }

  async function logAudit(action: string, target: string, details: string) {
    if (!user?.email) return;

    try {
      await addDoc(collection(db, "platformAuditLogs"), {
        action,
        target,
        details,
        actorEmail: user.email,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Audit log write failed", error);
    }
  }

  async function createBusiness() {
    if (!user?.email) return;

    const name = businessForm.name.trim();
    const slug = slugify(businessForm.slug || businessForm.name);
    const ownerEmail = businessForm.ownerEmail.trim().toLowerCase();
    const adminEmail = businessForm.adminEmail.trim().toLowerCase();

    if (!name || !slug || !ownerEmail) {
      setStatusMessage("Business name, slug, and owner email are required.");
      return;
    }

    setSavingBusiness(true);
    setStatusMessage("");

    try {
      const normalizedFeatures = normalizeFeatureFlags(businessFeatures);

      const businessRef = await addDoc(collection(db, "businesses"), {
        name,
        slug,
        ownerEmail,
        plan: "basic",
        status: "active",
        features: normalizedFeatures,
        createdBy: user.email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await setDoc(
        doc(db, "businessMembers", membershipDocId(businessRef.id, ownerEmail)),
        {
          businessId: businessRef.id,
          email: ownerEmail,
          role: "owner",
          status: "invited",
          createdBy: user.email,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
      );

      if (adminEmail) {
        await setDoc(
          doc(
            db,
            "businessMembers",
            membershipDocId(businessRef.id, adminEmail),
          ),
          {
            businessId: businessRef.id,
            email: adminEmail,
            role: "admin",
            status: "invited",
            createdBy: user.email,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
        );
      }

      setBusinessForm(defaultBusinessForm);
      setBusinessFeatures(getDefaultFeatureFlags());
      await logAudit(
        "create_business",
        businessRef.id,
        `Created ${name} (${slug}) with owner ${ownerEmail}`,
      );
      setStatusMessage(
        "Business created with basic plan and feature defaults.",
      );
      await loadSuperAdminData();
    } catch (error) {
      setStatusMessage(
        "Failed to create business. Check Firestore write permissions.",
      );
      console.error(error);
    } finally {
      setSavingBusiness(false);
    }
  }

  async function addSuperAdmin() {
    if (!user?.email) return;

    const email = newSuperAdminEmail.trim().toLowerCase();
    if (!email) {
      setStatusMessage("Provide an email to grant super admin access.");
      return;
    }

    setSavingSuperAdmin(true);
    setStatusMessage("");

    try {
      await setDoc(doc(db, "platformAdmins", toEmailKey(email)), {
        email,
        active: true,
        addedBy: user.email,
        updatedAt: serverTimestamp(),
        createdAt: serverTimestamp(),
      });

      setNewSuperAdminEmail("");
      await logAudit(
        "add_super_admin",
        email,
        `Granted super admin to ${email}`,
      );
      setStatusMessage("Super admin added successfully.");
      await loadSuperAdminData();
    } catch (error) {
      setStatusMessage("Failed to add super admin.");
      console.error(error);
    } finally {
      setSavingSuperAdmin(false);
    }
  }

  async function setSuperAdminActive(email: string, active: boolean) {
    if (!user?.email) return;
    setStatusMessage("");
    try {
      await updateDoc(doc(db, "platformAdmins", toEmailKey(email)), {
        active,
        updatedAt: serverTimestamp(),
      });
      await logAudit(
        active ? "reactivate_super_admin" : "deactivate_super_admin",
        email,
        `${active ? "Reactivated" : "Deactivated"} super admin ${email}`,
      );
      setStatusMessage(
        `${active ? "Reactivated" : "Deactivated"} super admin: ${email}`,
      );
      await loadSuperAdminData();
    } catch (error) {
      setStatusMessage(
        `Failed to ${active ? "reactivate" : "deactivate"} super admin.`,
      );
      console.error(error);
    }
  }

  async function toggleBusinessFeature(
    businessId: string,
    featureId: string,
    enabled: boolean,
  ) {
    const feature = FEATURE_CATALOG.find((item) => item.id === featureId);
    if (!feature || feature.required) return;

    const nextBusinesses = businesses.map((business) => {
      if (business.id !== businessId) return business;
      return {
        ...business,
        features: normalizeFeatureFlags({
          ...business.features,
          [featureId]: enabled,
        }),
      };
    });

    setBusinesses(nextBusinesses);
  }

  async function saveBusinessFeatures(businessId: string) {
    const business = businesses.find((item) => item.id === businessId);
    if (!business) return;

    try {
      await updateDoc(doc(db, "businesses", businessId), {
        features: normalizeFeatureFlags(business.features),
        updatedAt: serverTimestamp(),
      });

      await logAudit(
        "update_features",
        businessId,
        `Updated features for ${business.name}`,
      );
      setStatusMessage(`Features updated for ${business.name}.`);
    } catch (error) {
      setStatusMessage("Failed to update feature flags.");
      console.error(error);
    }
  }

  async function addBusinessAdmin(businessId: string) {
    if (!user?.email) return;
    const raw = (businessAdminEmails[businessId] || "").trim().toLowerCase();

    if (!raw) {
      setStatusMessage("Provide admin email before adding.");
      return;
    }

    try {
      await setDoc(
        doc(db, "businessMembers", membershipDocId(businessId, raw)),
        {
          businessId,
          email: raw,
          role: "admin",
          status: "invited",
          createdBy: user.email,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
      );

      setBusinessAdminEmails((current) => ({ ...current, [businessId]: "" }));
      await logAudit(
        "add_business_admin",
        businessId,
        `Invited ${raw} as business admin`,
      );
      setStatusMessage("Business admin invitation created.");
    } catch (error) {
      setStatusMessage("Failed to add business admin.");
      console.error(error);
    }
  }

  async function saveBusinessGovernance(businessId: string) {
    const business = businesses.find((item) => item.id === businessId);
    if (!business) return;

    try {
      await updateDoc(doc(db, "businesses", businessId), {
        plan: business.plan,
        status: business.status,
        dataRetentionDays: business.dataRetentionDays,
        archivedAt: business.status === "archived" ? serverTimestamp() : null,
        updatedAt: serverTimestamp(),
      });

      await logAudit(
        "update_governance",
        businessId,
        `Set plan=${business.plan}, status=${business.status} for ${business.name}`,
      );
      setStatusMessage(`Plan and status updated for ${business.name}.`);
    } catch (error) {
      setStatusMessage("Failed to update plan/status.");
      console.error(error);
    }
  }

  async function saveSupportNote(businessId: string) {
    if (!user?.email) return;
    const draft = supportDrafts[businessId];
    if (!draft) return;

    try {
      await setDoc(
        doc(db, "platformSupportNotes", businessId),
        {
          businessId,
          priority: draft.priority,
          note: draft.note.trim(),
          updatedBy: user.email,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );

      await logAudit(
        "update_support_note",
        businessId,
        `Updated support note (priority=${draft.priority})`,
      );
      setStatusMessage("Support note saved.");
      await loadSuperAdminData();
    } catch (error) {
      setStatusMessage("Failed to save support note.");
      console.error(error);
    }
  }

  function setBusinessStatus(businessId: string, status: string) {
    setBusinesses((current) =>
      current.map((item) =>
        item.id === businessId ? { ...item, status } : item,
      ),
    );
  }

  if (initializing) {
    return (
      <div className="min-h-screen bg-gray-50">
        <SuperAdminTopbar userEmail={user?.email || ""} />
        <main className="mx-auto max-w-7xl p-4 md:p-6">
          <p className="text-gray-600">Loading super admin access...</p>
        </main>
      </div>
    );
  }

  if (!isSuperAdmin) {
    return (
      <div className="min-h-screen bg-gray-50">
        <SuperAdminTopbar userEmail={user?.email || ""} />
        <main className="mx-auto max-w-3xl p-4 md:p-6">
          <h1 className="mb-2 text-3xl font-bold text-gray-900">Super Admin</h1>
          <p className="font-medium text-red-600">Access denied</p>
          <p className="mt-2 text-gray-600">{accessMessage}</p>
          <div className="mt-4 rounded-lg border border-gray-200 bg-white p-4 text-sm text-gray-700">
            <p className="font-semibold">Configured super admin emails:</p>
            <p>
              {configuredAdmins.length
                ? configuredAdmins.join(", ")
                : "No env emails set"}
            </p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <SuperAdminTopbar
        userEmail={user?.email || ""}
        forcePasswordChange={forcePasswordChange}
      />
      <main className="mx-auto max-w-7xl space-y-6 p-4 md:p-6">
        <section className="rounded-xl border border-gray-200 bg-white p-6">
          <h1 className="text-3xl font-bold text-gray-900">
            Super Admin Control Center
          </h1>
          <p className="mt-2 text-gray-600">
            Create businesses, assign admins, and control feature access per
            business.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Businesses
              </p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {businesses.length}
              </p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Platform Admins
              </p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {platformAdmins.length + configuredAdmins.length}
              </p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Invited Members
              </p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {invitedMembersCount}
              </p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 md:col-span-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Security
              </p>
              <p className="mt-1 text-sm font-semibold text-gray-900">
                {forcePasswordChange
                  ? "Password update required"
                  : "Password status healthy"}
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-xl font-bold text-gray-900">
            Portal Health Dashboard
          </h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Active
              </p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {businesses.filter((item) => item.status === "active").length}
              </p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Onboarding
              </p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {
                  businesses.filter((item) => item.status === "onboarding")
                    .length
                }
              </p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Suspended
              </p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {
                  businesses.filter((item) => item.status === "suspended")
                    .length
                }
              </p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Archived
              </p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {businesses.filter((item) => item.status === "archived").length}
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            Tenants requiring attention:{" "}
            {businesses.filter((item) => item.status !== "active").length}
          </div>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-xl font-bold text-gray-900">
            Tenant Usage Metrics
          </h2>
          <div className="space-y-2">
            {businesses.map((business) => {
              const enabledFeatures = Object.values(business.features).filter(
                Boolean,
              ).length;
              const totalMembers = memberTotals[business.id] || 0;
              const adminMembers = memberAdmins[business.id] || 0;
              return (
                <div
                  key={`usage-${business.id}`}
                  className="grid grid-cols-1 gap-2 rounded-lg border border-gray-200 p-3 text-sm md:grid-cols-5"
                >
                  <p className="font-semibold text-gray-900">{business.name}</p>
                  <p className="text-gray-700">Plan: {business.plan}</p>
                  <p className="text-gray-700">Members: {totalMembers}</p>
                  <p className="text-gray-700">Admins: {adminMembers}</p>
                  <p className="text-gray-700">
                    Enabled features: {enabledFeatures}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {statusMessage && (
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">
            {statusMessage}
          </div>
        )}

        <section className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Super Admin Access
          </h2>
          <p className="text-sm text-gray-600 mb-4">
            You are currently logged in as{" "}
            <span className="font-semibold">{user?.email}</span>.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
            <input
              type="email"
              value={newSuperAdminEmail}
              onChange={(event) => setNewSuperAdminEmail(event.target.value)}
              placeholder="new.superadmin@company.com"
              className="md:col-span-2 border border-gray-300 rounded-lg p-3"
            />
            <button
              onClick={addSuperAdmin}
              disabled={savingSuperAdmin}
              className="bg-slate-900 text-white rounded-lg px-4 py-3 hover:bg-slate-800 disabled:opacity-50"
            >
              {savingSuperAdmin ? "Adding..." : "Add Super Admin"}
            </button>
          </div>

          {forcePasswordChange && (
            <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
              Password change required. Open Profile menu in top-right and
              select Change password.
            </div>
          )}

          <div className="text-sm text-gray-700">
            <p className="font-semibold mb-1">Current super admins</p>
            <ul className="list-disc pl-5 space-y-1">
              {configuredAdmins.map((email) => (
                <li key={`env-${email}`}>{email} (from env)</li>
              ))}
              {platformAdmins.map((admin) => (
                <li key={admin.id}>
                  {admin.email} {admin.active ? "(active)" : "(inactive)"}
                  {admin.active ? (
                    <button
                      className="ml-2 text-xs text-red-600 underline"
                      onClick={() => setSuperAdminActive(admin.email, false)}
                    >
                      Deactivate
                    </button>
                  ) : (
                    <button
                      className="ml-2 text-xs text-green-600 underline"
                      onClick={() => setSuperAdminActive(admin.email, true)}
                    >
                      Reactivate
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Create Business
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <input
              type="text"
              value={businessForm.name}
              onChange={(event) =>
                updateBusinessForm("name", event.target.value)
              }
              placeholder="Business name"
              className="border border-gray-300 rounded-lg p-3"
            />
            <input
              type="text"
              value={businessForm.slug}
              onChange={(event) =>
                updateBusinessForm("slug", event.target.value)
              }
              placeholder="business-slug"
              className="border border-gray-300 rounded-lg p-3"
            />
            <input
              type="email"
              value={businessForm.ownerEmail}
              onChange={(event) =>
                updateBusinessForm("ownerEmail", event.target.value)
              }
              placeholder="owner@business.com"
              className="border border-gray-300 rounded-lg p-3"
            />
            <input
              type="email"
              value={businessForm.adminEmail}
              onChange={(event) =>
                updateBusinessForm("adminEmail", event.target.value)
              }
              placeholder="optional-admin@business.com"
              className="border border-gray-300 rounded-lg p-3"
            />
          </div>

          <div className="mb-4">
            <p className="font-semibold text-gray-900 mb-2">
              Feature set for new business
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {FEATURE_CATALOG.map((feature) => (
                <label
                  key={feature.id}
                  className="flex items-start gap-3 border border-gray-200 rounded-lg p-3"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(businessFeatures[feature.id])}
                    disabled={feature.required}
                    onChange={(event) =>
                      toggleNewBusinessFeature(feature.id, event.target.checked)
                    }
                    className="mt-1"
                  />
                  <span>
                    <span className="font-medium text-gray-900">
                      {feature.name}
                    </span>
                    <span className="block text-xs text-gray-600">
                      {feature.description}
                    </span>
                    {feature.required && (
                      <span className="text-xs font-semibold text-blue-700">
                        Required in basic
                      </span>
                    )}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <button
            onClick={createBusiness}
            disabled={savingBusiness}
            className="bg-blue-600 text-white rounded-lg px-5 py-3 hover:bg-blue-700 disabled:opacity-50"
          >
            {savingBusiness ? "Creating..." : "Create Business (Basic Plan)"}
          </button>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">
              Business Feature Toggles
            </h2>
            <button
              onClick={() => void loadSuperAdminData()}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm hover:bg-gray-50"
            >
              Refresh
            </button>
          </div>

          {loadingData && (
            <p className="text-sm text-gray-600">Loading businesses...</p>
          )}

          {!loadingData && businesses.length === 0 && (
            <p className="text-sm text-gray-600">
              No businesses yet. Create one above.
            </p>
          )}

          <div className="space-y-5">
            {businesses.map((business) => (
              <div
                key={business.id}
                className="border border-gray-200 rounded-lg p-4"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-3">
                  <div>
                    <h3 className="font-bold text-gray-900">{business.name}</h3>
                    <p className="text-xs text-gray-600">
                      slug: {business.slug} | owner: {business.ownerEmail}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => void saveBusinessFeatures(business.id)}
                      className="px-3 py-2 rounded-lg bg-slate-900 text-white text-sm hover:bg-slate-800"
                    >
                      Save Feature Changes
                    </button>
                    <button
                      onClick={() => void saveBusinessGovernance(business.id)}
                      className="px-3 py-2 rounded-lg border border-slate-900 text-slate-900 text-sm hover:bg-slate-100"
                    >
                      Save Plan/Status
                    </button>
                  </div>
                </div>

                <div className="mb-4 grid grid-cols-1 gap-2 md:grid-cols-3">
                  <div>
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Plan
                    </p>
                    <select
                      aria-label={`Plan for ${business.name}`}
                      value={business.plan}
                      onChange={(event) =>
                        setBusinesses((current) =>
                          current.map((item) =>
                            item.id === business.id
                              ? { ...item, plan: event.target.value }
                              : item,
                          ),
                        )
                      }
                      className="w-full rounded-lg border border-gray-300 p-2 text-sm"
                    >
                      {PLAN_OPTIONS.map((planOption) => (
                        <option
                          key={`${business.id}-plan-${planOption}`}
                          value={planOption}
                        >
                          {planOption}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Status
                    </p>
                    <select
                      aria-label={`Status for ${business.name}`}
                      value={business.status}
                      onChange={(event) =>
                        setBusinesses((current) =>
                          current.map((item) =>
                            item.id === business.id
                              ? { ...item, status: event.target.value }
                              : item,
                          ),
                        )
                      }
                      className="w-full rounded-lg border border-gray-300 p-2 text-sm"
                    >
                      <option value="active">active</option>
                      <option value="suspended">suspended</option>
                      <option value="onboarding">onboarding</option>
                      <option value="archived">archived</option>
                    </select>
                  </div>
                  <div>
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Data retention (days)
                    </p>
                    <input
                      aria-label={`Data retention days for ${business.name}`}
                      type="number"
                      min={30}
                      max={3650}
                      value={business.dataRetentionDays}
                      onChange={(event) => {
                        const parsed = Number(event.target.value || "365");
                        const safe = Number.isNaN(parsed)
                          ? 365
                          : Math.max(30, Math.min(3650, parsed));
                        setBusinesses((current) =>
                          current.map((item) =>
                            item.id === business.id
                              ? { ...item, dataRetentionDays: safe }
                              : item,
                          ),
                        );
                      }}
                      className="w-full rounded-lg border border-gray-300 p-2 text-sm"
                    />
                  </div>
                </div>

                <div className="mb-4 flex flex-wrap gap-2 border-b border-gray-200 pb-4">
                  <button
                    onClick={() => setBusinessStatus(business.id, "active")}
                    className="rounded-lg border border-green-600 px-3 py-2 text-xs font-semibold text-green-700 hover:bg-green-50"
                  >
                    Mark Active
                  </button>
                  <button
                    onClick={() => setBusinessStatus(business.id, "suspended")}
                    className="rounded-lg border border-amber-600 px-3 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-50"
                  >
                    Suspend Portal
                  </button>
                  <button
                    onClick={() => setBusinessStatus(business.id, "archived")}
                    className="rounded-lg border border-red-600 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                  >
                    Archive Portal
                  </button>
                  <button
                    onClick={() => setBusinessStatus(business.id, "onboarding")}
                    className="rounded-lg border border-blue-600 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                  >
                    Set Onboarding
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-4">
                  {FEATURE_CATALOG.map((feature) => (
                    <label
                      key={`${business.id}-${feature.id}`}
                      className="flex items-start gap-3 border border-gray-200 rounded-lg p-3"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(business.features[feature.id])}
                        disabled={feature.required}
                        onChange={(event) =>
                          void toggleBusinessFeature(
                            business.id,
                            feature.id,
                            event.target.checked,
                          )
                        }
                        className="mt-1"
                      />
                      <span>
                        <span className="font-medium text-gray-900">
                          {feature.name}
                        </span>
                        <span className="block text-xs text-gray-600">
                          {feature.description}
                        </span>
                        {feature.required && (
                          <span className="text-xs font-semibold text-blue-700">
                            Required in basic
                          </span>
                        )}
                      </span>
                    </label>
                  ))}
                </div>

                <div className="border-t border-gray-200 pt-3">
                  <p className="text-sm font-semibold text-gray-900 mb-2">
                    Add another admin to this business
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <input
                      type="email"
                      value={businessAdminEmails[business.id] || ""}
                      onChange={(event) =>
                        setBusinessAdminEmails((current) => ({
                          ...current,
                          [business.id]: event.target.value,
                        }))
                      }
                      placeholder="admin@business.com"
                      className="md:col-span-2 border border-gray-300 rounded-lg p-3"
                    />
                    <button
                      onClick={() => void addBusinessAdmin(business.id)}
                      className="border border-blue-600 text-blue-600 rounded-lg p-3 hover:bg-blue-50"
                    >
                      Add Business Admin
                    </button>
                  </div>
                </div>

                <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-3">
                  <p className="mb-2 text-sm font-semibold text-gray-900">
                    Support tools
                  </p>
                  <div className="grid grid-cols-1 gap-2 md:grid-cols-4">
                    <select
                      aria-label={`Support priority for ${business.name}`}
                      value={supportDrafts[business.id]?.priority || "medium"}
                      onChange={(event) =>
                        setSupportDrafts((current) => ({
                          ...current,
                          [business.id]: {
                            priority: event.target.value as
                              | "low"
                              | "medium"
                              | "high",
                            note: current[business.id]?.note || "",
                          },
                        }))
                      }
                      className="rounded-lg border border-gray-300 p-2 text-sm"
                    >
                      {PRIORITY_OPTIONS.map((priority) => (
                        <option
                          key={`${business.id}-priority-${priority}`}
                          value={priority}
                        >
                          {priority}
                        </option>
                      ))}
                    </select>
                    <textarea
                      aria-label={`Support note for ${business.name}`}
                      value={supportDrafts[business.id]?.note || ""}
                      onChange={(event) =>
                        setSupportDrafts((current) => ({
                          ...current,
                          [business.id]: {
                            priority:
                              current[business.id]?.priority || "medium",
                            note: event.target.value,
                          },
                        }))
                      }
                      rows={2}
                      placeholder="Internal support note"
                      className="md:col-span-2 rounded-lg border border-gray-300 p-2 text-sm"
                    />
                    <button
                      onClick={() => void saveSupportNote(business.id)}
                      className="rounded-lg border border-slate-900 px-3 py-2 text-sm font-medium text-slate-900 hover:bg-slate-100"
                    >
                      Save Note
                    </button>
                  </div>
                  {supportNotes[business.id] && (
                    <p className="mt-2 text-xs text-gray-600">
                      Last updated by {supportNotes[business.id].updatedBy} on{" "}
                      {supportNotes[business.id].updatedAtLabel}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">
              Platform Audit Log
            </h2>
            <button
              onClick={() => void loadSuperAdminData()}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm hover:bg-gray-50"
            >
              Refresh log
            </button>
          </div>

          {auditLogs.length === 0 && (
            <p className="text-sm text-gray-600">
              No platform actions logged yet.
            </p>
          )}

          <div className="space-y-3">
            {auditLogs.map((entry) => (
              <div
                key={entry.id}
                className="rounded-lg border border-gray-200 p-3"
              >
                <p className="text-sm font-semibold text-gray-900">
                  {entry.action}
                </p>
                <p className="text-xs text-gray-600">Target: {entry.target}</p>
                {entry.details && (
                  <p className="mt-1 text-xs text-gray-700">{entry.details}</p>
                )}
                <p className="mt-2 text-xs text-gray-500">
                  {entry.actorEmail} • {entry.createdAtLabel}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
