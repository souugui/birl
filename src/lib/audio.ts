/**
 * Gentle rest-timer alert sound (Web Audio API — zero external MP3 needed, works offline)
 * plus optional Android vibration.
 */
export function playRestFinishedAlert(): void {
  try {
    if ('vibrate' in navigator) {
      navigator.vibrate([220, 100, 220]);
    }
  } catch {
    // Vibration not supported or blocked
  }

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playTone = (freq: number, startOffset: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.22, now + startOffset + 0.03);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        now + startOffset + duration,
      );
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    playTone(587.33, 0, 0.22); // D5
    playTone(880, 0.24, 0.32); // A5

    window.setTimeout(() => {
      void ctx.close();
    }, 900);
  } catch {
    // Audio playback blocked before interaction
  }
}

export const MAX_VOICE_NOTE_SECONDS = 45;

export function getSupportedAudioMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return 'audio/webm';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ];
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }
  return '';
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIndex = result.indexOf(',');
      resolve(commaIndex >= 0 ? result.slice(commaIndex + 1) : result);
    };
    reader.onerror = () => reject(new Error('Falha ao converter áudio.'));
    reader.readAsDataURL(blob);
  });
}

export function base64ToDataUrl(base64: string, mimeType: string): string {
  const safeMime = mimeType || 'audio/webm';
  return `data:${safeMime};base64,${base64}`;
}
