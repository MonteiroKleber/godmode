import { useI18n } from '../hooks/useI18n';
import './ModeSelector.css';

export function ModeSelector({ mode, onModeChange, demoRunning, onStopDemo }) {
  const { t } = useI18n();

  return (
    <div className="mode-selector">
      <div className="mode-buttons">
        <button
          className={`mode-btn ${mode === 'free' ? 'active' : ''}`}
          onClick={() => onModeChange('free')}
          disabled={demoRunning}
        >
          {t('mode.free')}
        </button>
        <button
          className={`mode-btn ${mode === 'demo' ? 'active' : ''}`}
          onClick={() => onModeChange('demo')}
          disabled={demoRunning}
        >
          {t('mode.demo')}
        </button>
      </div>
      {demoRunning && (
        <button className="stop-btn" onClick={onStopDemo}>
          {t('demo.stop')}
        </button>
      )}
    </div>
  );
}
