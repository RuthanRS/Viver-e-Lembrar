export interface VoiceSettings {
  userName: string;
  voiceType: 'female' | 'male';
  ttsEnabled: boolean;
}

// Get saved voice settings
export function getVoiceSettings(): VoiceSettings {
  const saved = localStorage.getItem('alzheimer-voice-settings');
  if (saved) {
    try {
      const parsed = JSON.parse(saved) as Partial<VoiceSettings>;

      return {
        userName: typeof parsed.userName === 'string' ? parsed.userName : '',
        // Migrate the removed "default" option (and any invalid value) to the
        // female voice so old preferences cannot bypass gender selection.
        voiceType: parsed.voiceType === 'male' ? 'male' : 'female',
        ttsEnabled: parsed.ttsEnabled !== false
      };
    } catch {
      localStorage.removeItem('alzheimer-voice-settings');
    }
  }
  return {
    userName: '',
    voiceType: 'female',
    ttsEnabled: true
  };
}

// Save voice settings
export function saveVoiceSettings(settings: VoiceSettings) {
  localStorage.setItem('alzheimer-voice-settings', JSON.stringify(settings));
}

const FEMALE_VOICE_HINTS = [
  'female', 'feminina', 'mulher', 'woman',
  'luciana', 'fernanda', 'francisca', 'maria', 'joana', 'thalia', 'thalita',
  'leticia', 'vitória', 'vitoria', 'camila', 'beatriz', 'helena', 'eloa',
  'pt-br-x-afs'
];

const MALE_VOICE_HINTS = [
  'male', 'masculina', 'masculino', 'homem',
  'felipe', 'daniel', 'ricardo', 'hélio', 'helio', 'antonio', 'antônio',
  'paulo', 'carlos', 'fabio', 'fábio', 'thiago', 'pt-br-x-ptd'
];

const DUPLICATE_SPEECH_WINDOW_MS = 2000;
let lastSpeechRequest = { text: '', requestedAt: 0 };

function matchesVoiceHint(voice: SpeechSynthesisVoice, hints: string[]): boolean {
  const searchableName = `${voice.name} ${voice.voiceURI}`.toLocaleLowerCase('pt-BR');
  return hints.some(hint => searchableName.includes(hint));
}

// The Web Speech API does not expose voice gender. Names and platform voice
// identifiers are therefore used to choose a matching installed voice.
function getBestVoice(voiceType: 'female' | 'male'): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  const ptBRVoices = voices.filter(voice =>
    voice.lang.toLocaleLowerCase().replace('_', '-') === 'pt-br'
  );
  const portugueseVoices = ptBRVoices.length > 0
    ? ptBRVoices
    : voices.filter(voice => voice.lang.toLocaleLowerCase().startsWith('pt'));

  if (portugueseVoices.length === 0) {
    console.warn('Nenhuma voz em português encontrada');
    return null;
  }

  const preferredHints = voiceType === 'female' ? FEMALE_VOICE_HINTS : MALE_VOICE_HINTS;
  const oppositeHints = voiceType === 'female' ? MALE_VOICE_HINTS : FEMALE_VOICE_HINTS;
  const matchingVoice = portugueseVoices.find(voice =>
    matchesVoiceHint(voice, preferredHints)
  );

  if (matchingVoice) {
    return matchingVoice;
  }

  // Avoid explicitly using a voice of the opposite gender. When a browser
  // supplies no gender metadata in the name, pitch still differentiates it.
  return portugueseVoices.find(voice =>
    !matchesVoiceHint(voice, oppositeHints)
  ) ?? null;
}

function speakText(
  text: string,
  voiceType: 'female' | 'male',
  customSettings?: { rate?: number; pitch?: number }
) {
  const normalizedText = text.trim().replace(/\s+/g, ' ').toLocaleLowerCase('pt-BR');
  const requestedAt = Date.now();

  // React effects, notification timers and rapid taps can request the same
  // announcement more than once. Ignore only immediate duplicates so the user
  // can still intentionally hear the same guidance again later.
  if (
    normalizedText === lastSpeechRequest.text &&
    requestedAt - lastSpeechRequest.requestedAt < DUPLICATE_SPEECH_WINDOW_MS
  ) {
    return;
  }

  lastSpeechRequest = { text: normalizedText, requestedAt };

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'pt-BR';
  utterance.rate = customSettings?.rate ?? 0.85;
  utterance.pitch = customSettings?.pitch ?? (voiceType === 'female' ? 1.15 : 0.85);

  const speakUtterance = () => {
    const voice = getBestVoice(voiceType);
    if (voice) {
      utterance.voice = voice;
    }
    window.speechSynthesis.speak(utterance);
  };

  if (window.speechSynthesis.getVoices().length > 0) {
    speakUtterance();
  } else {
    window.speechSynthesis.addEventListener('voiceschanged', speakUtterance, { once: true });
  }
}

// Speak text with configured voice settings
export function speak(text: string, customSettings?: { rate?: number; pitch?: number }) {
  const settings = getVoiceSettings();
  if (settings.ttsEnabled) {
    speakText(text, settings.voiceType, customSettings);
  }
}

// Speak with temporary settings (useful for testing)
export function speakWithSettings(text: string, voiceType: 'female' | 'male', ttsEnabled: boolean) {
  if (ttsEnabled) {
    speakText(text, voiceType);
  }
}

// Get personalized greeting
export function getPersonalizedGreeting(): string {
  const settings = getVoiceSettings();
  if (settings.userName) {
    return `Olá, ${settings.userName}! 👋`;
  }
  return 'Olá! 👋';
}
