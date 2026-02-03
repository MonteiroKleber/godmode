export async function sendChat({ lang, mode, userText, turnIndex }) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lang, mode, userText, turnIndex })
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  const data = await response.json();
  return data.agent;
}

export function formatAgentContent(agent) {
  const lines = [agent.headline];
  if (agent.details && agent.details.length > 0) {
    lines.push('');
    agent.details.forEach(d => lines.push(`  - ${d}`));
  }
  return lines.join('\n');
}

export function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function randomDelay(min = 800, max = 1200) {
  return delay(Math.floor(Math.random() * (max - min + 1)) + min);
}
