import { useI18n } from '../hooks/useI18n';
import './StatusBar.css';

export function StatusBar() {
  const { t, lang, toggleLang } = useI18n();

  return (
    <div className="status-bar">
      <div className="status-items">
        <span className="status-item agent">{t('status.agent')}</span>
        <span className="status-item mode">{t('status.mode')}</span>
        <span className="status-item rollback">{t('status.rollback')}</span>
        <span className="status-item accountability">{t('status.accountability')}</span>
      </div>
      <button className="lang-toggle" onClick={toggleLang}>
        {lang.toUpperCase()}
      </button>
    </div>
  );
}
