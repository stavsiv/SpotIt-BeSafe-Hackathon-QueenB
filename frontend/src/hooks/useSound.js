import { useCallback, useEffect, useRef, useState } from 'react';

const KEY = 'spotit_sound';
const read = () => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } };

// Short, soft sound when a message arrives, with no audio files.
export function useSound() {
  const [enabled, setEnabled] = useState(read);
  const ctx = useRef(null);
  useEffect(() => { try { localStorage.setItem(KEY, enabled ? 'on' : 'off'); } catch { /* storage unavailable */ } }, [enabled]);
  const toggle = useCallback(() => setEnabled(v => !v), []);
  const play = useCallback(() => {
    if (!enabled) return;
    try {
      ctx.current ??= new (window.AudioContext || window.webkitAudioContext)();
      const ac = ctx.current;
      [660, 880].forEach((freq, i) => {
        const osc = ac.createOscillator(); const gain = ac.createGain();
        const t = ac.currentTime + i * 0.09;
        osc.type = 'sine'; osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, t); gain.gain.exponentialRampToValueAtTime(0.06, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        osc.connect(gain).connect(ac.destination); osc.start(t); osc.stop(t + 0.2);
      });
    } catch { /* browser has no audio support */ }
  }, [enabled]);
  return { enabled, toggle, play };
}
