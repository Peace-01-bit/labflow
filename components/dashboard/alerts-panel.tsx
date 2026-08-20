import Link from "next/link";
import { AlertTriangleIcon } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatDate, formatPercent } from "@/lib/format";
import type { Alerts } from "@/lib/types";

export function AlertsPanel({ alerts }: { alerts: Alerts }) {
  const total = alerts.lowStock.length + alerts.nearExpiry.length;
  const hasReason = alerts.topRejectionReason !== null;

  if (total === 0 && !hasReason) {
    return (
      <Card
        title="Alerts"
        subtitle="Operational attention required"
        action={<AlertTriangleIcon className="h-5 w-5 text-success" />}
      >
        <div className="flex items-center gap-3 rounded-control border border-success-soft bg-success-faint px-4 py-3 text-sm text-success">
          <span className="text-lg">✓</span> All clear — no low stock, expiring
          reagents, or rejection concerns.
        </div>
      </Card>
    );
  }

  return (
    <Card
      title="Alerts"
      subtitle="Operational attention required"
      action={
        <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-danger px-1.5 text-xs font-bold text-white">
          {total}
        </span>
      }
    >
      <ul className="space-y-3">
        {alerts.lowStock.length > 0 && (
          <li>
            <p className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-text">
              <AlertTriangleIcon className="h-4 w-4 text-danger" />
              Low stock reagents
              <Badge tone="red" className="ml-auto">
                {alerts.lowStock.length}
              </Badge>
            </p>
            <ul className="space-y-1.5">
              {alerts.lowStock.slice(0, 4).map((r) => (
                <li
                  key={r.id}
                  className="flex items-center justify-between rounded-control border border-danger-soft bg-danger-faint px-3 py-1.5 text-sm"
                >
                  <span className="text-text">
                    {r.reagent}
                    <span className="ml-1.5 text-xs text-muted">{r.brand}</span>
                  </span>
                  <span className="text-xs font-semibold text-danger">
                    {r.quantity} left · min {r.minStock}
                  </span>
                </li>
              ))}
            </ul>
          </li>
        )}

        {alerts.nearExpiry.length > 0 && (
          <li>
            <p className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-text">
              <AlertTriangleIcon className="h-4 w-4 text-warning" />
              Expiring within 30 days
              <Badge tone="amber" className="ml-auto">
                {alerts.nearExpiry.length}
              </Badge>
            </p>
            <ul className="space-y-1.5">
              {alerts.nearExpiry.slice(0, 4).map((r) => (
                <li
                  key={r.id}
                  className="flex items-center justify-between rounded-control border border-warning-soft bg-warning-faint px-3 py-1.5 text-sm"
                >
                  <span className="text-text">{r.reagent}</span>
                  <span className="text-xs font-semibold text-warning">
                    expires {formatDate(r.expiryDate)}
                  </span>
                </li>
              ))}
            </ul>
          </li>
        )}

        {alerts.topRejectionReason && (
          <li className="rounded-control border border-border bg-surface-muted px-3 py-2.5">
            <p className="text-sm text-muted">
              Top rejection reason:{" "}
              <span className="font-semibold text-text">
                {alerts.topRejectionReason.reason}
              </span>{" "}
              ({alerts.topRejectionReason.count}×)
            </p>
            <p className="mt-0.5 text-xs text-subtle">
              Overall rejection rate:{" "}
              {formatPercent(alerts.overallRejectionRate)}
            </p>
            <Link
              href="/rejections"
              className="mt-1 inline-block text-xs font-medium text-primary hover:text-primary-hover"
            >
              Review rejection details →
            </Link>
          </li>
        )}
      </ul>
    </Card>
  );
}