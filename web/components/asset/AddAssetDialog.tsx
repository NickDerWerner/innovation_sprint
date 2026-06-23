"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Plus, Building2, Check } from "lucide-react";
import type { Asset } from "@/lib/mock-assets";

type Props = {
  pool: Asset[];
  assignedIds: string[];
  onAssign: (id: string) => void;
};

export function AddAssetDialog({ pool, assignedIds, onAssign }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = pool.filter((a) => {
    const q = query.toLowerCase();
    return (
      a.street.toLowerCase().includes(q) ||
      a.city.toLowerCase().includes(q) ||
      a.manager.toLowerCase().includes(q) ||
      a.name.toLowerCase().includes(q)
    );
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="group block h-full w-full text-left">
          <Card className="flex h-full min-h-[180px] flex-col items-center justify-center gap-2 border-dashed p-5 text-muted-foreground transition-all hover:border-accent-foreground/40 hover:bg-secondary/40 hover:text-foreground">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-dashed border-current">
              <Plus className="h-5 w-5" />
            </div>
            <span className="text-sm font-medium">Add Asset</span>
            <span className="text-xs">Cover for an absent colleague</span>
          </Card>
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add an asset</DialogTitle>
          <DialogDescription>
            Pick an asset from another manager's portfolio to cover while
            they're away.
          </DialogDescription>
        </DialogHeader>
        <Input
          placeholder="Search by address, city, or manager…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
          {filtered.length === 0 && (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No matching assets.
            </p>
          )}
          {filtered.map((a) => {
            const assigned = assignedIds.includes(a.id);
            return (
              <div
                key={a.id}
                className="flex items-center justify-between gap-3 rounded-md border border-border p-3"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
                    <Building2 className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-foreground">
                      {a.street}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {a.city} · Managed by {a.manager}
                    </div>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant={assigned ? "secondary" : "default"}
                  disabled={assigned}
                  onClick={() => {
                    onAssign(a.id);
                  }}
                >
                  {assigned ? (
                    <>
                      <Check className="mr-1 h-4 w-4" /> Added
                    </>
                  ) : (
                    "Assign to me"
                  )}
                </Button>
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
