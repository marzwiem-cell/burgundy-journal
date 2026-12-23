/**
 * Adhkar. The Qur'anic text comes from the quran-json package (CC BY 4.0,
 * Tanzil text, Saheeh International translation). The supplications and
 * transliterations are those of Hisn al-Muslim as published on sunnah.com.
 * Do not retype or edit these strings by hand.
 */
export interface Dhikr { id: string; title: string; count: number; when: string; ar: string; tl: string; en: string; ref: string; url: string; audio?: number[]; evening?: { ar: string; tl: string; en: string } }
/** Ayah recitation by Mishary Alafasy, streamed from the Islamic Network CDN. */
export const ayahUrl = (n: number) => `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${n}.mp3`
export const ADHKAR: Dhikr[] = [
  { id: "kursi", title: "Ayat al-Kursi", count: 1, when: "both",
    ar: "ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ٱلۡحَيُّ ٱلۡقَيُّومُۚ لَا تَأۡخُذُهُۥ سِنَةٞ وَلَا نَوۡمٞۚ لَّهُۥ مَا فِي ٱلسَّمَٰوَٰتِ وَمَا فِي ٱلۡأَرۡضِۗ مَن ذَا ٱلَّذِي يَشۡفَعُ عِندَهُۥٓ إِلَّا بِإِذۡنِهِۦۚ يَعۡلَمُ مَا بَيۡنَ أَيۡدِيهِمۡ وَمَا خَلۡفَهُمۡۖ وَلَا يُحِيطُونَ بِشَيۡءٖ مِّنۡ عِلۡمِهِۦٓ إِلَّا بِمَا شَآءَۚ وَسِعَ كُرۡسِيُّهُ ٱلسَّمَٰوَٰتِ وَٱلۡأَرۡضَۖ وَلَا يَـُٔودُهُۥ حِفۡظُهُمَاۚ وَهُوَ ٱلۡعَلِيُّ ٱلۡعَظِيمُ",
    tl: "Allāhu lā ilāha illā huwa 'l-Ḥayyul-Qayyūm, lā ta'khudhuhu sinatun wa lā nawm, lahu mā fis-samāwāti wa māfil-arḍ, man dhal-ladhī yashfa`u `indahu illā bi'idhnih, ya`lamu mā bayna aydīhim wa mā khalfahum, wa lā yuḥīṭūna bishay'im-min `ilmihi illā bimā shā', wasi`a kursiyyuhus-samāwāti wal-arḍ, wa lā ya'ūduhu hifẓuhumā, wa huwal-`Aliyyu'l-`Aẓīm.",
    en: "Allah, there is no deity except Him, the Ever-Living, the Sustainer of [all] existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth. Who is it that can intercede with Him except by His permission? He knows what is [presently] before them and what will be after them, and they encompass not a thing of His knowledge except for what He wills. His Kursi extends over the heavens and the earth, and their preservation tires Him not. And He is the Most High, the Most Great.",
    ref: "Qur'an 2:255. Hisn al-Muslim 75", url: "https://sunnah.com/hisn:75", audio: [262] },
  { id: "quls", title: "Al-Ikhlas, Al-Falaq and An-Nas", count: 3, when: "both",
    ar: "بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ\nقُلۡ هُوَ ٱللَّهُ أَحَدٌ ۝ ٱللَّهُ ٱلصَّمَدُ ۝ لَمۡ يَلِدۡ وَلَمۡ يُولَدۡ ۝ وَلَمۡ يَكُن لَّهُۥ كُفُوًا أَحَدُۢ\nبِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ\nقُلۡ أَعُوذُ بِرَبِّ ٱلۡفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ ٱلنَّفَّـٰثَٰتِ فِي ٱلۡعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ\nبِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ\nقُلۡ أَعُوذُ بِرَبِّ ٱلنَّاسِ ۝ مَلِكِ ٱلنَّاسِ ۝ إِلَٰهِ ٱلنَّاسِ ۝ مِن شَرِّ ٱلۡوَسۡوَاسِ ٱلۡخَنَّاسِ ۝ ٱلَّذِي يُوَسۡوِسُ فِي صُدُورِ ٱلنَّاسِ ۝ مِنَ ٱلۡجِنَّةِ وَٱلنَّاسِ",
    tl: "Bismillāhir-Raḥmānir-Raḥīm. Qul huwallāhu aḥad. Allāhuṣ-ṣamad. Lam yalid wa lam yūlad. Wa lam yakun lahu kufuwan aḥad.\nBismillāhir-Raḥmānir-Raḥīm. Qul a`ūdhu birabbil-falaq. Min sharri mā khalaq. Wa min sharri ghāsiqin idhā waqab. Wa min sharrin-naffāthāti fil-`uqad. Wa min sharri ḥāsidin idhā ḥasad.\nBismillāhir-Raḥmānir-Raḥīm. Qul a`ūdhu birabbin-nās. Malikin-nās. 'Ilāhin-nās. Min sharri 'l-waswāsil-khannās. Alladhī yuwaswisu fī ṣudūrin-nās. Minal-jinnati wannās.",
    en: "In the name of Allah, the Entirely Merciful, the Especially Merciful. Say, “He is Allah, [who is] One, Allah, the Eternal Refuge. He neither begets nor is born, nor is there to Him any equivalent.”\nSay, “I seek refuge in the Lord of daybreak from the evil of that which He created, and from the evil of darkness when it settles, and from the evil of the blowers in knots, and from the evil of an envier when he envies.”\nSay, “I seek refuge in the Lord of mankind, the Sovereign of mankind, the God of mankind, from the evil of the retreating whisperer, who whispers [evil] into the breasts of mankind, from among the jinn and mankind.”",
    ref: "Qur'an 112, 113 and 114. Hisn al-Muslim 76, citing Abu Dawud and at-Tirmidhi", url: "https://sunnah.com/hisn:76", audio: [1, 6222, 6223, 6224, 6225, 1, 6226, 6227, 6228, 6229, 6230, 1, 6231, 6232, 6233, 6234, 6235, 6236] },
  { id: "bika", title: "By You we enter this time", count: 1, when: "both",
    ar: "اللّهُمَّ بِكَ أَصْبَحْنا وَبِكَ أَمْسَينا وَبِكَ نَحْيا وَبِكَ نَموتُ وَإِلَيْكَ النِّشور",
    tl: "Allāhumma bika aṣbaḥnā, wa bika amsaynā, wa bika naḥyā, wa bika namūt, wa ilaykan-nushūr.",
    en: "O Allah, by You we enter the morning and by You we enter the evening, by You we live and by You we die, and to You is the Final Return.",
    ref: "Hisn al-Muslim 78, citing Sahih at-Tirmidhi", url: "https://sunnah.com/hisn:78",
    evening: { ar: "اللهم بك أمسينا وبك أصبحنا وبك نحيا وبك نموت وإليك المصير", tl: "Allāhumma bika amsaynā wa bika aṣbaḥnā, wa bika naḥyā, wa bika namūt, wa ilaykal-maṣīr", en: "O Allah, You bring us the end of the day as You bring us its beginning. You bring us life and You bring us death, and to You is our fate." } },
  { id: "sayyid", title: "Sayyid al-Istighfar", count: 1, when: "both",
    ar: "اللّهمَّ أَنْتَ رَبِّي لا إلهَ إلاّ أَنْتَ خَلَقْتَني وَأَنا عَبْدُك وَأَنا عَلى عَهْدِكَ وَوَعْدِكَ ما اسْتَطَعْت أَعوذُ بِكَ مِنْ شَرِّ ما صَنَعْت أَبوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ وَأَبوءُ بِذَنْبي فَاغْفِرْ لي فَإِنَّهُ لا يَغْفِرُ الذُّنوبَ إِلاّ أَنْتَ",
    tl: "Allāhumma anta Rabbī lā ilāha illā ant, khalaqtanī wa anā `abduk, wa anā `alā `ahdika wa wa`dika mastaṭa`t, a`ūdhu bika min sharri mā ṣana`t, abū'u laka bi ni`matika `alay, wa abū'u bidhanbī faghfir lī fa'innahu lā yaghfirudh-dhunūba illā ant.",
    en: "O Allah, You are my Lord, there is none worthy of worship but You. You created me and I am Your slave. I keep Your covenant, and my pledge to You so far as I am able. I seek refuge in You from the evil of what I have done. I admit to Your blessings upon me, and I admit to my misdeeds. Forgive me, for there is none who may forgive sins but You.",
    ref: "Hisn al-Muslim 79, citing al-Bukhari", url: "https://sunnah.com/hisn:79" },
  { id: "bismillah", title: "In the Name of Allah", count: 3, when: "both",
    ar: "بِسمِ اللهِ الذي لا يَضُرُّ مَعَ اسمِهِ شَيءٌ في الأرْضِ وَلا في السّماءِ وَهوَ السّميعُ العَليم",
    tl: "Bismillāhi 'l-ladhī lā yaḍurru ma`a-smihi shay'un fil-'arḍi wa lā fis-samā' wa huwas-Samī `ul-`Alīm.",
    en: "In the Name of Allah, with Whose Name nothing can cause harm in the earth nor in the heavens, and He is the All-Hearing, the All-Knowing.",
    ref: "Hisn al-Muslim 86, citing Abu Dawud, at-Tirmidhi and Ibn Majah", url: "https://sunnah.com/hisn:86" },
  { id: "radeetu", title: "I am pleased with Allah as my Lord", count: 3, when: "both",
    ar: "رَضيتُ بِاللهِ رَبَّاً وَبِالإسْلامِ ديناً وَبِمُحَمَّدٍ نَبِيّاً",
    tl: "Raḍītu billāhi Rabba, wa bil-Islāmi dīna, wa bi-Muḥammadin (ṣallallāhu `alayhi wa sallama) nabiyya.",
    en: "I am pleased with Allah as my Lord, with Islam as my religion, and with Muhammad (peace and blessings of Allah be upon him) as my Prophet.",
    ref: "Hisn al-Muslim 87, citing Ahmad, an-Nasa'i and at-Tirmidhi", url: "https://sunnah.com/hisn:87" },
  { id: "subhan", title: "Glory and praise", count: 100, when: "both",
    ar: "سُبْحانَ اللهِ وَبِحَمْدِهِ",
    tl: "Subḥānallāhi wa biḥamdih.",
    en: "Glory is to Allah and praise is to Him.",
    ref: "Hisn al-Muslim 91", url: "https://sunnah.com/hisn:91" },
  { id: "kalimat", title: "The Perfect Words of Allah", count: 3, when: "evening",
    ar: "أَعوذُ بِكَلِماتِ اللّهِ التّامّاتِ مِنْ شَرِّ ما خَلَق",
    tl: "A`ūdhu bikalimāti-llāhit-tāmmāti min sharri mā khalaq.",
    en: "I seek refuge in the Perfect Words of Allah from the evil of what He has created.",
    ref: "Hisn al-Muslim 97, citing Ahmad, an-Nasa'i and at-Tirmidhi", url: "https://sunnah.com/hisn:97" },
]
