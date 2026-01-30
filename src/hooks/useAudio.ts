import { useCallback, useRef, useEffect } from 'react';

type AudioContextType = typeof AudioContext;

export function useAudio() {
  const audioContextRef = useRef<AudioContext | null>(null);
  const speechSynthRef = useRef<SpeechSynthesis | null>(null);

  useEffect(() => {
    speechSynthRef.current = window.speechSynthesis;
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: AudioContextType }).webkitAudioContext;
      audioContextRef.current = new AudioContextClass();
    }
    return audioContextRef.current;
  }, []);

  const playTone = useCallback((frequency: number, duration: number, type: OscillatorType = 'square', volume = 0.3) => {
    const ctx = getAudioContext();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    gainNode.gain.setValueAtTime(volume, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + duration);
  }, [getAudioContext]);

  const playCardFlip = useCallback(() => {
    const ctx = getAudioContext();
    // Whoosh + click sound
    [800, 1200, 600].forEach((freq, i) => {
      setTimeout(() => playTone(freq, 0.05, 'sine', 0.2), i * 20);
    });

    // Add noise burst
    const bufferSize = ctx.sampleRate * 0.05;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    const noiseGain = ctx.createGain();
    noise.buffer = buffer;
    noise.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noiseGain.gain.setValueAtTime(0.1, ctx.currentTime);
    noise.start();
  }, [getAudioContext, playTone]);

  const playMatch = useCallback(() => {
    // Triumphant arpeggio
    const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
    notes.forEach((freq, i) => {
      setTimeout(() => {
        playTone(freq, 0.3, 'sine', 0.25);
        playTone(freq * 1.5, 0.3, 'triangle', 0.15);
      }, i * 60);
    });
  }, [playTone]);

  const playMismatch = useCallback(() => {
    // Harsh error sound
    playTone(150, 0.3, 'sawtooth', 0.3);
    setTimeout(() => playTone(100, 0.4, 'square', 0.25), 100);
    setTimeout(() => playTone(80, 0.3, 'sawtooth', 0.2), 200);
  }, [playTone]);

  const playGameOver = useCallback(() => {
    // Dramatic crash sequence
    const ctx = getAudioContext();

    // Descending doom
    [400, 350, 300, 250, 200, 150, 100].forEach((freq, i) => {
      setTimeout(() => playTone(freq, 0.4, 'sawtooth', 0.3), i * 100);
    });

    // Static noise burst
    setTimeout(() => {
      const bufferSize = ctx.sampleRate * 0.8;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
      }
      const noise = ctx.createBufferSource();
      const noiseGain = ctx.createGain();
      noise.buffer = buffer;
      noise.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noiseGain.gain.setValueAtTime(0.4, ctx.currentTime);
      noise.start();
    }, 600);
  }, [getAudioContext, playTone]);

  const playVictory = useCallback(() => {
    // Epic victory fanfare
    const melody = [
      { freq: 523.25, time: 0 },
      { freq: 659.25, time: 150 },
      { freq: 783.99, time: 300 },
      { freq: 1046.50, time: 450 },
      { freq: 783.99, time: 600 },
      { freq: 1046.50, time: 750 },
      { freq: 1318.51, time: 900 },
    ];

    melody.forEach(({ freq, time }) => {
      setTimeout(() => {
        playTone(freq, 0.4, 'sine', 0.25);
        playTone(freq / 2, 0.4, 'triangle', 0.15);
      }, time);
    });
  }, [playTone]);

  const playEntropyWarning = useCallback(() => {
    playTone(880, 0.1, 'square', 0.2);
    setTimeout(() => playTone(880, 0.1, 'square', 0.2), 150);
  }, [playTone]);

  const playEntropyCritical = useCallback(() => {
    [880, 440, 880, 440].forEach((freq, i) => {
      setTimeout(() => playTone(freq, 0.08, 'square', 0.25), i * 100);
    });
  }, [playTone]);

  const speak = useCallback((text: string, rate = 1.2, pitch = 0.8) => {
    if (!speechSynthRef.current) return;

    // Cancel any ongoing speech
    speechSynthRef.current.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = 0.8;

    // Try to get a robotic voice
    const voices = speechSynthRef.current.getVoices();
    const preferredVoice = voices.find(v =>
      v.name.includes('Samantha') ||
      v.name.includes('Victoria') ||
      v.name.includes('Google') ||
      v.lang.startsWith('en')
    );
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    speechSynthRef.current.speak(utterance);
  }, []);

  const playStartup = useCallback(() => {
    // Boot sequence sounds
    [200, 400, 600, 800, 1000].forEach((freq, i) => {
      setTimeout(() => playTone(freq, 0.1, 'sine', 0.2), i * 80);
    });
    setTimeout(() => speak('Neural link initialized. Begin pattern matching.', 1.0, 0.6), 500);
  }, [playTone, speak]);

  return {
    playCardFlip,
    playMatch,
    playMismatch,
    playGameOver,
    playVictory,
    playEntropyWarning,
    playEntropyCritical,
    playStartup,
    speak,
  };
}
