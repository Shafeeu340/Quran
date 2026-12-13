export type Ayah = { number: number; arabicText: string; translation: string; translationArabic?: string; transliteration?: string };
export type Surah = { id: string; arabicName: string; transliteration: string; englishName: string; ayahCount: number; ayahs: Ayah[]; chapter: string };

export const surahs: Surah[] = [
  { id: 'al-fatiha', arabicName: 'سُورَةُ الْفَاتِحَة', transliteration: 'Al-Fātiḥah', englishName: 'The Opening', ayahCount: 7, chapter: '01', ayahs: [
    { number: 1, arabicText: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', transliteration: 'Bismillāhir-raḥmānir-raḥīm', translation: 'In the name of Allah, the Most Kind, the Most Caring.', translationArabic: 'باسم الله الرحمن الرحيم' },
    { number: 2, arabicText: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', transliteration: 'Al-ḥamdu lillāhi rabbil-ʿālamīn', translation: 'All praise is for Allah, Lord of all worlds.', translationArabic: 'الحمد لله رب العالمين' },
    { number: 3, arabicText: 'الرَّحْمَٰنِ الرَّحِيمِ', transliteration: 'Ar-raḥmānir-raḥīm', translation: 'The Most Kind, the Most Caring.', translationArabic: 'الرحمن الرحيم' },
    { number: 4, arabicText: 'مَالِكِ يَوْمِ الدِّينِ', transliteration: 'Māliki yawmid-dīn', translation: 'Master of the Day of Judgement.', translationArabic: 'مالك يوم الجزاء' },
    { number: 5, arabicText: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', transliteration: 'Iyyāka naʿbudu wa iyyāka nastaʿīn', translation: 'You alone we worship, and You alone we ask for help.', translationArabic: 'إياك نعبد وإياك نستعين' },
    { number: 6, arabicText: 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ', transliteration: 'Ihdinaṣ-ṣirāṭal-mustaqīm', translation: 'Guide us to the straight path.', translationArabic: 'اهدنا الطريق المستقيم' },
    { number: 7, arabicText: 'صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ', transliteration: 'Ṣirāṭal-ladhīna anʿamta ʿalayhim ghayril-maghḍūbi ʿalayhim wa laḍ-ḍāllīn', translation: 'The path of those You have blessed, not those who have earned anger, nor those who have gone astray.', translationArabic: 'طريق الذين أنعمت عليهم، لا طريق من غضبت عليهم ولا الضالين' },
  ] },
  { id: 'al-ikhlas', arabicName: 'سُورَةُ الْإِخْلَاص', transliteration: 'Al-Ikhlāṣ', englishName: 'Sincerity', ayahCount: 4, chapter: '112', ayahs: [
    { number: 1, arabicText: 'قُلْ هُوَ اللَّهُ أَحَدٌ', transliteration: 'Qul huwallāhu aḥad', translation: 'Say, “He is Allah, the One.”', translationArabic: 'قل هو الله الواحد' },
    { number: 2, arabicText: 'اللَّهُ الصَّمَدُ', transliteration: 'Allāhuṣ-ṣamad', translation: 'Allah, the One we all need.', translationArabic: 'الله الصمد الذي نحتاج إليه' },
    { number: 3, arabicText: 'لَمْ يَلِدْ وَلَمْ يُولَدْ', transliteration: 'Lam yalid wa lam yūlad', translation: 'He has no child, and He was not born.', translationArabic: 'لم يلد ولم يولد' },
    { number: 4, arabicText: 'وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ', transliteration: 'Wa lam yakul-lahū kufuwan aḥad', translation: 'And there is nothing like Him.', translationArabic: 'وليس له مثيل' },
  ] },
  { id: 'al-falaq', arabicName: 'سُورَةُ الْفَلَق', transliteration: 'Al-Falaq', englishName: 'The Daybreak', ayahCount: 5, chapter: '113', ayahs: [
    { number: 1, arabicText: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ', transliteration: 'Qul aʿūdhu birabbil-falaq', translation: 'Say, “I seek protection with the Lord of daybreak.”', translationArabic: 'قل أستعيذ برب الصبح' },
    { number: 2, arabicText: 'مِنْ شَرِّ مَا خَلَقَ', transliteration: 'Min sharri mā khalaq', translation: 'From the harm of what He created.', translationArabic: 'من شر ما خلق' },
    { number: 3, arabicText: 'وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ', transliteration: 'Wa min sharri ghāsiqin idhā waqab', translation: 'And from the harm of the night when it grows dark.', translationArabic: 'ومن شر الليل إذا أظلم' },
    { number: 4, arabicText: 'وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ', transliteration: 'Wa min sharrin-naffāthāti fil-ʿuqad', translation: 'And from the harm of those who blow on knots.', translationArabic: 'ومن شر من ينفث في العقد' },
    { number: 5, arabicText: 'وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ', transliteration: 'Wa min sharri ḥāsidin idhā ḥasad', translation: 'And from the harm of an envious person when they envy.', translationArabic: 'ومن شر حاسد إذا حسد' },
  ] },
  { id: 'an-nas', arabicName: 'سُورَةُ النَّاس', transliteration: 'An-Nās', englishName: 'Mankind', ayahCount: 6, chapter: '114', ayahs: [
    { number: 1, arabicText: 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ', transliteration: 'Qul aʿūdhu birabbin-nās', translation: 'Say, “I seek protection with the Lord of people.”', translationArabic: 'قل أستعيذ برب الناس' },
    { number: 2, arabicText: 'مَلِكِ النَّاسِ', transliteration: 'Malikin-nās', translation: 'The King of people.', translationArabic: 'ملك الناس' },
    { number: 3, arabicText: 'إِلَٰهِ النَّاسِ', transliteration: 'Ilāhin-nās', translation: 'The God of people.', translationArabic: 'إله الناس' },
    { number: 4, arabicText: 'مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ', transliteration: 'Min sharril-waswāsil-khannās', translation: 'From the harm of the whisperer who slips away.', translationArabic: 'من شر الوسواس الذي يختفي' },
    { number: 5, arabicText: 'الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ', transliteration: 'Alladhī yuwaswisu fī ṣudūrin-nās', translation: 'Who whispers into the hearts of people.', translationArabic: 'الذي يهمس في قلوب الناس' },
    { number: 6, arabicText: 'مِنَ الْجِنَّةِ وَالنَّاسِ', transliteration: 'Minal-jinnati wan-nās', translation: 'From among jinn and people.', translationArabic: 'من الجن والناس' },
  ] },
  { id: 'al-kawthar', arabicName: 'سُورَةُ الْكَوْثَر', transliteration: 'Al-Kawthar', englishName: 'Abundance', ayahCount: 3, chapter: '108', ayahs: [
    { number: 1, arabicText: 'إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ', transliteration: 'Innā aʿṭaynākal-kawthar', translation: 'We have surely given you abundant goodness.', translationArabic: 'لقد أعطيناك الخير الكثير' },
    { number: 2, arabicText: 'فَصَلِّ لِرَبِّكَ وَانْحَرْ', transliteration: 'Faṣalli lirabbika wanḥar', translation: 'So pray to your Lord and make a sacrifice.', translationArabic: 'فصل لربك وقدم قربانا' },
    { number: 3, arabicText: 'إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ', transliteration: 'Inna shāni’aka huwal-abtar', translation: 'The one who hates you will be cut off.', translationArabic: 'إن مبغضك هو المنقطع' },
  ] },
];
