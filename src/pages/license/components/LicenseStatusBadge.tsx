import type { EffectiveLicenseStatus, RequestStatus } from "@/entities/licensing";

type BadgeStatus = EffectiveLicenseStatus | RequestStatus;

const COLORS: Record<BadgeStatus, string> = {
  active: "bg-green-50 text-green-700 border-green-100",
  expiring: "bg-amber-50 text-amber-700 border-amber-100",
  scheduled: "bg-blue-50 text-blue-700 border-blue-100",
  expired: "bg-gray-100 text-gray-600 border-gray-200",
  suspended: "bg-orange-50 text-orange-700 border-orange-100",
  cancelled: "bg-red-50 text-red-600 border-red-100",
  pending: "bg-amber-50 text-amber-700 border-amber-100",
  approved: "bg-green-50 text-green-700 border-green-100",
  declined: "bg-red-50 text-red-600 border-red-100",
  withdrawn: "bg-gray-100 text-gray-600 border-gray-200",
};

export function LicenseStatusBadge({ status, label }: { status: BadgeStatus; label: string }) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-md border px-2 py-0.5 text-xs ${COLORS[status]}`}>
      {label}
    </span>
  );
}
