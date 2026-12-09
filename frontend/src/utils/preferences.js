const STORAGE_KEYS = {
  autoCopyLink: 'pref_autocopy',
  muteMicDefault: 'pref_mute_mic',
  muteCamDefault: 'pref_mute_cam',
  mirrorVideo: 'pref_mirror_video',
  hdVideo: 'pref_hd_video',
  soundJoin: 'pref_sound_join',
  chatSounds: 'pref_chat_sounds',
  audioDeviceId: 'pref_audio_device_id',
  videoDeviceId: 'pref_video_device_id',
};

const DEFAULT_PREFERENCES = {
  autoCopyLink: true,
  muteMicDefault: false,
  muteCamDefault: false,
  mirrorVideo: true,
  hdVideo: true,
  soundJoin: true,
  chatSounds: true,
};

function readBoolPref(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = JSON.parse(raw);
    return typeof parsed === 'boolean' ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function readMeetingPreferences() {
  return {
    autoCopyLink: readBoolPref(STORAGE_KEYS.autoCopyLink, DEFAULT_PREFERENCES.autoCopyLink),
    muteMicDefault: readBoolPref(STORAGE_KEYS.muteMicDefault, DEFAULT_PREFERENCES.muteMicDefault),
    muteCamDefault: readBoolPref(STORAGE_KEYS.muteCamDefault, DEFAULT_PREFERENCES.muteCamDefault),
    mirrorVideo: readBoolPref(STORAGE_KEYS.mirrorVideo, DEFAULT_PREFERENCES.mirrorVideo),
    hdVideo: readBoolPref(STORAGE_KEYS.hdVideo, DEFAULT_PREFERENCES.hdVideo),
    soundJoin: readBoolPref(STORAGE_KEYS.soundJoin, DEFAULT_PREFERENCES.soundJoin),
    chatSounds: readBoolPref(STORAGE_KEYS.chatSounds, DEFAULT_PREFERENCES.chatSounds),
  };
}

export function saveBoolPreference(prefKey, value) {
  const storageKey = STORAGE_KEYS[prefKey];
  if (!storageKey) return;
  try {
    localStorage.setItem(storageKey, JSON.stringify(Boolean(value)));
  } catch {
    // Ignore storage write errors
  }
}

export function readSavedDevices() {
  try {
    return {
      audioDeviceId: localStorage.getItem(STORAGE_KEYS.audioDeviceId) || '',
      videoDeviceId: localStorage.getItem(STORAGE_KEYS.videoDeviceId) || '',
    };
  } catch {
    return { audioDeviceId: '', videoDeviceId: '' };
  }
}

export function savePreferredDevice(kind, deviceId) {
  const key = kind === 'audio' ? STORAGE_KEYS.audioDeviceId : STORAGE_KEYS.videoDeviceId;
  try {
    if (deviceId) {
      localStorage.setItem(key, deviceId);
    } else {
      localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage write errors
  }
}

export function formatElapsedTime(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds || 0));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

function playToneSequence(freqs, stepSeconds = 0.08, durationSeconds = 0.28, gainPeak = 0.08) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    freqs.forEach((freq, idx) => {
      const startAt = ctx.currentTime + idx * stepSeconds;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startAt);
      gain.gain.setValueAtTime(0.001, startAt);
      gain.gain.exponentialRampToValueAtTime(gainPeak, startAt + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + durationSeconds);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startAt);
      osc.stop(startAt + durationSeconds + 0.04);
    });

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, Math.ceil((freqs.length * stepSeconds + durationSeconds + 0.1) * 1000));
  } catch {
    // AudioContext may be unavailable or blocked prior to user interaction
  }
}

export function playJoinChime() {
  playToneSequence([523.25, 659.25], 0.09, 0.25, 0.08);
}

export function playChatChime() {
  playToneSequence([783.99], 0, 0.16, 0.05);
}

export function createVoiceActivityMonitor(stream, onSpeakingChange) {
  if (!stream || stream.getAudioTracks().length === 0) {
    return () => {};
  }

  let intervalId = null;
  let audioCtx = null;
  let lastSpeaking = false;

  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return () => {};

    audioCtx = new AudioCtx();
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 64;
    const source = audioCtx.createMediaStreamSource(stream);
    source.connect(analyser);

    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    intervalId = setInterval(() => {
      const audioTrack = stream.getAudioTracks()[0];
      if (!audioTrack || !audioTrack.enabled || audioTrack.readyState !== 'live') {
        if (lastSpeaking) {
          lastSpeaking = false;
          onSpeakingChange(false);
        }
        return;
      }

      analyser.getByteFrequencyData(dataArray);
      let sum = 0;
      for (let i = 0; i < dataArray.length; i += 1) {
        sum += dataArray[i];
      }
      const avg = sum / dataArray.length;
      const speaking = avg > 18;
      if (speaking !== lastSpeaking) {
        lastSpeaking = speaking;
        onSpeakingChange(speaking);
      }
    }, 180);
  } catch {
    return () => {};
  }

  return () => {
    if (intervalId) clearInterval(intervalId);
    if (audioCtx && audioCtx.state !== 'closed') {
      audioCtx.close().catch(() => {});
    }
    if (lastSpeaking) {
      onSpeakingChange(false);
    }
  };
}
