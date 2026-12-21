import { notFound } from "next/navigation";
import { PressArchive } from "@/components/press-archive";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locale";
import { buildPressMetadata } from "@/lib/page-metadata";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale) || locale === DEFAULT_LOCALE) notFound();
  return buildPressMetadata(locale);
}

export default async function LocalizedPress({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale) || locale === DEFAULT_LOCALE) notFound();
  return <PressArchive locale={locale} />;
}
