const STORAGE_KEYS = {
  autoCopyLink: 'pref_autocopy',
  muteMicDefault: 'pref_mute_mic',
  muteCamDefault: 'pref_mute_cam',
  mirrorVideo: 'pref_mirror_video',
  hdVideo: 'pref_hd_video',
  soundJoin: 'pref_sound_join',
  chatSounds: 'pref_chat_sounds',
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
