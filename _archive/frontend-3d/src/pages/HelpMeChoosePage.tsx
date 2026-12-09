import { useTranslation } from 'react-i18next';
import { PhaseShell } from '@/components/ui/PhaseShell';

export default function HelpMeChoosePage() {
  const { t } = useTranslation();
  return (
    <PhaseShell title={t('nav.help')} phase={5}>
      A short wizard - four or five questions - ending in a recommendation.
    </PhaseShell>
  );
}
