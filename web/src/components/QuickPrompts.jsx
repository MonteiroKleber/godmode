import { useI18n } from '../hooks/useI18n';
import { QUICK_PROMPTS } from '../utils/demoScripts';
import './QuickPrompts.css';

export function QuickPrompts({ onSelect, disabled }) {
  const { lang, t } = useI18n();
  const prompts = QUICK_PROMPTS[lang] || QUICK_PROMPTS.en;

  return (
    <div className="quick-prompts">
      <div className="quick-title">{t('quick.title')}</div>
      <div className="prompts-list">
        {prompts.map((prompt, idx) => (
          <button
            key={idx}
            className="prompt-chip"
            onClick={() => onSelect(prompt)}
            disabled={disabled}
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
}
