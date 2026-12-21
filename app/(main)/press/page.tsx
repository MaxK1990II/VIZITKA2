import { PressArchive } from "@/components/press-archive";
import { buildPressMetadata } from "@/lib/page-metadata";

export const metadata = buildPressMetadata("ru");

export default function PressPage() {
  return <PressArchive locale="ru" />;
}
