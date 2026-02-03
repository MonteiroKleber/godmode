import { useI18n } from '../hooks/useI18n';
import './DemoScriptSelector.css';

export function DemoScriptSelector({ onSelect, disabled }) {
  const { t } = useI18n();

  const scripts = [
    { id: 'ceo', label: t('demo.ceo') },
    { id: 'compliance', label: t('demo.compliance') },
    { id: 'ops', label: t('demo.ops') }
  ];

  return (
    <div className="demo-selector">
      <div className="demo-title">{t('demo.select')}</div>
      <div className="demo-buttons">
        {scripts.map(script => (
          <button
            key={script.id}
            className="demo-btn"
            onClick={() => onSelect(script.id)}
            disabled={disabled}
          >
            {script.label}
          </button>
        ))}
      </div>
    </div>
  );
}
