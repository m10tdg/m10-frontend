// Licensing: plans defined by platform owners, licenses assigned to tenants.

export type PlanKind = "base" | "addon";
export type BillingPeriod = "monthly" | "annual";

export interface Plan {
  id: string;
  code: string;
  name: string;
  description: string;
  kind: PlanKind;
  features: string[];
  defaultSeats: number | null;
  maxSeats: number | null;
  monthlyTestRuns: number | null;
  /** null = custom pricing */
  priceCents: number | null;
  currency: string;
  billingPeriod: BillingPeriod;
  isPopular: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Owner view of a plan. */
export interface OwnerPlan extends Plan {
  isPublic: boolean;
  sortOrder: number;
  archived: boolean;
  activeLicenses: number;
}

export interface PlanInput {
  name: string;
  code?: string;
  description: string;
  kind: PlanKind;
  features: string[];
  defaultSeats: number | null;
  maxSeats: number | null;
  monthlyTestRuns: number | null;
  priceCents: number | null;
  currency: string;
  billingPeriod: BillingPeriod;
  isPublic: boolean;
  isPopular: boolean;
  sortOrder: number;
}

export type LicenseStatus = "active" | "suspended" | "cancelled";
/** What the license means today, from its status and dates. */
export type EffectiveLicenseStatus = "active" | "expiring" | "scheduled" | "expired" | "suspended" | "cancelled";

export interface OwnerLicense {
  id: string;
  tenantId: string;
  tenantName: string;
  planId: string;
  planName: string;
  planKind: PlanKind;
  planMaxSeats: number | null;
  seats: number | null;
  startsOn: string;
  endsOn: string | null;
  status: LicenseStatus;
  effectiveStatus: EffectiveLicenseStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
  tenantSeatsUsed: number;
}

export interface LicenseInput {
  seats?: number | null;
  startsOn?: string | null;
  endsOn?: string | null;
  notes?: string;
  status?: LicenseStatus;
}

export interface SeatSummary {
  /** false until the workspace has had a base license; then the limit applies. */
  enforced: boolean;
  total: number | null;
  used: number;
  available: number | null;
}

export type RequestStatus = "pending" | "approved" | "declined" | "withdrawn";

export interface LicenseRequest {
  id: string;
  tenantId: string;
  tenantName: string;
  planId: string;
  planName: string;
  planKind: PlanKind;
  seats: number | null;
  message: string;
  status: RequestStatus;
  responseNote: string;
  licenseId: string | null;
  createdAt: string;
  resolvedAt: string | null;
  requestedBy: { name: string; email: string } | null;
  /** Owner list only, for pending requests. */
  tenantSeats?: SeatSummary | null;
}

export interface TenantLicense {
  id: string;
  planId: string;
  seats: number | null;
  startsOn: string;
  endsOn: string | null;
  status: LicenseStatus;
  effectiveStatus: EffectiveLicenseStatus;
  createdAt: string;
  plan: Pick<
    Plan,
    "name" | "code" | "description" | "kind" | "features" | "monthlyTestRuns" | "maxSeats" | "priceCents" | "currency" | "billingPeriod"
  >;
}

export type LicenseAction =
  | "assigned"
  | "renewed"
  | "seats_changed"
  | "end_date_changed"
  | "start_date_changed"
  | "suspended"
  | "reactivated"
  | "cancelled"
  | "requested"
  | "request_approved"
  | "request_declined"
  | "request_withdrawn";

export interface LicenseEvent {
  id: string;
  licenseId: string | null;
  planName: string;
  action: LicenseAction;
  detail: Record<string, unknown>;
  actorKind: "owner" | "user";
  actorName: string;
  createdAt: string;
}

export interface LicenseOverview {
  seats: SeatSummary;
  licenses: TenantLicense[];
  plans: Plan[];
  requests: LicenseRequest[];
  history: LicenseEvent[];
}

/** A plan as shown on the public pricing page. */
export type PublicPlan = Pick<
  Plan,
  "id" | "name" | "description" | "kind" | "features" | "maxSeats" | "monthlyTestRuns" | "priceCents" | "currency" | "billingPeriod" | "isPopular"
>;
