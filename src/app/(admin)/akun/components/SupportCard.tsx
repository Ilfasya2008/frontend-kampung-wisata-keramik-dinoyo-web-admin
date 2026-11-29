import { Headset } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import { IconTile } from "@/components/ui/IconTile";

export function SupportCard() {
  return (
    <section className="flex flex-col gap-5 rounded-2xl bg-secondary-container/40 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="flex min-w-0 items-start gap-4">
        <IconTile tone="solid-secondary" size="lg">
          <Headset />
        </IconTile>
        <div className="min-w-0">
          <h2 className="text-xl leading-7 font-semibold text-on-surface">Pusat Bantuan Akses &amp; Verifikasi Pengrajin</h2>
          <p className="mt-1 max-w-2xl text-sm leading-[22px] text-on-surface-variant">
            Hubungi tim sekretariat paguyuban jika pengrajin kesulitan login, lupa nomor WhatsApp pemulihan, atau memerlukan penggantian
            kepemilikan toko keramik.
          </p>
        </div>
      </div>
      <a
        href="https://wa.me/6281235531979"
        target="_blank"
        rel="noreferrer"
        className={buttonClasses({ variant: "secondary", size: "lg" }, "self-start sm:self-center")}
      >
        Hubungi Sekretariat Dinoyo
      </a>
    </section>
  );
}
