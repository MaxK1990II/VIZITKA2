import type { Locale } from "@/lib/i18n/locale";
import { buildPressCollectionJsonLd, serializeJsonLd } from "@/lib/seo";

export function PressJsonLd({ locale }: { locale: Locale }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildPressCollectionJsonLd(locale)) }}
    />
  );
}
