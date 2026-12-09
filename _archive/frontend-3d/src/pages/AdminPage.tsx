import { useTranslation } from 'react-i18next';
import { PhaseShell } from '@/components/ui/PhaseShell';

export default function AdminPage() {
  const { t } = useTranslation();
  return (
    <PhaseShell title={t('nav.admin')} phase={6}>
      Products CRUD including GLB upload, orders, customers, stock and sales charts.
    </PhaseShell>
  );
}
