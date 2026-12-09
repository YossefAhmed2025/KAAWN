import { useTranslation } from 'react-i18next';
import { PhaseShell } from '@/components/ui/PhaseShell';

export default function OrdersPage() {
  const { t } = useTranslation();
  return (
    <PhaseShell title={t('nav.orders')} phase={4}>
      Status timeline: placed, confirmed, shipped, delivered.
    </PhaseShell>
  );
}
