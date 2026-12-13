import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Route, Switch, useLocation, useParams } from 'wouter';
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, Download, Flower2, Headphones, Home as HomeIcon, Leaf, LockKeyhole, Moon, Pause, Play, RotateCcw, Search, Settings as SettingsIcon, StopCircle, Sun, Volume2, VolumeX, X } from 'lucide-react';
import { surahs } from '@/data/surahs';
import { loadQuranChapter, loadQuranChapters, type QuranAyah, type QuranChapter } from '@/data/quran-api';
import { useProgress } from '@/hooks/use-progress';
import NotFound from '@/pages/not-found';

const todayKey = () => new Date().toISOString().slice(0, 10);
const card = 'rounded-[1.7rem] border border-border/80 bg-card shadow-[0_8px_30px_rgba(68,79,56,.055)]';
const selectedSlugByChapter: Record<number, string> = { 1: 'al-fatiha', 108: 'al-kawthar', 112: 'al-ikhlas', 113: 'al-falaq', 114: 'an-nas' };

type CatalogSurah = { id: string; chapter: number; arabicName: string; transliteration: string; englishName: string; ayahCount: number };
type Copy = {
  home: string; parentSettings: string; continue: string; continuePosition: string;
  learningPath: string; explore: string; searchSurahs: string; searchHint: string;
  practiceToday: string; noRush: string; practicedToday: string; startWith: string;
  allSurahs: string; ayah: string; of: string; tapWord: string; word: string;
  listenAyah: string; listenSurah: string; pause: string; stop: string; previous: string;
  next: string; practiced: string; practiceThis: string; audioNote: string;
  loading: string; loadError: string; unavailable: string; backHome: string;
  grownUps: string; gate: string; holdInstruction: string; hold: string;
  language: string; volume: string; appearance: string; fresh: string; clearProgress: string;
  closeSettings: string; english: string; arabic: string; garden: string; quietMoment: string;
  gardenMilestone: string; flowersGrown: string; audioUnavailable: string;
  surahsCount: string; ayahsCount: string; leavesToday: string; noSurahs: string; listError: string;
  installTitle: string; installMessage: string; installButton: string; installLater: string;
  installIOS: string; installBrowser: string;
};
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
};
const INSTALL_DISMISSED_KEY = 'little-ayah-install-prompt-dismissed-v1';

const copy: Record<'en' | 'ar', Copy> = {
  en: {
    home: 'Home', parentSettings: 'Parent settings', continue: 'Continue learning',
    continuePosition: 'You were on {surah}, ayah {ayah}', learningPath: 'Your learning path',
    explore: 'Explore surahs', searchSurahs: 'Search all 114 surahs', searchHint: 'Search by Arabic or English name',
    practiceToday: 'A small practice', noRush: 'Today, at your pace.',
    practicedToday: 'practised today', startWith: 'Start with Al-Fātiḥah',
    allSurahs: 'All surahs', ayah: 'Ayah', of: 'of', tapWord: 'Tap a word to hear it',
    word: 'Word', listenAyah: 'Listen to this ayah', listenSurah: 'Listen to this surah',
    pause: 'Pause', stop: 'Stop', previous: 'Previous', next: 'Next',
    practiced: 'Practised', practiceThis: 'I practised this', audioNote: 'Tap any word for its recitation. Play an ayah or the full surah.',
    loading: 'Loading this surah…', loadError: 'This surah could not be loaded. Check your connection and try again.',
    unavailable: 'This surah is not available right now', backHome: 'Back home',
    grownUps: 'For grown-ups', gate: 'Grown-up check', holdInstruction: 'Press and hold the button for a moment to open settings.',
    hold: 'Hold to open', language: 'App language', volume: 'Recitation volume', appearance: 'Appearance',
    fresh: 'Start fresh', clearProgress: 'Clear practiced ayahs and the last position.',
    closeSettings: 'Close parent settings', english: 'English', arabic: 'العربية',
    garden: 'A gentle garden', quietMoment: 'A quiet moment',
    gardenMilestone: 'A new flower appears every 10 ayahs you practise.',
    flowersGrown: '{count} {flower} grown',
    audioUnavailable: 'Audio could not load. Check your connection and try again.',
    surahsCount: '{count} surahs', ayahsCount: '{count} ayahs',
    leavesToday: '{count} {leaf} today', noSurahs: 'No surahs found. Try another name.',
    listError: 'The full surah list needs an internet connection the first time it loads.',
    installTitle: 'Install Little Ayah',
    installMessage: 'Add it to your home screen for quick, app-like access.',
    installButton: 'Install app',
    installLater: 'Maybe later',
    installIOS: 'In Safari, tap Share, then choose “Add to Home Screen”.',
    installBrowser: 'Use your browser menu and choose “Install app” or “Add to Home Screen”.',
  },
  ar: {
    home: 'الرئيسية', parentSettings: 'إعدادات الأهل', continue: 'تابع التعلّم',
    continuePosition: 'كنت عند سورة {surah}، الآية {ayah}', learningPath: 'رحلة التعلّم',
    explore: 'استكشف السور', searchSurahs: 'ابحث في السور الـ١١٤', searchHint: 'ابحث بالاسم العربي أو الإنجليزي',
    practiceToday: 'تدريب صغير', noRush: 'اليوم على مهل.',
    practicedToday: 'آيات تدرّبت عليها اليوم', startWith: 'ابدأ بسورة الفاتحة',
    allSurahs: 'كل السور', ayah: 'الآية', of: 'من', tapWord: 'اضغط على كلمة لسماعها',
    word: 'كلمة', listenAyah: 'استمع إلى الآية', listenSurah: 'استمع إلى السورة',
    pause: 'إيقاف مؤقت', stop: 'إيقاف', previous: 'السابقة', next: 'التالية',
    practiced: 'تمّ التدريب', practiceThis: 'تدرّبت على هذه الآية', audioNote: 'اضغط على أي كلمة لسماع تلاوتها. استمع إلى الآية أو السورة كاملة.',
    loading: 'جارٍ تحميل السورة…', loadError: 'تعذّر تحميل السورة. تحقّق من الاتصال وحاول مجددًا.',
    unavailable: 'السورة غير متاحة الآن', backHome: 'العودة للرئيسية',
    grownUps: 'للكبار', gate: 'تحقّق الكبار', holdInstruction: 'اضغط مطولًا على الزر لفتح الإعدادات.',
    hold: 'اضغط مطولًا للفتح', language: 'لغة التطبيق', volume: 'مستوى صوت التلاوة', appearance: 'المظهر',
    fresh: 'ابدأ من جديد', clearProgress: 'امسح الآيات التي تدربت عليها وآخر موضع.',
    closeSettings: 'إغلاق إعدادات الأهل', english: 'English', arabic: 'العربية',
    garden: 'حديقة هادئة', quietMoment: 'لحظة هادئة',
    gardenMilestone: 'تتفتح زهرة جديدة كل ١٠ آيات تتدرب عليها.',
    flowersGrown: 'زهور نمت: {count}',
    audioUnavailable: 'تعذّر تحميل الصوت. تحقّق من الاتصال وحاول مجددًا.',
    surahsCount: 'سورة: {count}', ayahsCount: 'آيات: {count}',
    leavesToday: 'أوراق اليوم: {count}', noSurahs: 'لم نجد سورًا. جرّب اسمًا آخر.',
    listError: 'يحتاج تحميل قائمة السور كاملة إلى اتصال بالإنترنت في المرة الأولى.',
    installTitle: 'ثبّت تطبيق آية الصغيرة',
    installMessage: 'أضفه إلى الشاشة الرئيسية لفتحه بسهولة مثل التطبيقات.',
    installButton: 'تثبيت التطبيق',
    installLater: 'لاحقًا',
    installIOS: 'في سفاري، اضغط على مشاركة ثم اختر «إضافة إلى الشاشة الرئيسية».',
    installBrowser: 'افتح قائمة المتصفح واختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».',
  },
};

