export const APP_NAME = 'RageRoom';
export const APP_TAGLINE = 'Vent. Roast. Reset.';

export const FREE_CALL_DURATION = 300;       // 5 minutes in seconds
export const PRO_CALL_DURATION = 1800;        // 30 minutes in seconds
export const QUEUE_EXPIRY = 600;              // 10 minutes max wait

export const PRO_PRICE_MONTHLY = '$4.99';
export const PRO_PRICE_CENTS = 499;

export const SUPPORTED_LANGUAGES = [
  { code: 'en-US', label: 'English (US)', flag: '🇺🇸' },
  { code: 'en-GB', label: 'English (UK)', flag: '🇬🇧' },
  { code: 'es', label: 'Spanish', flag: '🇪🇸' },
  { code: 'es-MX', label: 'Spanish (Latin America)', flag: '🇲🇽' },
  { code: 'fr', label: 'French', flag: '🇫🇷' },
  { code: 'de', label: 'German', flag: '🇩🇪' },
  { code: 'it', label: 'Italian', flag: '🇮🇹' },
  { code: 'pt', label: 'Portuguese', flag: '🇵🇹' },
  { code: 'pt-BR', label: 'Portuguese (Brazil)', flag: '🇧🇷' },
  { code: 'ja', label: 'Japanese', flag: '🇯🇵' },
  { code: 'ko', label: 'Korean', flag: '🇰🇷' },
  { code: 'zh', label: 'Chinese (Mandarin)', flag: '🇨🇳' },
  { code: 'hi', label: 'Hindi', flag: '🇮🇳' },
  { code: 'ar', label: 'Arabic', flag: '🇸🇦' },
  { code: 'ru', label: 'Russian', flag: '🇷🇺' },
  { code: 'tr', label: 'Turkish', flag: '🇹🇷' },
  { code: 'nl', label: 'Dutch', flag: '🇳🇱' },
  { code: 'sv', label: 'Swedish', flag: '🇸🇪' },
  { code: 'pl', label: 'Polish', flag: '🇵🇱' },
  { code: 'th', label: 'Thai', flag: '🇹🇭' },
  { code: 'vi', label: 'Vietnamese', flag: '🇻🇳' },
  { code: 'any', label: 'Any language (surprise me!)', flag: '🌐' },
] as const;

export const CALL_DURATIONS = [
  { value: 3, label: '3 min' },
  { value: 5, label: '5 min' },
  { value: 10, label: '10 min', proOnly: true },
] as const;

export const FEEDBACK_TAGS = [
  { value: 'hilarious', label: 'Hilarious' },
  { value: 'savage', label: 'Savage' },
  { value: 'therapeutic', label: 'Therapeutic' },
  { value: 'awkward', label: 'Awkward' },
  { value: 'too_short', label: 'Too short' },
  { value: 'need_rematch', label: 'Need rematch' },
] as const;

export const REPORT_REASONS = [
  { value: 'hate_speech', label: 'Hate speech or discrimination' },
  { value: 'threats', label: 'Threats or genuinely harmful language' },
  { value: 'personal_info', label: 'Shared personal information' },
  { value: 'continued_after_stop', label: 'Continued after I asked to stop' },
  { value: 'other', label: 'Other' },
] as const;

export const RATING_MESSAGES: Record<number, string> = {
  1: "Meh. Like arguing with a ChatGPT bot.",
  2: "They tried. Bless their heart.",
  3: "Decent sparring partner.",
  4: "That one stung. In a good way.",
  5: "Absolutely unhinged. I need a rematch.",
};

export const GREETING_MESSAGES: Record<string, string> = {
  morning:    "Early rage hits different. Who's your first victim?",
  afternoon:  "Afternoon slump? Let's turn it into a roast.",
  evening:    "Prime roasting hours. The queue is hot.",
  latenight:  "Can't sleep? Might as well yell at someone.",
};

export const STATS_POLL_INTERVAL = 5000;
export const QUEUE_INFO_POLL_INTERVAL = 3000;
export const WEBSOCKET_PING_INTERVAL = 30000;
export const WEBSOCKET_RECONNECT_DELAY = 2000;
export const WEBSOCKET_MAX_RETRIES = 5;
export const TOKEN_REFRESH_BUFFER = 60;
