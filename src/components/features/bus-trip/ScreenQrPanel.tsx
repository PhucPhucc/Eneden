import { ScanLineIcon, SmartphoneIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { ScreenCard } from "./ScreenCard";

/** The boarding QR code on white, above the yellow call to action. */
export function ScreenQrPanel({ qr }: { qr: string }) {
  const t = useTranslations("busTrip.screen");
  return (
    <ScreenCard
      icon={ScanLineIcon}
      title={t("scanTitle")}
      bodyClassName="flex flex-col items-center gap-3 p-3.5"
    >
      {/* White plate with its own quiet zone so phones read it from afar. */}
      <div
        className="w-full max-w-64 lg:max-w-40 xl:max-w-44 rounded-2xl bg-white p-2.5 shadow-trip ring-1 ring-trip-earth/10 [&>svg]:h-auto [&>svg]:w-full"
        dangerouslySetInnerHTML={{ __html: qr }}
      />
      <p className="flex w-full items-center justify-center gap-3 rounded-2xl bg-trip-sun px-4 py-2 text-center text-lg font-extrabold text-trip-earth shadow-trip">
        <SmartphoneIcon aria-hidden className="size-6 shrink-0" />
        {t("scan")}
      </p>
    </ScreenCard>
  );
}
