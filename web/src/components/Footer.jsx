import { useI18n } from '../hooks/useI18n';
import './Footer.css';

export function Footer() {
  const { t } = useI18n();

  return (
    <div className="footer">
      <span className="disclaimer">{t('footer.disclaimer')}</span>
    </div>
  );
}
