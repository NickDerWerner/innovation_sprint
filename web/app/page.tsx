"use client";

import { useState } from "react";
import { INITIAL_ASSETS, ASSET_POOL } from "@/lib/mock-assets";
import { AssetCard } from "@/components/asset/AssetCard";
import { AddAssetDialog } from "@/components/asset/AddAssetDialog";
import { LogOut } from "lucide-react";

// The one building backed by the real, source-cited lease engine. Clicking it
// drills into the live cockpit (Grüne Erde dossier); the rest are demo data.
const REAL_BUILDING_ID = "breite-2-stuttgart";
const hrefFor = (id: string) => (id === REAL_BUILDING_ID ? "/cockpit" : `/assets/${id}`);
const badgeFor = (id: string) =>
  id === REAL_BUILDING_ID
    ? { label: "Live-Daten", live: true }
    : { label: "Demo-Daten" };

export default function PortfolioPage() {
  const [extraIds, setExtraIds] = useState<string[]>([]);
  const [hiddenIds, setHiddenIds] = useState<string[]>([]);

  const extras = ASSET_POOL.filter((a) => extraIds.includes(a.id));
  const visible = [...INITIAL_ASSETS, ...extras].filter((a) => !hiddenIds.includes(a.id));

  const handleDelete = (id: string) => {
    setHiddenIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setExtraIds((prev) => prev.filter((x) => x !== id));
  };

  return (
    <div className="font-serif min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="flex items-center justify-between px-8 py-6">
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              Immobilienverwaltung
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">Ihre Assets</h1>
          </div>
          <div className="text-right text-sm">
            <div className="font-medium text-foreground">Anna Becker</div>
            <div className="text-xs text-muted-foreground">Senior Asset Manager</div>
            <button
              type="button"
              className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
            >
              <LogOut className="h-3 w-3" /> Abmelden
            </button>
          </div>
        </div>
      </header>

      <main className="px-8 py-8">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-foreground">Verwaltete Objekte</h2>
          <p className="text-sm text-muted-foreground">
            {visible.length} Objekte in Ihrer Verwaltung
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((a) => (
            <AssetCard
              key={a.id}
              asset={a}
              href={hrefFor(a.id)}
              badge={badgeFor(a.id)}
              onDelete={handleDelete}
            />
          ))}
          <AddAssetDialog
            pool={ASSET_POOL}
            assignedIds={extraIds}
            onAssign={(id) => {
              setHiddenIds((prev) => prev.filter((x) => x !== id));
              setExtraIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
            }}
          />
        </div>
      </main>
    </div>
  );
}
