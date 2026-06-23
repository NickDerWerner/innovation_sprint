import Link from "next/link";
import { getBuildingRentRoll } from "@/lib/records";
import { INITIAL_ASSETS } from "@/lib/mock-assets";
import { AssetInfoPanel } from "@/components/asset/AssetInfoPanel";
import LeaseTable from "@/components/LeaseTable";
import { ArrowLeft } from "lucide-react";

export default function CockpitPage() {
  const asset = INITIAL_ASSETS.find((a) => a.id === "breite-2-stuttgart")!;
  const rows = getBuildingRentRoll();

  return (
    <div className="font-serif min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="flex items-center justify-between px-8 py-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Back to assets
          </Link>
          <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Live-Daten</div>
        </div>
      </header>

      <main className="space-y-4 px-8 py-6">
        <AssetInfoPanel asset={asset} />

        <div className="card">
          <LeaseTable rows={rows} />
        </div>
      </main>
    </div>
  );
}
