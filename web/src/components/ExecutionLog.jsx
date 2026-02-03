import { useRef, useEffect } from 'react';
import { useI18n } from '../hooks/useI18n';
import './ExecutionLog.css';

export function ExecutionLog({ logs, onClear }) {
  const { t } = useI18n();
  const logEndRef = useRef(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="execution-log">
      <div className="log-header">
        <span className="log-title">{t('log.title')}</span>
        {logs.length > 0 && (
          <button className="clear-btn" onClick={onClear}>
            {t('clear')}
          </button>
        )}
      </div>
      <div className="log-entries">
        {logs.length === 0 ? (
          <div className="log-empty">No executions yet...</div>
        ) : (
          logs.map((entry, idx) => (
            <div key={idx} className="log-entry">
              <span className="log-time">{entry.time}</span>
              <span className="log-text">{entry.text}</span>
            </div>
          ))
        )}
        <div ref={logEndRef} />
      </div>
    </div>
  );
}
