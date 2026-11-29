"use client";

import { BadgeCheck, ShieldCheck } from "lucide-react";
import { useId } from "react";
import { FormSection } from "@/components/ui/FormSection";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Toggle } from "@/components/ui/Toggle";
import { useUserAuth } from "@/lib/user-auth";
import type { TokoFormValues } from "@/types";
import type { UpdateField } from "./TokoForm";

const STATUS_OPTIONS = [
  { value: "menunggu", label: "Menunggu Review" },
  { value: "terverifikasi", label: "Terverifikasi" },
  { value: "nonaktif", label: "Nonaktif" },
] as const;

interface StatusSectionProps {
  values: TokoFormValues;
  updateField: UpdateField;
}

export function StatusSection({ values, updateField }: StatusSectionProps) {
  // Status & akreditasi adalah keputusan paguyuban; API mengabaikan field ini dari pengrajin.
  const isAdmin = useUserAuth().hasRole("admin");
  const statusId = useId();
  const isVerified = values.status === "terverifikasi";
  return (
    <FormSection title="Status & Akreditasi Paguyuban" description="Kontrol keterbukaan data di portal publik" icon={<ShieldCheck />}>
      <div className="flex flex-col divide-y divide-outline-variant/40">
        <div className="flex flex-col gap-2 pb-5">
          <div>
            <label htmlFor={statusId} className="text-sm font-semibold text-on-surface">
              Status Paguyuban
            </label>
            <p className="mt-0.5 text-xs leading-[18px] text-on-surface-variant">
              Menentukan tahap verifikasi &amp; visibilitas toko di direktori
            </p>
          </div>
          <Select
            value={values.status}
            onValueChange={(value) => {
              updateField("status", value as TokoFormValues["status"]);
              // Jaga konsistensi status ↔ visibilitas publik & akreditasi.
              if (value === "terverifikasi") updateField("aktifPublik", true);
              if (value === "menunggu" || value === "nonaktif") {
                updateField("aktifPublik", false);
                updateField("akreditasi", false);
              }
            }}
            disabled={!isAdmin}
          >
            <SelectTrigger id={statusId} className="w-full max-w-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="py-5">
          <Toggle
            label="Aktif di Direktori Publik"
            description={
              isVerified
                ? "Toko dapat ditemukan oleh wisatawan di peta & pencarian"
                : "Tersedia setelah toko berstatus Terverifikasi oleh Paguyuban"
            }
            checked={isVerified && values.aktifPublik}
            disabled={!isVerified}
            onChange={(checked) => updateField("aktifPublik", checked)}
          />
        </div>
        <div className="pt-5">
          <Toggle
            label="Akreditasi Paguyuban Terverifikasi"
            description="Tanda keaslian produk karya pengrajin binaan Dinoyo"
            tone="primary"
            checked={isVerified && values.akreditasi}
            disabled={!isAdmin || !isVerified}
            onChange={(checked) => updateField("akreditasi", checked)}
            adornment={<BadgeCheck className="size-4 text-secondary" aria-hidden />}
          />
        </div>
      </div>
    </FormSection>
  );
}
