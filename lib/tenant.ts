import { collection, doc, getDoc, getDocs, limit, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { FeatureFlags, normalizeFeatureFlags } from '@/lib/feature-catalog';

export type TenantBusiness = {
  id: string;
  name: string;
  slug: string;
  ownerEmail: string;
  plan: string;
  status: string;
  features: FeatureFlags;
};

export type TenantMembership = {
  id: string;
  businessId: string;
  email: string;
  role: 'owner' | 'admin' | 'staff' | 'sales_rep' | 'customer';
  status: 'invited' | 'active' | 'suspended';
};

function membershipDocId(businessId: string, email: string): string {
  return `${businessId}__${email.trim().toLowerCase()}`;
}

export async function getBusinessBySlug(slug: string): Promise<TenantBusiness | null> {
  const normalized = slug.trim().toLowerCase();
  if (!normalized) return null;

  const ref = collection(db, 'businesses');
  const snapshot = await getDocs(query(ref, where('slug', '==', normalized), limit(1)));
  if (snapshot.empty) return null;

  const doc = snapshot.docs[0];
  const data = doc.data();

  return {
    id: doc.id,
    name: String(data.name || 'Untitled Business'),
    slug: String(data.slug || normalized),
    ownerEmail: String(data.ownerEmail || ''),
    plan: String(data.plan || 'basic'),
    status: String(data.status || 'active'),
    features: normalizeFeatureFlags(data.features as FeatureFlags | undefined),
  };
}

export async function getMembershipByEmail(
  businessId: string,
  email: string,
): Promise<TenantMembership | null> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;

  const memberRef = doc(db, 'businessMembers', membershipDocId(businessId, normalized));
  const memberSnap = await getDoc(memberRef);

  if (memberSnap.exists()) {
    const data = memberSnap.data();
    return {
      id: memberSnap.id,
      businessId: String(data.businessId || businessId),
      email: String(data.email || normalized),
      role: (data.role || 'staff') as TenantMembership['role'],
      status: (data.status || 'invited') as TenantMembership['status'],
    };
  }

  const ref = collection(db, 'businessMembers');
  const snapshot = await getDocs(
    query(
      ref,
      where('businessId', '==', businessId),
      where('email', '==', normalized),
      limit(1),
    ),
  );

  if (snapshot.empty) return null;

  const doc = snapshot.docs[0];
  const data = doc.data();

  return {
    id: doc.id,
    businessId: String(data.businessId || businessId),
    email: String(data.email || normalized),
    role: (data.role || 'staff') as TenantMembership['role'],
    status: (data.status || 'invited') as TenantMembership['status'],
  };
}

export function featureEnabled(features: FeatureFlags | undefined, featureId: string): boolean {
  return Boolean(normalizeFeatureFlags(features)[featureId]);
}
