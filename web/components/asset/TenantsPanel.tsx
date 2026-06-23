"use client";

import { useState } from "react";
import type { Asset, Tenant } from "@/lib/mock-assets";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatNum } from "@/lib/utils";
import { Building, Clock, Ruler } from "lucide-react";

export function TenantsPanel({ asset }: { asset: Asset }) {
  const [tenants] = useState<Tenant[]>(asset.tenants);
  const [occupied] = useState(asset.occupiedUnits);
  const [total] = useState(asset.totalUnits);

  const pct = total > 0 ? Math.round((occupied / total) * 100) : 0;

  return (
    <Card className="flex h-full flex-col p-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Tenants</h2>
          <p className="text-xs text-muted-foreground">
            Current leases in this building
          </p>
        </div>
      </div>

      <div className="mt-4 flex-1 space-y-2 overflow-y-auto pr-1">
        {tenants.map((t, i) => (
          <div
            key={i}
            className="flex items-center justify-between gap-3 rounded-md border border-border p-3"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
                <Building className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-semibold text-foreground">
                  {t.name}
                </div>
                <div className="mt-0.5 flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {t.monthsLeft} months left
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Ruler className="h-3 w-3" /> {formatNum(t.areaSqm)} m²
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 border-t border-border pt-4">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-foreground">Occupancy Rate</span>
          <span className="font-semibold text-foreground">
            {occupied}/{total}
            <span className="ml-2 text-xs text-muted-foreground">({pct}%)</span>
          </span>
        </div>
        <Progress value={pct} className="mt-2" />
      </div>
    </Card>
  );
}

