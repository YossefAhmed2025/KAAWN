import { useTranslation } from 'react-i18next';
import { PhaseShell } from '@/components/ui/PhaseShell';

export default function CartPage() {
  const { t } = useTranslation();
  return (
    <PhaseShell title={t('nav.cart')} phase={4}>
      Order summary, shipping form, Stripe test payment, and a refundable deposit option
      for robots and vehicles.
    </PhaseShell>
  );
}
