import type { Locale } from '@/lib/i18n';
import { PublicInformation } from '@/components/ui/PublicInformation';

export default function ContactContent({ locale }: { locale: Locale }) {
  return <PublicInformation locale={locale} kind="contact" />;
}
