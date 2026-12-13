"use client";

import { useState } from "react";
import { MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BottomSheet, EmptyState, Field, PageHeader } from "@/components/kit";
import { deleteVenue, saveVenue, uid, useApp } from "@/lib/store";
import type { Venue } from "@/lib/types";

export default function Venues() {
  const s = useApp()!;
  const [edit, setEdit] = useState<Venue | null>(null);
  const blank = (): Venue => ({ id: uid(), name: "", address: "", postcode: "" });

  return (
    <>
      <PageHeader
        title="Venues"
        subtitle="Places you play. Each session has a usual venue, and you can move any single week."
        action={
          <Button onClick={() => setEdit(blank())}>
            <Plus /> Add
          </Button>
        }
      />
      {s.venues.length === 0 ? (
        <EmptyState icon={<MapPin className="size-6" />} title="No venues yet" action={<Button onClick={() => setEdit(blank())}>Add a venue</Button>} />
      ) : (
        <ul className="divide-y rounded-2xl border bg-card">
          {s.venues.map((v) => {
            const uses = s.series.filter((x) => x.venueId === v.id).length + s.occurrences.filter((o) => o.overrides.venueId === v.id).length;
            return (
              <li key={v.id} className="flex items-center gap-3 px-4 py-3">
                <MapPin className="size-5 shrink-0 text-primary" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{v.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {v.address} {v.postcode} · {uses ? `${uses} session${uses > 1 ? "s" : ""}` : "not used"}
                  </p>
                </div>
                <Button variant="ghost" size="icon" aria-label={`Edit ${v.name}`} onClick={() => setEdit(v)}>
                  <Pencil className="size-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete ${v.name}`}
                  onClick={() => {
                    const err = deleteVenue(v.id);
                    if (err) toast.error(err);
                    else toast("Venue deleted", { action: { label: "Undo", onClick: () => saveVenue(v) } });
                  }}
                >
                  <Trash2 className="size-4" />
                </Button>
              </li>
            );
          })}
        </ul>
      )}

      <BottomSheet
        open={!!edit}
        onClose={() => setEdit(null)}
        title={edit && s.venues.some((v) => v.id === edit.id) ? "Edit venue" : "New venue"}
        footer={
          <>
            <Button variant="outline" size="lg" onClick={() => setEdit(null)}>
              Cancel
            </Button>
            <Button
              size="lg"
              disabled={!edit?.name.trim()}
              onClick={() => {
                if (edit) saveVenue({ ...edit, name: edit.name.trim(), postcode: edit.postcode.trim().toUpperCase() });
                setEdit(null);
                toast.success("Venue saved");
              }}
            >
              Save
            </Button>
          </>
        }
      >
        {edit && (
          <div className="space-y-4">
            <Field label="Name" htmlFor="vn">
              <Input id="vn" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} placeholder="e.g. Meadway Sports Centre" />
            </Field>
            <Field label="Address" htmlFor="va">
              <Input id="va" value={edit.address} onChange={(e) => setEdit({ ...edit, address: e.target.value })} />
            </Field>
            <Field label="Postcode" htmlFor="vp" hint="Used for the map link players tap.">
              <Input id="vp" value={edit.postcode} onChange={(e) => setEdit({ ...edit, postcode: e.target.value })} />
            </Field>
          </div>
        )}
      </BottomSheet>
    </>
  );
}
