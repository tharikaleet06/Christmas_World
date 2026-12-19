// Clean API client for AlgoMas Spring Boot Backend (with zero frontend API keys
// and automatic graceful offline fallback when backend/MySQL/Gemini is unavailable).

function offlineDreamFallback(prompt, vibe, format) {
  const title = `${vibe}: ${prompt.length > 36 ? `${prompt.slice(0, 36)}…` : prompt}`;
  if (format === 'poem') {
    return {
      source: 'offline-fallback',
      title,
      vibe,
      format,
      content: `Beneath the aurora’s binary glow,\nWhere starlight algorithms gently flow,\nA ${vibe.toLowerCase()} realm begins to gleam:\n“${prompt}” — a living winter dream.\n\nGolden chimes compute each flake that falls,\nWhile laughter rings through crystal halls.\nKeep this spark, explorer bright—\nMagic compiles in the cosmic night.`,
    };
  }
  if (format === 'planet') {
    return {
      source: 'offline-fallback',
      title,
      vibe,
      format,
      content: `🪐 Newly Charted World: ${prompt}\n\n• Atmosphere: ${vibe} aurora curtains laced with peppermint stardust.\n• Core Algorithm: Recursive snowflake crystallization synced to sleigh-bell resonance.\n• Landmarks: Floating obsidian-and-gold pine sanctuaries, quantum gift observatories, and amber lanterns pulsing in harmonic time.\n• Tip: Start the Spring Boot backend with GEMINI_API_KEY to unlock live Gemini generation!`,
    };
  }
  return {
    source: 'offline-fallback',
    title,
    vibe,
    format,
    content: `Far beyond the seventh portal of AlgoMas, the ${vibe.toLowerCase()} horizon shimmered as your dream materialized: ${prompt}. Luminous data-sprites drifted down like snowflakes, weaving bridges of spun gold between crystalline pines. In the distance, sleigh bells chimed in a harmonic Fibonacci rhythm, awakening warm glowing windows across the floating valley. Magic and mathematics met under one endless northern sky.`,
  };
}

function offlineChatFallback(character, message) {
  const lower = message.toLowerCase();
  if (lower.includes('sort') || lower.includes('code') || lower.includes('fractal') || lower.includes('algorithm')) {
    return {
      source: 'offline-fallback',
      character,
      reply: 'In Planet 03 (Christmas Code Universe), you can grow Koch fractal snowflakes, tune L-system pines, and listen to Bubble, Insertion & Quick Sort play musical tree lights!',
    };
  }
  if (lower.includes('sleigh') || lower.includes('route') || lower.includes('deliver') || lower.includes('path')) {
    return {
      source: 'offline-fallback',
      character,
      reply: 'My quantum sleigh runs on greedy nearest-neighbor routing! Hop to Planet 02 (Santa Delivery Simulator) and test whether you can match or beat the algorithmic route.',
    };
  }
  if (lower.includes('escape') || lower.includes('puzzle') || lower.includes('lock') || lower.includes('hint')) {
    return {
      source: 'offline-fallback',
      character,
      reply: 'Hint for Planet 06: Use the Caesar slider to turn ciphertext into a festive word, flip binary bulbs (16-8-4-2-1) to hit the target sum, and spot the Fibonacci hop in the stars!',
    };
  }
  if (lower.includes('letter') || lower.includes('gift') || lower.includes('globe')) {
    return {
      source: 'offline-fallback',
      character,
      reply: 'Visit Planet 04 (Christmas Memory Museum) to spin the 3D snow globe, wrap shareable custom gift vouchers, and send wax-sealed letters to Santa or friends!',
    };
  }
  if (character === 'elf') {
    return {
      source: 'offline-fallback',
      character,
      reply: 'Nova here! Our orbital relays are glowing bright tonight. Try building a custom village on Planet 05 or spinning up a wild new world in Planet 07 (AI Dream Generator)!',
    };
  }
  return {
    source: 'offline-fallback',
    character,
    reply: 'Ho ho ho, explorer! Welcome aboard the AlgoMas Observatory. Seven interactive Christmas planets orbit right outside — collect Golden Stars to level up your Voyager rank!',
  };
}

export async function checkBackendHealth() {
  try {
    const res = await fetch('/api/health', { signal: AbortSignal.timeout(1800) });
    if (!res.ok) return { online: false, geminiConfigured: false };
    const data = await res.json();
    return { online: true, geminiConfigured: Boolean(data.geminiConfigured) };
  } catch {
    return { online: false, geminiConfigured: false };
  }
}

export async function syncProgressToBackend(playerId, progress) {
  try {
    await fetch(`/api/progress/${encodeURIComponent(playerId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        displayName: progress.displayName || 'Star Voyager',
        xp: progress.xp,
        levelNum: progress.level,
        stars: progress.stars,
        exploredWorldsJson: JSON.stringify(progress.exploredWorlds),
        achievementsJson: JSON.stringify(progress.achievements),
      }),
      signal: AbortSignal.timeout(2500),
    });
    return true;
  } catch {
    return false;
  }
}

export async function saveCreationToBackend(playerId, creationType, title, payload) {
  try {
    const res = await fetch('/api/creations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        playerId,
        creationType,
        title,
        payloadJson: JSON.stringify(payload),
      }),
      signal: AbortSignal.timeout(2500),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function generateAiDream(prompt, vibe, format) {
  try {
    const res = await fetch('/api/ai/dream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, vibe, format }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error('Backend error');
    return await res.json();
  } catch {
    return offlineDreamFallback(prompt, vibe, format);
  }
}

export async function chatWithAiCharacter(character, message) {
  try {
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ character, message }),
      signal: AbortSignal.timeout(9000),
    });
    if (!res.ok) throw new Error('Backend error');
    return await res.json();
  } catch {
    return offlineChatFallback(character, message);
  }
}
