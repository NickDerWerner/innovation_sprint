import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { INITIAL_ASSETS, ASSET_POOL } from "@/lib/mock-assets";
import { AssetInfoPanel } from "@/components/asset/AssetInfoPanel";
import { TenantsPanel } from "@/components/asset/TenantsPanel";
import { ChatbotPlaceholder } from "@/components/asset/ChatbotPlaceholder";
import { ArrowLeft } from "lucide-react";

export default function AssetDetailPage({ params }: { params: { id: string } }) {
  // The real building has its own live cockpit; everything else is demo data.
  if (params.id === "breite-2-stuttgart") redirect("/cockpit");

  const asset = [...INITIAL_ASSETS, ...ASSET_POOL].find((a) => a.id === params.id);
  if (!asset) notFound();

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
          <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Demo-Daten</div>
        </div>
      </header>

      <main className="space-y-4 px-8 py-6">
        <AssetInfoPanel asset={asset} />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
          <div className="order-1 min-h-[520px] lg:order-2 lg:col-span-2">
            <ChatbotPlaceholder />
          </div>
          <div className="order-2 min-h-[520px] lg:order-1 lg:col-span-3">
            <TenantsPanel asset={asset} />
          </div>
        </div>
      </main>
    </div>
  );
}
