"use client";

import { ReactNode, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";
import {
  featureEnabled,
  getBusinessBySlug,
  getMembershipByEmail,
  TenantBusiness,
  TenantMembership,
} from "@/lib/tenant";
import { FEATURE_CATALOG } from "@/lib/feature-catalog";

type TenantGateProps = {
  slug: string;
  requiredFeature?: string;
  children: ReactNode;
};

export function TenantGate({
  slug,
  requiredFeature,
  children,
}: TenantGateProps) {
  const [loading, setLoading] = useState(true);
  const [business, setBusiness] = useState<TenantBusiness | null>(null);
  const [membership, setMembership] = useState<TenantMembership | null>(null);
  const [message, setMessage] = useState("Loading business portal...");

  const requiredFeatureLabel = useMemo(() => {
    if (!requiredFeature) return null;
    return (
      FEATURE_CATALOG.find((feature) => feature.id === requiredFeature)?.name ||
      requiredFeature
    );
  }, [requiredFeature]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user?.email) {
        setMessage("Login required.");
        setLoading(false);
        return;
      }

      try {
        const loadedBusiness = await getBusinessBySlug(slug);
        if (!loadedBusiness) {
          setMessage("Business not found.");
          setBusiness(null);
          setMembership(null);
          setLoading(false);
          return;
        }

        const loadedMembership = await getMembershipByEmail(
          loadedBusiness.id,
          user.email,
        );

        setBusiness(loadedBusiness);
        setMembership(loadedMembership);

        if (
          !loadedMembership &&
          user.email.toLowerCase() !== loadedBusiness.ownerEmail.toLowerCase()
        ) {
          setMessage("You do not have access to this business portal.");
          setLoading(false);
          return;
        }

        if (
          requiredFeature &&
          !featureEnabled(loadedBusiness.features, requiredFeature)
        ) {
          setMessage(
            `The ${requiredFeatureLabel || requiredFeature} feature is disabled for this business.`,
          );
          setLoading(false);
          return;
        }

        setMessage("");
      } catch (error) {
        console.error(error);
        setMessage("Failed to load business portal.");
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [requiredFeature, requiredFeatureLabel, slug]);

  if (loading) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-4 text-sm text-gray-600">
        {message}
      </div>
    );
  }

  if (message) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-4 text-sm text-gray-700">
        <p className="font-semibold text-gray-900 mb-1">Tenant access</p>
        <p>{message}</p>
        {business && (
          <div className="mt-3 text-xs text-gray-500">
            <p>Business: {business.name}</p>
            <p>Plan: {business.plan}</p>
            <p>Role: {membership?.role || "owner / invite pending"}</p>
          </div>
        )}
      </div>
    );
  }

  return <>{children}</>;
}
