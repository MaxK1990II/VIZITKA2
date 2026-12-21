import type { ReactNode } from "react";
import { LOCALE_META, type Locale } from "@/lib/i18n/locale";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/onest/wght.css";
import "@fontsource-variable/jetbrains-mono/wght.css";
import "@/app/globals.css";

export function SiteDocument({
  children,
  locale = "ru",
}: Readonly<{ children: ReactNode; locale?: Locale }>) {
  return (
    <html
      lang={LOCALE_META[locale].htmlLang}
      dir={locale === "ar" ? "rtl" : "ltr"}
      data-locale={locale}
    >
      <body>{children}</body>
    </html>
  );
}