function App() {
  const { progress, setProgress } = useProgress();
  const [chapters, setChapters] = useState<QuranChapter[]>([]);
  const [chapterLoadError, setChapterLoadError] = useState(false);
  const [installOpen, setInstallOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [iosDevice, setIosDevice] = useState(false);
  const installDismissed = useRef(false);
  const strings = copy[progress.language];
  const catalog: CatalogSurah[] = useMemo(() => {
    if (chapters.length) {
      return chapters.map((chapter) => ({
        id: selectedSlugByChapter[chapter.id] || String(chapter.id),
        chapter: chapter.id,
        arabicName: chapter.name_arabic,
        transliteration: chapter.name_simple,
        englishName: chapter.translated_name.name,
        ayahCount: chapter.verses_count,
      }));
    }
    return surahs.map((item) => ({
      id: item.id,
      chapter: Number(item.chapter),
      arabicName: item.arabicName,
      transliteration: item.transliteration,
      englishName: item.englishName,
      ayahCount: item.ayahCount,
    }));
  }, [chapters]);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', progress.darkMode);
    document.documentElement.dir = progress.language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = progress.language;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', progress.darkMode ? '#1d3028' : '#f4f0e5');
  }, [progress.darkMode, progress.language]);
  useEffect(() => {
    let active = true;
    loadQuranChapters()
      .then((items) => { if (active) setChapters(items); })
      .catch(() => { if (active) setChapterLoadError(true); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => undefined);
  }, []);
  useEffect(() => {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIosDevice(isIOS);
    let alreadyDismissed = false;
    try {
      alreadyDismissed = localStorage.getItem(INSTALL_DISMISSED_KEY) === '1';
    } catch {
      // The install prompt can still be dismissed for this visit if storage is unavailable.
    }
    installDismissed.current = alreadyDismissed || isStandalone;
    if (!installDismissed.current) setInstallOpen(true);

    const captureInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
      if (!installDismissed.current) setInstallOpen(true);
    };
    const installed = () => {
      installDismissed.current = true;
      try { localStorage.setItem(INSTALL_DISMISSED_KEY, '1'); } catch { /* Ignore unavailable storage. */ }
      setInstallOpen(false);
      setInstallPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', captureInstallPrompt);
    window.addEventListener('appinstalled', installed);
    return () => {
      window.removeEventListener('beforeinstallprompt', captureInstallPrompt);
      window.removeEventListener('appinstalled', installed);
    };
  }, []);
  const dismissInstallPrompt = () => {
    installDismissed.current = true;
    try { localStorage.setItem(INSTALL_DISMISSED_KEY, '1'); } catch { /* Ignore unavailable storage. */ }
    setInstallOpen(false);
  };
  const installApp = async () => {
    if (!installPrompt) return;
    try {
      await installPrompt.prompt();
      await installPrompt.userChoice;
    } finally {
      setInstallPrompt(null);
      dismissInstallPrompt();
    }
  };
  const [, setLocation] = useLocation();
  const today = progress.practicedAyahsByDay[todayKey()] || [];
  const setPosition = useCallback((id: string, number: number) => setProgress((p) => ({ ...p, lastSurahId: id, lastAyahNumber: number })), [setProgress]);
  const practice = (id: string, number: number) => setProgress((p) => {
    const key = todayKey();
    const current = p.practicedAyahsByDay[key] || [];
    const ayahKey = `${id}:${number}`;
    return { ...p, lastSurahId: id, lastAyahNumber: number, practicedAyahsByDay: { ...p.practicedAyahsByDay, [key]: current.includes(ayahKey) ? current : [...current, ayahKey] } };
  });
  return <div className="paper-grain min-h-[100dvh] bg-background text-foreground">
    <header className="relative z-10 border-b border-border/60 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <Link href="/" className="flex items-center gap-3 rounded-xl" data-testid="link-home-brand">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-primary text-primary-foreground"><BookOpen size={21} strokeWidth={1.8} /></div>
          <span className="display text-[1.55rem] leading-none">little ayah</span>
        </Link>
        <nav className="flex items-center gap-2" aria-label="Main navigation">
          <Link href="/" className="flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-muted-foreground transition hover:bg-secondary hover:text-foreground" data-testid="link-home"><HomeIcon size={17}/><span className="hidden sm:inline">{strings.home}</span></Link>
          <Link href="/settings" className="grid h-11 w-11 place-items-center rounded-full text-muted-foreground transition hover:bg-secondary hover:text-foreground" aria-label={strings.parentSettings} data-testid="link-settings"><SettingsIcon size={19}/></Link>
        </nav>
      </div>
    </header>
    <Switch>
      <Route path="/"><Home progress={progress} todayCount={today.length} surahs={catalog} strings={strings} loadingError={chapterLoadError} onOpen={(id, ayah) => { setPosition(id, ayah); setLocation(`/learn/${id}`); }} /></Route>
      <Route path="/learn/:surahId"><Learn progress={progress} setPosition={setPosition} practice={practice} catalog={catalog} strings={strings} /></Route>
      <Route path="/settings"><Settings progress={progress} setProgress={setProgress} strings={strings} /></Route>
      <Route component={NotFound} />
    </Switch>
    <footer className="mx-auto max-w-6xl px-5 pb-8 pt-5 text-center text-xs text-muted-foreground sm:px-8">{progress.language === 'ar' ? 'لحظات صغيرة معًا، كل يوم.' : 'A little time together, every day.'}</footer>
    {installOpen && <div className="fixed inset-0 z-[100] grid place-items-center bg-black/55 p-5 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) dismissInstallPrompt(); }} onKeyDown={(event) => { if (event.key === 'Escape') dismissInstallPrompt(); }}>
      <section className="relative w-full max-w-sm rounded-[2rem] border border-border bg-card p-6 text-center shadow-2xl sm:p-8" role="dialog" aria-modal="true" aria-labelledby="install-prompt-title" data-testid="dialog-install-pwa">
        <button onClick={dismissInstallPrompt} className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full text-muted-foreground hover:bg-secondary" aria-label={strings.installLater} data-testid="button-close-install"><X size={19}/></button>
        <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-[1.4rem] bg-primary text-primary-foreground"><BookOpen size={30}/></div>
        <h2 id="install-prompt-title" className="display text-3xl">{strings.installTitle}</h2>
        <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-muted-foreground">{strings.installMessage}</p>
        <p className="mx-auto mt-4 max-w-xs rounded-2xl bg-secondary/70 px-4 py-3 text-sm leading-6 text-foreground">{iosDevice ? strings.installIOS : strings.installBrowser}</p>
        <div className="mt-5 flex flex-col gap-2">
          {installPrompt && <button onClick={() => void installApp()} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-5 font-semibold text-primary-foreground transition hover:brightness-105" data-testid="button-install-pwa"><Download size={18}/>{strings.installButton}</button>}
          <button autoFocus onClick={dismissInstallPrompt} className="min-h-12 rounded-full px-5 text-sm font-semibold text-muted-foreground transition hover:bg-secondary" data-testid="button-install-later">{strings.installLater}</button>
        </div>
      </section>
    </div>}
  </div>;
}

function Home({ progress, todayCount, onOpen, surahs: catalog, strings, loadingError }: { progress: ReturnType<typeof useProgress>['progress']; todayCount: number; onOpen: (id: string, ayah: number) => void; surahs: CatalogSurah[]; strings: Copy; loadingError: boolean }) {
  const last = catalog.find((item) => item.id === progress.lastSurahId) || catalog.find((item) => item.id === 'al-fatiha') || catalog[0];
  const today = progress.practicedAyahsByDay[todayKey()] || [];
  const gardens = Math.min(today.length, 5);
  const flowers = Math.floor(today.length / 10);
  const [query, setQuery] = useState('');
  const filteredSurahs = catalog.filter((item) => `${item.arabicName} ${item.transliteration} ${item.englishName}`.toLowerCase().includes(query.trim().toLowerCase()));
  return <main className="mx-auto max-w-6xl px-5 pb-10 pt-8 sm:px-8 sm:pt-12">
    <section className="relative overflow-hidden rounded-[2rem] bg-[#e7eddf] px-6 py-8 sm:px-11 sm:py-10 dark:bg-[#263c31]">
      <div className="absolute -right-3 -top-12 h-60 w-60 rounded-full border border-primary/10 sm:right-16 sm:top-[-4rem] sm:h-80 sm:w-80" />
      <div className="absolute right-[8%] top-[-45px] h-48 w-48 rounded-full border border-primary/10 sm:right-[18%] sm:h-64 sm:w-64" />
      <div className="relative z-[1] grid items-center gap-8 md:grid-cols-[1fr_250px]">
        <div className="max-w-2xl fade-up">
          <p className="mb-3 text-xs font-bold uppercase tracking-[.2em] text-primary">{progress.language === 'ar' ? 'بداية هادئة معًا' : 'A gentle start, together'}</p>
          <h1 className="display max-w-xl text-4xl leading-[1.08] tracking-[-.035em] sm:text-6xl">{progress.language === 'ar' ? <>قليلٌ من القرآن،<br/><span className="text-primary">وحبٌّ كثير.</span></> : <>A little Quran,<br/><span className="text-primary">a lot of love.</span></>}</h1>
          <p className="mt-4 max-w-md text-base leading-7 text-foreground/75">{progress.language === 'ar' ? 'لحظات قصيرة وجميلة من التعلّم للصغار وأهلهم.' : 'Short, sweet moments of learning for little hearts and their grown-ups.'}</p>
          <button onClick={() => onOpen(last.id, progress.lastAyahNumber)} className="mt-6 inline-flex min-h-14 items-center gap-3 rounded-full bg-primary px-6 font-semibold text-primary-foreground shadow-sm transition hover:-translate-y-0.5" data-testid="button-continue">
            <BookOpen size={19}/><span>{strings.continue}</span><ChevronRight size={18}/>
          </button>
          <p className="mt-3 text-sm text-foreground/65">{strings.continuePosition.replace('{surah}', last.transliteration).replace('{ayah}', String(progress.lastAyahNumber))}</p>
        </div>
        <div className="relative mx-auto flex h-48 w-48 items-center justify-center sm:h-56 sm:w-56" aria-label={`${gardens} little garden leaves grown today`}>
          <div className="absolute inset-5 rounded-full border border-primary/15"/>
          <div className="absolute inset-0 rounded-full border border-primary/10"/>
          <div className="absolute bottom-7 left-1/2 h-20 w-[2px] -translate-x-1/2 rotate-[8deg] bg-[#9d9d69]"/>
          <div className="absolute bottom-[4.5rem] left-[3rem] h-8 w-14 -rotate-[32deg] rounded-[100%_0_100%_0] border border-primary/30 bg-[#a9c6a0]"/>
          <div className="absolute bottom-[6rem] right-[2.7rem] h-8 w-14 rotate-[32deg] rounded-[0_100%_0_100%] border border-primary/30 bg-[#b9c88d]"/>
          {Array.from({ length: gardens }).map((_, i) => <span key={i} className="absolute h-3 w-3 rounded-full bg-[#d7ad56] shadow-[0_0_0_5px_rgba(215,173,86,.13)]" style={{ top: `${28 + (i % 3) * 14}%`, left: `${38 + (i % 2) * 18}%` }}/>)}
          {Array.from({ length: Math.min(flowers, 3) }).map((_, i) => <span key={`flower-${i}`} className="absolute text-[#c49a42] drop-shadow-sm" style={{ top: `${30 + (i % 2) * 20}%`, right: `${25 + i * 11}%` }}><Flower2 size={22} fill="currentColor" strokeWidth={1.2}/></span>)}
          <div className="absolute bottom-4 rounded-full bg-card/80 px-3 py-1 text-xs font-semibold text-primary">{strings.leavesToday.replace('{count}', String(gardens)).replace('{leaf}', gardens === 1 ? 'leaf' : 'leaves')}</div>
        </div>
      </div>
    </section>
    <section className="mt-9">
      <div className="mb-4 flex items-end justify-between">
        <div><p className="text-xs font-bold uppercase tracking-[.18em] text-muted-foreground">{strings.learningPath}</p><h2 className="display mt-1 text-3xl">{strings.explore}</h2></div>
        <span className="hidden rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-primary sm:inline-flex">{strings.surahsCount.replace('{count}', String(catalog.length))}</span>
      </div>
      <label className="mb-4 flex min-h-12 items-center gap-3 rounded-full border border-border bg-card px-4 shadow-sm">
        <Search size={18} className="text-muted-foreground"/>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={strings.searchHint} aria-label={strings.searchSurahs} data-testid="input-search-surahs" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"/>
        <span className="text-xs text-muted-foreground">{strings.searchSurahs}</span>
      </label>
      {loadingError && <p className="mb-3 rounded-2xl bg-secondary px-4 py-3 text-sm text-muted-foreground" role="status">{strings.listError}</p>}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filteredSurahs.map((s) => {
          return <button key={s.id} onClick={() => onOpen(s.id, 1)} className={`${card} group flex min-h-[130px] items-center gap-4 p-4 text-left transition hover:-translate-y-1 hover:border-primary/35`} data-testid={`card-surah-${s.id}`}>
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-[1.15rem] bg-secondary font-semibold text-primary">{s.chapter}</span>
            <span className="min-w-0 flex-1"><span className="arabic block text-2xl leading-8 text-primary">{s.arabicName}</span><span className="mt-0.5 block font-semibold">{s.transliteration}</span><span className="text-sm text-muted-foreground">{s.englishName} · {strings.ayahsCount.replace('{count}', String(s.ayahCount))}</span></span>
            <span className="text-muted-foreground transition group-hover:translate-x-1 group-hover:text-primary"><ChevronRight size={19}/></span>
          </button>;
        })}
      </div>
      {filteredSurahs.length === 0 && <p className="py-10 text-center text-sm text-muted-foreground">{strings.noSurahs}</p>}
    </section>
    <section className="mt-8 grid gap-4 md:grid-cols-[1fr_1.45fr]">
      <div className={`${card} p-5 sm:p-6`}>
        <div className="flex items-center gap-2 text-primary"><Leaf size={18}/><p className="text-xs font-bold uppercase tracking-[.16em]">{strings.practiceToday}</p></div>
        <h3 className="display mt-2 text-2xl">{strings.noRush}</h3>
        <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">{progress.language === 'ar' ? 'كل آية تتدرّب عليها تضيف ورقة إلى حديقتك الصغيرة. بلا عجلة ولا نقاط.' : 'Every ayah you practise adds a new leaf to your little garden. No rush, no scores.'}</p>
        <p className="mt-1 text-xs text-muted-foreground">{strings.gardenMilestone}</p>
        <div className="mt-5 flex items-center gap-2" aria-label={`${todayCount} ayahs practiced today`}>
          {Array.from({ length: 5 }).map((_, i) => <span key={i} className={`flex h-9 w-9 items-center justify-center rounded-full border ${i < gardens ? 'border-[#c6d3a1] bg-[#e7edcf] text-primary dark:bg-[#40533a]' : 'border-border bg-background text-muted-foreground/45'}`}><Leaf size={15}/></span>)}
          <span className="ml-2 text-sm text-muted-foreground">{todayCount} {strings.practicedToday}</span>
        </div>
        {flowers > 0 && <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#94702a]"><Flower2 size={16}/>{strings.flowersGrown.replace('{count}', String(flowers)).replace('{flower}', flowers === 1 ? 'flower' : 'flowers')}</p>}
      </div>
      <div className={`${card} flex items-center justify-between gap-4 overflow-hidden bg-[#f4edda] p-5 sm:p-6 dark:bg-[#39392c]`}>
        <div className="max-w-sm"><p className="text-xs font-bold uppercase tracking-[.16em] text-[#8f743c]">{strings.quietMoment}</p><h3 className="display mt-2 text-2xl">{progress.language === 'ar' ? 'اقرأ آية معًا' : 'Read a verse together'}</h3><p className="mt-2 text-sm leading-6 text-foreground/70">{progress.language === 'ar' ? 'استمع وانظر وجرّب الكلمات واحدة تلو الأخرى.' : 'Listen, look, and try the words one at a time.'}</p><button onClick={() => onOpen('al-fatiha', 1)} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-[#b39a63]/40 px-4 text-sm font-semibold text-foreground transition hover:bg-card" data-testid="button-start-practice">{strings.startWith} <ArrowRight size={16}/></button></div>
        <div className="arabic hidden rotate-[-8deg] text-5xl text-[#9a814a]/60 sm:block">اقْرَأْ</div>
      </div>
    </section>
  </main>;
}

function Learn({ progress, setPosition, practice, catalog, strings }: { progress: ReturnType<typeof useProgress>['progress']; setPosition: (id: string, number: number) => void; practice: (id: string, number: number) => void; catalog: CatalogSurah[]; strings: Copy }) {
  const params = useParams<{ surahId: string }>();
  const routeId = params.surahId || '';
  const surah = catalog.find((item) => item.id === routeId || String(item.chapter) === routeId);
  const fallback = surah ? surahs.find((item) => Number(item.chapter) === surah.chapter) : undefined;
  const [ayahNumber, setAyahNumber] = useState(progress.lastSurahId === surah?.id ? progress.lastAyahNumber : 1);
  const [ayahs, setAyahs] = useState<QuranAyah[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [word, setWord] = useState(-1);
  const audioRef = useRef<HTMLAudioElement>(null);
  const readerMainRef = useRef<HTMLElement>(null);
  const previousAyahNumber = useRef(ayahNumber);
  const playbackMode = useRef<'word' | 'ayah' | 'surah' | 'none'>('none');
  const [playing, setPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);

  useEffect(() => {
    setAyahNumber(progress.lastSurahId === surah?.id ? progress.lastAyahNumber : 1);
    setAyahs([]);
    setLoadFailed(false);
    if (!surah) { setLoading(false); return; }
    let active = true;
    setLoading(true);
    loadQuranChapter(surah.chapter)
      .then((items) => { if (active) { setAyahs(items); setLoading(false); } })
      .catch(() => {
        if (!active) return;
        if (fallback?.ayahs.length) {
          setAyahs(fallback.ayahs.map((item) => ({ ...item, words: [] })));
        } else {
          setLoadFailed(true);
        }
        setLoading(false);
      });
    return () => { active = false; };
  }, [surah?.chapter, surah?.id, fallback]);

  const ayah = ayahs.find((item) => item.number === ayahNumber);
  const words = useMemo(() => {
    if (!ayah) return [];
    if (ayah.words.length) return ayah.words;
    return ayah.arabicText.split(/\s+/).map((text, index) => ({
      text,
      audioUrl: `https://audio.qurancdn.com/wbw/${String(surah?.chapter || 1).padStart(3, '0')}_${String(ayah.number).padStart(3, '0')}_${String(index + 1).padStart(3, '0')}.mp3`,
    }));
  }, [ayah, surah?.chapter]);

  useEffect(() => {
    if (!surah || !ayah) return;
    setPosition(surah.id, ayah.number);
    setWord(-1);
  }, [surah?.id, ayah?.number, setPosition]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = progress.volume;
  }, [progress.volume]);

  useEffect(() => {
    if (previousAyahNumber.current !== ayahNumber) {
      previousAyahNumber.current = ayahNumber;
      if (window.matchMedia('(max-width: 639px)').matches) {
        readerMainRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [ayahNumber]);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio && playbackMode.current === 'surah' && surah) {
      const url = everyAyahUrl(surah.chapter, ayahNumber);
      audio.src = url;
      audio.load();
      audio.play().catch(() => { playbackMode.current = 'none'; setPlaying(false); });
    }
  }, [ayahNumber, surah?.chapter]);

  const stopAudio = () => {
    playbackMode.current = 'none';
    setPlaying(false);
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.currentTime = 0; }
  };
  const playSource = async (url: string, mode: 'word' | 'ayah' | 'surah') => {
    const audio = audioRef.current;
    if (!audio) return;
    setAudioError(false);
    playbackMode.current = mode;
    audio.src = url;
    audio.volume = progress.volume;
    audio.load();
    try { await audio.play(); } catch { playbackMode.current = 'none'; setPlaying(false); }
  };
  const playAyah = () => {
    if (!surah || !ayah) return;
    void playSource(everyAyahUrl(surah.chapter, ayah.number), 'ayah');
  };
  const playSurah = () => {
    if (!surah) return;
    playbackMode.current = 'surah';
    setWord(-1);
    if (ayahNumber !== 1) setAyahNumber(1);
    else void playSource(everyAyahUrl(surah.chapter, 1), 'surah');
  };
  const togglePlayback = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) audio.pause();
    else if (playbackMode.current === 'ayah' || playbackMode.current === 'surah') {
      audio.play().catch(() => setPlaying(false));
    }
    else playAyah();
  };
  const onAudioEnded = () => {
    if (playbackMode.current === 'surah' && surah && ayahNumber < surah.ayahCount) {
      setAyahNumber((number) => number + 1);
      return;
    }
    playbackMode.current = 'none';
    setPlaying(false);
  };

  if (!surah) return <main className="mx-auto max-w-3xl px-5 py-16 text-center"><h1 className="display text-3xl">{strings.unavailable}</h1><Link href="/" className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-5 font-semibold text-primary-foreground"><ArrowLeft size={17}/> {strings.backHome}</Link></main>;
  if (loading) return <main className="mx-auto max-w-3xl px-5 py-20 text-center text-muted-foreground"><p aria-live="polite">{strings.loading}</p></main>;
  if (loadFailed || !ayah) return <main className="mx-auto max-w-3xl px-5 py-16 text-center"><h1 className="display text-3xl">{strings.loadError}</h1><Link href="/" className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-5 font-semibold text-primary-foreground"><ArrowLeft size={17}/> {strings.backHome}</Link></main>;

  const playWord = (index: number) => {
    setWord(index);
    const url = words[index]?.audioUrl;
    if (url) void playSource(url, 'word');
  };
  return <main ref={readerMainRef} className="scroll-mt-3 mx-auto max-w-4xl px-4 pb-32 pt-4 sm:px-8 sm:pb-10 sm:pt-9" data-testid="reader-main">
    <div className="mb-2 flex items-center justify-between sm:mb-5">
      <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold text-muted-foreground hover:bg-secondary hover:text-foreground" data-testid="link-back-home"><ArrowLeft size={17}/> {strings.allSurahs}</Link>
      <span className="hidden text-sm text-muted-foreground sm:inline">{strings.ayah} {ayahNumber} {strings.of} {surah.ayahCount}</span>
    </div>
    <section className={`${card} overflow-hidden`}>
      <div className="border-b border-border/70 bg-secondary/45 px-5 py-3 text-center sm:px-10 sm:py-5">
        <p className="arabic text-2xl text-primary">{surah.arabicName}</p><h1 className="display mt-0.5 text-2xl sm:mt-1 sm:text-3xl">{surah.transliteration}</h1><p className="mt-0.5 text-xs text-muted-foreground sm:mt-1 sm:text-sm">{surah.englishName}</p>
      </div>
      <div className="px-4 py-4 sm:px-10 sm:py-10">
        <div className="mb-4 rounded-[1.35rem] bg-[#f3f0e6] px-3 py-3 dark:bg-[#273b31] sm:mb-7 sm:px-7 sm:py-5">
          <p className="mb-1 text-center text-[10px] font-bold uppercase tracking-[.18em] text-muted-foreground sm:mb-3 sm:text-xs">{progress.language === 'ar' ? 'الآية كاملة' : 'Full ayah'}</p>
          <p className="arabic text-center text-3xl leading-[1.65] text-foreground sm:text-5xl sm:leading-[1.9]" dir="rtl" lang="ar" data-testid="text-full-ayah">{ayah.arabicText}</p>
        </div>
        <p className="mb-2 text-center text-[10px] font-bold uppercase tracking-[.18em] text-muted-foreground sm:mb-5 sm:text-xs">{strings.tapWord}</p>
        <div className="flex min-h-[88px] flex-wrap items-center justify-center gap-x-1 gap-y-0 text-center sm:min-h-[132px] sm:gap-x-2 sm:gap-y-1" dir="rtl" aria-label="Arabic words">
          {words.map((item, i) => {
            const tajweed = tajweedClass(item.text, words[i + 1]?.text);
            const tone = tajweed === 'ikhfa' ? 'text-[#b26938]' : tajweed === 'idgham' ? 'text-[#3f8e70]' : tajweed === 'iqlab' ? 'text-[#8b6eac]' : tajweed === 'izhar' ? 'text-[#4f83aa]' : 'text-foreground';
            return <button key={`${i}-${item.text}`} onClick={() => playWord(i)} aria-label={`${strings.word} ${i + 1}: ${item.text}`} aria-pressed={word === i} className={`arabic min-h-12 rounded-xl px-1.5 text-3xl leading-[1.6] transition sm:min-h-[58px] sm:px-2 sm:text-5xl sm:leading-[1.7] ${word === i ? 'bg-[#e8d7a6] text-[#31473b] shadow-sm dark:bg-[#716640] dark:text-[#fff4d0]' : `${tone} hover:bg-secondary/75`}`} data-testid={`button-word-${i + 1}`}>{item.text}</button>;
          })}
        </div>
        {word >= 0 && <p className="mt-1 text-center text-sm font-medium text-primary" role="status">{strings.word} {word + 1} {strings.of} {words.length}</p>}
        <div className="mx-auto my-4 h-px max-w-lg bg-border sm:my-7"/>
        <p dir="ltr" lang="en" className="text-center text-base font-medium leading-7 sm:text-xl sm:leading-8" data-testid="text-translation">{ayah.translation}</p>
        <div className="mt-5 grid grid-cols-2 gap-2 sm:mt-8 sm:flex sm:flex-row sm:items-center sm:justify-center sm:gap-3">
          <button onClick={playSurah} className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full border border-border px-2 text-xs font-semibold text-foreground transition hover:bg-secondary sm:gap-2 sm:px-5 sm:text-base" data-testid="button-play-surah">
            <Headphones size={18}/> {strings.listenSurah}
          </button>
          <button onClick={togglePlayback} className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full bg-primary px-2 text-xs font-semibold text-primary-foreground transition hover:brightness-105 sm:gap-2 sm:px-6 sm:text-base" data-testid="button-audio">
            {playing ? <Pause size={18}/> : <Play size={18}/>} {playing ? strings.pause : strings.listenAyah}
          </button>
          <button onClick={stopAudio} className="col-span-2 mx-auto inline-flex min-h-11 w-11 items-center justify-center rounded-full border border-border px-0 text-muted-foreground transition hover:bg-secondary sm:col-span-1 sm:mx-0 sm:min-h-12 sm:w-auto sm:gap-2 sm:px-4 sm:font-semibold" aria-label={strings.stop} data-testid="button-stop-audio">
            <StopCircle size={18}/> <span className="sr-only">{strings.stop}</span>
          </button>
          <audio ref={audioRef} preload="none" crossOrigin="anonymous" onEnded={onAudioEnded} onError={() => { playbackMode.current = 'none'; setPlaying(false); setAudioError(true); }} onPause={() => setPlaying(false)} onPlay={() => setPlaying(true)} aria-label="Quran recitation audio"/>
        </div>
        <p className="mt-2 text-center text-xs text-muted-foreground sm:mt-3">{strings.audioNote}</p>
        {audioError && <p className="mt-2 text-center text-sm text-destructive" role="alert">{strings.audioUnavailable}</p>}
        <p className="mt-3 hidden text-center text-xs text-muted-foreground sm:block">{progress.language === 'ar' ? 'تساعد الألوان على ملاحظة بعض أحكام التجويد؛ تعلّم التلاوة من معلّم.' : 'Color cues highlight a few common tajweed patterns; ask a teacher for detailed recitation guidance.'}</p>
      </div>
    </section>
    <div className="ayah-step-dock fixed inset-x-0 bottom-0 z-30 border-t border-border/80 bg-card/95 px-3 pt-3 shadow-[0_-8px_28px_rgba(42,53,43,.10)] backdrop-blur-lg sm:static sm:mt-4 sm:rounded-2xl sm:border sm:bg-card/90 sm:px-5 sm:pb-4 sm:pt-4 sm:shadow-sm">
      <div className="mx-auto max-w-4xl">
        <div className="mb-2 flex items-center justify-between text-xs font-semibold text-muted-foreground">
          <span>{strings.ayah} {ayahNumber} {strings.of} {surah.ayahCount}</span>
          <span>{Math.round((ayahNumber / surah.ayahCount) * 100)}%</span>
        </div>
        <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-secondary" role="progressbar" aria-label={`${strings.ayah} ${ayahNumber} ${strings.of} ${surah.ayahCount}`} aria-valuemin={1} aria-valuemax={surah.ayahCount} aria-valuenow={ayahNumber}>
          <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${(ayahNumber / surah.ayahCount) * 100}%` }}/>
        </div>
        <div className="grid grid-cols-[1fr_1.3fr_1fr] items-center gap-2 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] sm:pb-0">
          <button disabled={ayahNumber <= 1} onClick={() => { stopAudio(); setAyahNumber((n) => Math.max(1, n - 1)); }} className="inline-flex min-h-14 items-center justify-center gap-1 rounded-2xl px-2 text-xs font-semibold text-foreground transition hover:bg-secondary disabled:opacity-35 sm:gap-2 sm:px-3 sm:text-sm" data-testid="button-previous-ayah"><ArrowLeft size={17}/> {strings.previous}</button>
          <button onClick={() => { practice(surah.id, ayah.number); if (ayahNumber < surah.ayahCount) { stopAudio(); setAyahNumber((n) => n + 1); } }} className="inline-flex min-h-14 items-center justify-center gap-1 rounded-2xl bg-[#e8eddf] px-2 text-xs font-semibold text-primary transition hover:bg-secondary dark:bg-[#304238] sm:gap-2 sm:px-3 sm:text-sm" data-testid="button-practised"><Check size={17}/> {ayahNumber === surah.ayahCount ? strings.practiced : strings.practiceThis}</button>
          <button disabled={ayahNumber >= surah.ayahCount} onClick={() => { stopAudio(); setAyahNumber((n) => Math.min(surah.ayahCount, n + 1)); }} className="inline-flex min-h-14 items-center justify-center gap-1 rounded-2xl px-2 text-xs font-semibold text-foreground transition hover:bg-secondary disabled:opacity-35 sm:gap-2 sm:px-3 sm:text-sm" data-testid="button-next-ayah">{strings.next} <ArrowRight size={17}/></button>
        </div>
      </div>
    </div>
  </main>;
}

function everyAyahUrl(chapter: number, ayah: number) {
  return `https://everyayah.com/data/Alafasy_128kbps/${String(chapter).padStart(3, '0')}${String(ayah).padStart(3, '0')}.mp3`;
}

