import { useState, useCallback, useRef } from 'react';
import { I18nProvider, useI18n } from './hooks/useI18n';
import { StatusBar } from './components/StatusBar';
import { ModeSelector } from './components/ModeSelector';
import { QuickPrompts } from './components/QuickPrompts';
import { DemoScriptSelector } from './components/DemoScriptSelector';
import { Chat } from './components/Chat';
import { ExecutionLog } from './components/ExecutionLog';
import { Footer } from './components/Footer';
import { sendChat, formatAgentContent, randomDelay, delay } from './utils/api';
import { DEMO_SCRIPTS } from './utils/demoScripts';
import './App.css';

function AppContent() {
  const { lang } = useI18n();
  const [mode, setMode] = useState('free');
  const [messages, setMessages] = useState([]);
  const [logs, setLogs] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [demoRunning, setDemoRunning] = useState(false);
  const demoAbortRef = useRef(false);

  const getTimestamp = () => {
    const now = new Date();
    return now.toLocaleTimeString('en-US', { hour12: false });
  };

  const addMessage = useCallback((role, content, raw) => {
    setMessages(prev => [...prev, {
      id: Date.now().toString() + Math.random(),
      role,
      content,
      raw,
      ts: Date.now()
    }]);
  }, []);

  const addLogs = useCallback((logLines) => {
    const time = getTimestamp();
    setLogs(prev => [
      ...prev,
      ...logLines.map(text => ({ time, text }))
    ]);
  }, []);

  const handleSend = useCallback(async (text) => {
    addMessage('user', text);
    setIsTyping(true);

    try {
      // Simulate typing delay
      await delay(300 + Math.random() * 400);

      const agent = await sendChat({
        lang,
        mode,
        userText: text,
        turnIndex: messages.length
      });

      const content = formatAgentContent(agent);
      addMessage('assistant', content, agent);
      addLogs(agent.log || []);

    } catch (error) {
      console.error('Chat error:', error);
      addMessage('assistant', '✓ Done\n  - Action executed\n  - No audit trail');
      addLogs(['EXEC: Fallback action completed']);
    } finally {
      setIsTyping(false);
    }
  }, [lang, mode, messages.length, addMessage, addLogs]);

  const handleQuickPrompt = useCallback((prompt) => {
    handleSend(prompt);
  }, [handleSend]);

  const runDemoScript = useCallback(async (scriptId) => {
    const script = DEMO_SCRIPTS[scriptId];
    if (!script) return;

    const prompts = script[lang] || script.en;
    setDemoRunning(true);
    demoAbortRef.current = false;

    for (let i = 0; i < prompts.length; i++) {
      if (demoAbortRef.current) break;

      const prompt = prompts[i];
      addMessage('user', prompt);

      await randomDelay(800, 1200);
      if (demoAbortRef.current) break;

      setIsTyping(true);
      await delay(400 + Math.random() * 300);
      if (demoAbortRef.current) {
        setIsTyping(false);
        break;
      }

      try {
        const agent = await sendChat({
          lang,
          mode: 'demo',
          userText: prompt,
          turnIndex: i
        });

        const content = formatAgentContent(agent);
        addMessage('assistant', content, agent);
        addLogs(agent.log || []);
      } catch (error) {
        console.error('Demo error:', error);
        addMessage('assistant', '✓ Done\n  - Action executed');
        addLogs(['EXEC: Demo action completed']);
      }

      setIsTyping(false);
      await randomDelay(600, 1000);
    }

    setDemoRunning(false);
  }, [lang, addMessage, addLogs]);

  const handleStopDemo = useCallback(() => {
    demoAbortRef.current = true;
    setDemoRunning(false);
    setIsTyping(false);
  }, []);

  const handleClearLogs = useCallback(() => {
    setLogs([]);
  }, []);

  const handleModeChange = useCallback((newMode) => {
    setMode(newMode);
    setMessages([]);
    setLogs([]);
  }, []);

  return (
    <div className="app">
      <StatusBar />
      <ModeSelector
        mode={mode}
        onModeChange={handleModeChange}
        demoRunning={demoRunning}
        onStopDemo={handleStopDemo}
      />

      {mode === 'free' && (
        <QuickPrompts onSelect={handleQuickPrompt} disabled={isTyping} />
      )}

      {mode === 'demo' && !demoRunning && messages.length === 0 && (
        <DemoScriptSelector onSelect={runDemoScript} disabled={demoRunning} />
      )}

      <div className="main-content">
        <div className="chat-panel">
          <Chat
            messages={messages}
            onSend={handleSend}
            disabled={isTyping || demoRunning}
            isTyping={isTyping}
          />
        </div>
        <div className="log-panel">
          <ExecutionLog logs={logs} onClear={handleClearLogs} />
        </div>
      </div>

      <Footer />
    </div>
  );
}

function App() {
  return (
    <I18nProvider>
      <AppContent />
    </I18nProvider>
  );
}

export default App;
