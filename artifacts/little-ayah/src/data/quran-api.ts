import type { Ayah } from '@/data/surahs';

const API_ROOT = 'https://api.quran.com/api/v4';
const AUDIO_ROOT = 'https://audio.qurancdn.com/';
const TRANSLATION_ID = 20;

export type QuranChapter = {
  id: number;
  name_arabic: string;
  name_simple: string;
  translated_name: { name: string };
  verses_count: number;
};

export type QuranWord = {
  text: string;
  audioUrl: string | null;
};

export type QuranAyah = Ayah & {
  words: QuranWord[];
};

type ChapterResponse = { chapters: QuranChapter[] };
type VerseResponse = {
  verses: Array<{
    verse_number: number;
    text_uthmani: string;
    translations?: Array<{ text?: string }>;
    words?: Array<{
      char_type_name: string;
      text_uthmani?: string;
      audio_url?: string | null;
    }>;
  }>;
};

const CHAPTERS_CACHE_KEY = 'little-ayah-quran-chapters-v1';
const chapterCacheKey = (id: number) => `little-ayah-quran-chapter-${id}-v1`;

function readCache<T>(key: string): T | null {
  try {
    const stored = localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : null;
  } catch {
    return null;
  }
}

function writeCache(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Keep the app usable if local storage is disabled or full.
  }
}

function cleanTranslation(value: string | undefined): string {
  return (value || '')
    .replace(/<sup\b[^>]*>.*?<\/sup>/gis, '')
    .replace(/<[^>]*>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .trim();
}

export async function loadQuranChapters(): Promise<QuranChapter[]> {
  const response = await fetch(`${API_ROOT}/chapters?language=en`);
  if (!response.ok) {
    const cached = readCache<QuranChapter[]>(CHAPTERS_CACHE_KEY);
    if (cached?.length) return cached;
    throw new Error('The surah list is not available right now.');
  }
  const data = (await response.json()) as ChapterResponse;
  writeCache(CHAPTERS_CACHE_KEY, data.chapters);
  return data.chapters;
}

export async function loadQuranChapter(id: number): Promise<QuranAyah[]> {
  const query = new URLSearchParams({
    language: 'en',
    words: 'true',
    word_fields: 'text_uthmani,audio_url',
    translations: String(TRANSLATION_ID),
    fields: 'text_uthmani',
    per_page: '300',
  });
  const response = await fetch(
    `${API_ROOT}/verses/by_chapter/${id}?${query.toString()}`,
  );
  if (!response.ok) {
    const cached = readCache<QuranAyah[]>(chapterCacheKey(id));
    if (cached?.length) return cached;
    throw new Error('This surah could not be loaded. Please try again.');
  }
  const data = (await response.json()) as VerseResponse;
  const ayahs = data.verses.map((verse) => ({
    number: verse.verse_number,
    arabicText: verse.text_uthmani.trim(),
    translation: cleanTranslation(verse.translations?.[0]?.text),
    words: (verse.words || [])
      .filter((word) => word.char_type_name === 'word' && word.text_uthmani)
      .map((word) => ({
        text: word.text_uthmani || '',
        audioUrl: word.audio_url ? new URL(word.audio_url, AUDIO_ROOT).toString() : null,
      })),
  }));
  writeCache(chapterCacheKey(id), ayahs);
  return ayahs;
}
