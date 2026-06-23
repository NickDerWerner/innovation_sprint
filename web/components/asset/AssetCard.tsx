"use client";

import { useState } from "react";
import Link from "next/link";
import type { Asset } from "@/lib/mock-assets";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { MapPin, User, Trash2 } from "lucide-react";

export function AssetCard({
  asset,
  href,
  badge,
  onDelete,
}: {
  asset: Asset;
  href: string;
  badge?: { label: string; live?: boolean };
  onDelete: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="group relative">
      <Link href={href} className="block">
        <Card className="h-full overflow-hidden p-0 transition-all hover:border-accent-foreground/30 hover:shadow-md">
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-secondary">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={asset.imageUrl}
              alt={`${asset.street}, ${asset.city}`}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <span className="absolute left-3 top-3 rounded-md bg-background/85 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-foreground backdrop-blur">
              {asset.name}
            </span>
            {badge && (
              <span
                className={`absolute bottom-3 left-3 rounded-md px-2 py-1 text-[10px] font-semibold uppercase tracking-wider backdrop-blur ${
                  badge.live
                    ? "bg-emerald-600/90 text-white"
                    : "bg-background/85 text-muted-foreground"
                }`}
              >
                {badge.label}
              </span>
            )}
          </div>
          <div className="p-5">
            <h3 className="text-lg font-semibold text-foreground">
              {asset.street}
            </h3>
            <div className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" />
              <span>{asset.city}</span>
            </div>
            <div className="mt-4 flex items-center gap-1.5 border-t border-border pt-3 text-xs text-muted-foreground">
              <User className="h-3.5 w-3.5" />
              <span>Managed by {asset.manager}</span>
            </div>
          </div>
        </Card>
      </Link>

      <Button
        type="button"
        size="icon"
        variant="secondary"
        aria-label="Delete asset"
        className="absolute right-3 top-3 h-8 w-8 opacity-90 shadow-sm hover:opacity-100"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
      >
        <Trash2 className="h-4 w-4" />
      </Button>

      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this asset?</AlertDialogTitle>
            <AlertDialogDescription>
              {asset.street}, {asset.city} will no longer appear in your
              dashboard. You can re-add it later from the asset pool.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => onDelete(asset.id)}>
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
