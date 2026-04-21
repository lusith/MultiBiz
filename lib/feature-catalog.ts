export type FeatureDefinition = {
  id: string;
  name: string;
  description: string;
  required: boolean;
  includedInBasic: boolean;
};

export const FEATURE_CATALOG: FeatureDefinition[] = [
  {
    id: 'dashboard',
    name: 'Dashboard',
    description: 'Business overview and KPI cards.',
    required: true,
    includedInBasic: true,
  },
  {
    id: 'orders',
    name: 'Order Management',
    description: 'Create and track orders.',
    required: true,
    includedInBasic: true,
  },
  {
    id: 'inventory',
    name: 'Inventory',
    description: 'Manage products and stock levels.',
    required: true,
    includedInBasic: true,
  },
  {
    id: 'customers',
    name: 'Customer Management',
    description: 'Store customer details and histories.',
    required: true,
    includedInBasic: true,
  },
  {
    id: 'analytics',
    name: 'Analytics',
    description: 'Sales and operational reports.',
    required: true,
    includedInBasic: true,
  },
  {
    id: 'settings',
    name: 'Business Settings',
    description: 'Update business profile and preferences.',
    required: true,
    includedInBasic: true,
  },
  {
    id: 'whatsappMessaging',
    name: 'WhatsApp Messaging',
    description: 'Send WhatsApp updates to customers.',
    required: false,
    includedInBasic: false,
  },
  {
    id: 'teamManagement',
    name: 'Team Management',
    description: 'Manage internal users and roles.',
    required: false,
    includedInBasic: false,
  },
  {
    id: 'salesReps',
    name: 'Sales Rep Portal',
    description: 'Rep-focused pages and assignments.',
    required: false,
    includedInBasic: false,
  },
  {
    id: 'customerPortal',
    name: 'Customer Portal',
    description: 'Customer self-service pages.',
    required: false,
    includedInBasic: false,
  },
  {
    id: 'advancedReports',
    name: 'Advanced Reports',
    description: 'Advanced and exportable reporting.',
    required: false,
    includedInBasic: false,
  },
  {
    id: 'apiAccess',
    name: 'API Access',
    description: 'External integrations and API usage.',
    required: false,
    includedInBasic: false,
  },
];

export type FeatureFlags = Record<string, boolean>;

export function getDefaultFeatureFlags(): FeatureFlags {
  return FEATURE_CATALOG.reduce<FeatureFlags>((acc, feature) => {
    acc[feature.id] = feature.required || feature.includedInBasic;
    return acc;
  }, {});
}

export function normalizeFeatureFlags(flags?: FeatureFlags): FeatureFlags {
  const merged = { ...getDefaultFeatureFlags(), ...(flags || {}) };

  for (const feature of FEATURE_CATALOG) {
    if (feature.required) {
      merged[feature.id] = true;
    }
  }

  return merged;
}
