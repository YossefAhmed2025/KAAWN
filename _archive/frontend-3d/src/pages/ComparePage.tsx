import { useTranslation } from 'react-i18next';
import { PhaseShell } from '@/components/ui/PhaseShell';

export default function ComparePage() {
  const { t } = useTranslation();
  return (
    <PhaseShell title={t('nav.compare')} phase={5}>
      Two or three products side by side, with the differing specs highlighted.
    </PhaseShell>
  );
}
