import type { Asset } from "@/lib/mock-assets";
import { Card } from "@/components/ui/card";
import { formatNum } from "@/lib/utils";
import { CalendarDays, Hammer, Key, Ruler, Layers, Tag } from "lucide-react";

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-md bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-sm">
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <div className="text-xs uppercase tracking-wider text-white/80">
          {label}
        </div>
        <div className="text-sm font-semibold text-white">{value}</div>
      </div>
    </div>
  );
}

export function AssetInfoPanel({ asset }: { asset: Asset }) {
  return (
    <Card className="relative overflow-hidden border-0 p-0 text-white">
      {asset.imageUrl && (
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${asset.imageUrl})` }}
          aria-hidden
        />
      )}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(6,19,64,0.88) 0%, rgba(6,19,64,0.95) 100%)",
        }}
        aria-hidden
      />

      <div className="relative p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-wider text-white/70">
              {asset.name} · {asset.city}
            </div>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
              {asset.street}
            </h1>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-6">
          <Stat icon={CalendarDays} label="Built" value={String(asset.yearBuilt)} />
          <Stat icon={Hammer} label="Last renovation" value={String(asset.lastRenovation)} />
          <Stat icon={Key} label="Acquired" value={String(asset.acquired)} />
          <Stat icon={Ruler} label="Total area" value={`${formatNum(asset.totalSqm)} m²`} />
          <Stat icon={Layers} label="Floors" value={String(asset.floors)} />
          <Stat icon={Tag} label="Class" value={asset.assetClass} />
        </div>

       
      </div>
    </Card>
  );
}