function tajweedClass(word: string, nextWord?: string): 'ikhfa' | 'idgham' | 'iqlab' | 'izhar' | null {
  if (!nextWord || !(/[نْ]/.test(word) || /[ًٌٍ]/.test(word))) return null;
  const next = nextWord.replace(/[\u064B-\u065F\u0670]/g, '').charAt(0);
  if ('ءهعحغخ'.includes(next)) return 'izhar';
  if (next === 'ب') return 'iqlab';
  if ('يرملون'.includes(next)) return 'idgham';
  if ('تثجدذزسشصضطظفقك'.includes(next)) return 'ikhfa';
  return null;
}

function Settings({ progress, setProgress, strings }: { progress: ReturnType<typeof useProgress>['progress']; setProgress: ReturnType<typeof useProgress>['setProgress']; strings: Copy }) {
  const [open, setOpen] = useState(false);
  const [holding, setHolding] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const beginHold = () => { setHolding(true); timer.current = setTimeout(() => { setOpen(true); setHolding(false); }, 1100); };
  const endHold = () => { setHolding(false); if (timer.current) clearTimeout(timer.current); };
  const setLanguage = (language: 'en' | 'ar') => setProgress((p) => ({ ...p, language }));
  const reset = () => {
    const message = progress.language === 'ar'
      ? 'هل تريد مسح التقدّم؟ ستبقى إعدادات اللغة والصوت كما هي.'
      : 'Clear all your practice progress? Your language and volume settings will stay.';
    if (window.confirm(message)) setProgress((p) => ({ ...p, lastSurahId: 'al-fatiha', lastAyahNumber: 1, practicedAyahsByDay: {} }));
  };
  return <main className="mx-auto max-w-2xl px-5 pb-12 pt-8 sm:px-8 sm:pt-12">
    <Link href="/" className="mb-6 inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold text-muted-foreground hover:bg-secondary hover:text-foreground" data-testid="link-settings-home"><ArrowLeft size={17}/> {strings.home}</Link>
    <div className={`${card} overflow-hidden`}>
      <div className="bg-[#e7eddf] px-6 py-7 dark:bg-[#263c31] sm:px-9">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-card text-primary"><SettingsIcon size={22}/></div>
        <p className="text-xs font-bold uppercase tracking-[.18em] text-primary">{strings.grownUps}</p><h1 className="display mt-1 text-4xl">{strings.parentSettings}</h1>
        <p className="mt-2 max-w-md text-sm leading-6 text-foreground/70">{progress.language === 'ar' ? 'بوابة صغيرة تحمي الإعدادات من أيدي الصغار.' : 'A little gate keeps settings safe from curious little fingers.'}</p>
      </div>
      {!open ? <div className="px-6 py-8 text-center sm:px-9">
        <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-secondary text-primary"><LockKeyhole size={25}/></div>
        <h2 className="display text-2xl">{strings.gate}</h2><p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">{strings.holdInstruction}</p>
        <button onPointerDown={beginHold} onPointerUp={endHold} onPointerLeave={endHold} onPointerCancel={endHold} onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') beginHold(); }} onKeyUp={endHold} className={`mt-6 inline-flex min-h-14 min-w-56 items-center justify-center rounded-full px-6 font-semibold text-primary-foreground transition ${holding ? 'scale-[.98] bg-[#7b936f]' : 'bg-primary hover:brightness-105'}`} data-testid="button-parent-gate">{strings.hold}</button>
        <div className="mx-auto mt-4 h-1.5 max-w-56 overflow-hidden rounded-full bg-secondary"><div className={`h-full rounded-full bg-primary transition-all duration-[1100ms] ${holding ? 'w-full' : 'w-0'}`}/></div>
        <p className="mt-2 text-xs text-muted-foreground">{progress.language === 'ar' ? 'واصل الضغط لثانية واحدة' : 'Keep holding for one second'}</p>
      </div> : <div className="divide-y divide-border px-6 sm:px-9">
        <section className="py-6">
          <div><h2 className="font-semibold">{strings.language}</h2><p className="mt-1 text-sm text-muted-foreground">{progress.language === 'ar' ? 'اختر لغة واجهة التطبيق.' : 'Choose the language used in the app.'}</p></div>
          <div className="mt-4 flex gap-2" role="group" aria-label="Reading language">
             {(['en', 'ar'] as const).map((lang) => <button key={lang} onClick={() => setLanguage(lang)} aria-pressed={progress.language === lang} className={`min-h-12 rounded-full px-5 text-sm font-semibold transition ${progress.language === lang ? 'bg-primary text-primary-foreground' : 'border border-border hover:bg-secondary'}`} data-testid={`button-language-${lang}`}>{lang === 'en' ? strings.english : strings.arabic}</button>)}
          </div>
        </section>
        <section className="flex flex-wrap items-center justify-between gap-4 py-6">
          <div><h2 className="font-semibold">{strings.volume}</h2><p className="mt-1 text-sm text-muted-foreground">{progress.language === 'ar' ? 'اضبط مستوى صوت التلاوة.' : 'Adjust the sound for your little learner.'}</p></div>
          <div className="flex min-w-48 items-center gap-3"><VolumeX size={18} className="text-muted-foreground"/><input aria-label="Recitation volume" data-testid="input-volume" type="range" min="0" max="1" step="0.05" value={progress.volume} onChange={(e) => setProgress((p) => ({ ...p, volume: Number(e.target.value) }))} className="w-full accent-primary"/><Volume2 size={18} className="text-primary"/></div>
        </section>
        <section className="flex flex-wrap items-center justify-between gap-4 py-6">
          <div><h2 className="font-semibold">{strings.appearance}</h2><p className="mt-1 text-sm text-muted-foreground">{progress.language === 'ar' ? 'اختر مظهرًا فاتحًا أو داكنًا.' : 'Choose a cozy light or dark page.'}</p></div>
          <button onClick={() => setProgress((p) => ({ ...p, darkMode: !p.darkMode, darkModeCustomized: true }))} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-sm font-semibold hover:bg-secondary" data-testid="button-dark-mode">{progress.darkMode ? <Sun size={17}/> : <Moon size={17}/>} {progress.darkMode ? (progress.language === 'ar' ? 'المظهر الفاتح' : 'Light mode') : (progress.language === 'ar' ? 'المظهر الداكن' : 'Dark mode')}</button>
        </section>
        <section className="flex flex-wrap items-center justify-between gap-4 py-6">
          <div><h2 className="font-semibold">{strings.fresh}</h2><p className="mt-1 text-sm text-muted-foreground">{strings.clearProgress}</p></div>
          <button onClick={reset} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#d9b5aa] px-4 text-sm font-semibold text-[#9b5145] transition hover:bg-[#f8e9e4] dark:hover:bg-[#50352f]" data-testid="button-reset-progress"><RotateCcw size={16}/> {progress.language === 'ar' ? 'إعادة ضبط التقدّم' : 'Reset progress'}</button>
        </section>
        <div className="pb-6 pt-2 text-center"><button onClick={() => setOpen(false)} className="min-h-10 rounded-full px-4 text-sm font-semibold text-muted-foreground hover:bg-secondary" data-testid="button-close-settings">{strings.closeSettings}</button></div>
      </div>}
    </div>
  </main>;
}

export default App;
