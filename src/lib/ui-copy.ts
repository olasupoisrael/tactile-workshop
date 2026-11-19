// src/lib/ui-copy.ts
// Localized UI strings, world names, and mathematical glossary cues across
// English, Pidgin, Hausa, Yorùbá, and Igbo (CAST voice rules: <= 12 words, no emojis).

import type { UiLanguage } from "@/lib/language-prefs";
import type { WorldId } from "@/lib/progress-storage";

export type UiCopyBundle = {
  readonly backToMap: string;
  readonly primarySchool: string;
  readonly secondaryStudio: string;
  readonly switchSchool: string;
  readonly schoolShort: string;
  readonly yourCharacter: string;
  readonly savedOnDevice: string;
  readonly editAvatar: string;
  readonly passportGoal: string;
  readonly stampsWord: string;
  readonly streakWord: string;
  readonly nextStopPrefix: string;
  readonly reviewReadySuffix: string;
  readonly continueCtaPrefix: string;
  readonly startCtaPrefix: string;
  readonly listenLabel: string;
  readonly stopListeningLabel: string;
  readonly showHint: string;
  readonly hideHint: string;
  readonly showWorking: string;
  readonly hideWorking: string;
  readonly tryAgain: string;
  readonly continueNext: string;
  readonly understood: string;
  readonly finishRound: string;
  readonly notYet: string;
  readonly solution: string;
  readonly fixItRound: string;
  readonly stepWorkingTitle: string;
  readonly answerPrefix: string;
  readonly hintPrefix: string;
  readonly soundLabel: string;
  readonly soundOn: string;
  readonly soundOff: string;
  readonly offlineReady: string;
  readonly offlineNow: string;
  readonly mathCueLabel: string;
  readonly choosePortalTitle: string;
  readonly stayHere: string;
  readonly progressReport: string;
  readonly installApp: string;
  readonly shareProgress: string;
  readonly conceptGuide: string;
  readonly scratchpad: string;
  readonly examCbtMode: string;
  readonly practiceMode: string;
  readonly nextHint: string;
  readonly reviewDue: string;
};

export const UI_COPY: Record<UiLanguage, UiCopyBundle> = {
  en: {
    backToMap: "Map",
    primarySchool: "Primary School",
    secondaryStudio: "Secondary Studio",
    switchSchool: "Switch School",
    schoolShort: "School",
    yourCharacter: "Your character",
    savedOnDevice: "Saved on this device only.",
    editAvatar: "Edit Avatar",
    passportGoal: "Passport Goal",
    stampsWord: "Stamps",
    streakWord: "Streak",
    nextStopPrefix: "Next stop",
    reviewReadySuffix: "review topics ready",
    continueCtaPrefix: "Continue",
    startCtaPrefix: "Start",
    listenLabel: "Listen",
    stopListeningLabel: "Stop",
    showHint: "Show Hint",
    hideHint: "Hide Hint",
    showWorking: "Show working",
    hideWorking: "Hide working",
    tryAgain: "Try again",
    continueNext: "Continue",
    understood: "I understand",
    finishRound: "Finish Round",
    notYet: "Not yet",
    solution: "Solution",
    fixItRound: "Fix-it round",
    stepWorkingTitle: "STEP-BY-STEP WORKING",
    answerPrefix: "Answer",
    hintPrefix: "Hint",
    soundLabel: "Sound & Speech",
    soundOn: "Chimes + Auto-read on",
    soundOff: "Muted (Listen button active)",
    offlineReady: "Offline ready",
    offlineNow: "Offline mode",
    mathCueLabel: "Study Tip",
    choosePortalTitle: "Choose Primary School or Secondary Studio",
    stayHere: "Stay Here",
    progressReport: "Progress & Backup",
    installApp: "Install App",
    shareProgress: "Share Progress",
    conceptGuide: "Concept Guide",
    scratchpad: "Scratchpad",
    examCbtMode: "Timed CBT Exam",
    practiceMode: "Practice Mode",
    nextHint: "Next Hint",
    reviewDue: "Due for review",
  },
  pcm: {
    backToMap: "Map",
    primarySchool: "Primary School",
    secondaryStudio: "Secondary Studio",
    switchSchool: "Switch School",
    schoolShort: "School",
    yourCharacter: "Your person",
    savedOnDevice: "E save for dis phone only.",
    editAvatar: "Edit Look",
    passportGoal: "Passport Goal",
    stampsWord: "Stamps",
    streakWord: "Streak",
    nextStopPrefix: "Next stop",
    reviewReadySuffix: "review topics ready",
    continueCtaPrefix: "Start",
    startCtaPrefix: "Start",
    listenLabel: "Hear am",
    stopListeningLabel: "Stop",
    showHint: "Small Hint",
    hideHint: "Hide Hint",
    showWorking: "Show working",
    hideWorking: "Hide working",
    tryAgain: "Try again",
    continueNext: "Continue",
    understood: "I don understand",
    finishRound: "Finish Round",
    notYet: "Not yet",
    solution: "Solution",
    fixItRound: "Fix-it round",
    stepWorkingTitle: "STEP-BY-STEP WORKING",
    answerPrefix: "Answer",
    hintPrefix: "Hint",
    soundLabel: "Sound & Voice",
    soundOn: "Sound + Voice dey on",
    soundOff: "Mute (Tap Hear am anytime)",
    offlineReady: "Offline ready",
    offlineNow: "No network (Offline)",
    mathCueLabel: "Maths Tip",
    choosePortalTitle: "Primary School or Secondary Studio?",
    stayHere: "Stay Primary",
    progressReport: "Progress & Backup",
    installApp: "Install App",
    shareProgress: "Share Am",
    conceptGuide: "How E Work",
    scratchpad: "Rough Work",
    examCbtMode: "Timed Exam CBT",
    practiceMode: "Practice Mode",
    nextHint: "Another Hint",
    reviewDue: "Time to revise",
  },
  ha: {
    backToMap: "Taswira",
    primarySchool: "Firamare",
    secondaryStudio: "Sakandare Studio",
    switchSchool: "Sauya Makaranta",
    schoolShort: "Makaranta",
    yourCharacter: "Siffarka",
    savedOnDevice: "An ajiye a wannan na'urar kawai.",
    editAvatar: "Gyara Siffa",
    passportGoal: "Manufar Fasfo",
    stampsWord: "Hatimi",
    streakWord: "Jere",
    nextStopPrefix: "Tasha ta gaba",
    reviewReadySuffix: "batutuwan bita sun shirya",
    continueCtaPrefix: "Ci gaba",
    startCtaPrefix: "Fara",
    listenLabel: "Saurara",
    stopListeningLabel: "Tsaya",
    showHint: "Nuna Shawara",
    hideHint: "Boye Shawara",
    showWorking: "Nuna Aiki",
    hideWorking: "Boye Aiki",
    tryAgain: "Sake gwadawa",
    continueNext: "Ci gaba",
    understood: "Na gane",
    finishRound: "Kammala Zango",
    notYet: "Ba tukuna ba",
    solution: "Magani",
    fixItRound: "Zangon gyara",
    stepWorkingTitle: "MATAKI-MATAKI AIKI",
    answerPrefix: "Amsa",
    hintPrefix: "Shawara",
    soundLabel: "Sauti da Karatu",
    soundOn: "Sauti da karatu a kunne",
    soundOff: "A kashe (Danna Saurara)",
    offlineReady: "A shirye ba tare da intanet ba",
    offlineNow: "Yanayin rashin intanet",
    mathCueLabel: "Kalmomin Lissafi",
    choosePortalTitle: "Zaɓi Firamare ko Sakandare Studio",
    stayHere: "Tsaya Nan",
    progressReport: "Ci gaba & Ajiya",
    installApp: "Saka Manhaja",
    shareProgress: "Raba Ci gaba",
    conceptGuide: "Jagorar Darasi",
    scratchpad: "Takardar Aiki",
    examCbtMode: "Jarrabawar CBT",
    practiceMode: "Yanayin Atisaye",
    nextHint: "Shawara ta gaba",
    reviewDue: "Lokacin bita",
  },
  yo: {
    backToMap: "Máàpù",
    primarySchool: "Ilé-ìwé Alákọ̀ọ́bẹ̀rẹ̀",
    secondaryStudio: "Sakandari Studio",
    switchSchool: "Yí Ilé-ìwé Padà",
    schoolShort: "Ilé-ìwé",
    yourCharacter: "Àwòrán rẹ",
    savedOnDevice: "A fi pamọ́ sí orí ẹ̀rọ yìí nìkan.",
    editAvatar: "Ṣàtúnṣe Àwòrán",
    passportGoal: "Àfojúsùn Pásípọ́ọ̀tù",
    stampsWord: "Àmì",
    streakWord: "Ọjọ́ Jere",
    nextStopPrefix: "Ibùdó tó kàn",
    reviewReadySuffix: "àtúnyẹ̀wò ti ṣetán",
    continueCtaPrefix: "Tẹ̀síwájú",
    startCtaPrefix: "Bẹ̀rẹ̀",
    listenLabel: "Gbọ́",
    stopListeningLabel: "Dúró",
    showHint: "Fi Àmọ̀ràn Hàn",
    hideHint: "Pa Àmọ̀ràn Mọ́",
    showWorking: "Fi Ìṣirò Hàn",
    hideWorking: "Pa Ìṣirò Mọ́",
    tryAgain: "Tún gbìyànjú",
    continueNext: "Tẹ̀síwájú",
    understood: "Ó ti yé mi",
    finishRound: "Parí Ìpele",
    notYet: "Kò tíì pé",
    solution: "Ìdáhùn",
    fixItRound: "Ìpele àtúnṣe",
    stepWorkingTitle: "ÌLÀNÀ ÌṢIRÒ LẸ́SẸẸSẸ",
    answerPrefix: "Ìdáhùn",
    hintPrefix: "Àmọ̀ràn",
    soundLabel: "Ohùn & Kíkà",
    soundOn: "Ohùn & kíkà wà ní títàn",
    soundOff: "Dákẹ́ (Tẹ Gbọ́ nígbàkigbà)",
    offlineReady: "Ti ṣetán láìsí dátà",
    offlineNow: "Kò sí ìsopọ̀ (Offline)",
    mathCueLabel: "Ọ̀rọ̀ Ìṣirò",
    choosePortalTitle: "Yan Alákọ̀ọ́bẹ̀rẹ̀ tàbí Sakandari",
    stayHere: "Dúró Níbí",
    progressReport: "Ìlọsíwájú & Ìpamọ́",
    installApp: "Fi Áàpù Sórí Ẹ̀rọ",
    shareProgress: "Pín Ìlọsíwájú",
    conceptGuide: "Ìtọ́sọ́nà Ẹ̀kọ́",
    scratchpad: "Pátákó Ìṣirò",
    examCbtMode: "Ìdánwò CBT",
    practiceMode: "Àdánwò Ìdárayá",
    nextHint: "Àmọ̀ràn Mìíràn",
    reviewDue: "Àkókò àtúnyẹ̀wò",
  },
  ig: {
    backToMap: "Maapụ",
    primarySchool: "Praịmarị",
    secondaryStudio: "Sekọndịrị Studio",
    switchSchool: "Gbanwee Ụlọ Akwụkwọ",
    schoolShort: "Ụlọ akwụkwọ",
    yourCharacter: "Ọdịdị gị",
    savedOnDevice: "Echekwara na ngwaọrụ a naanị.",
    editAvatar: "Dezie Ọdịdị",
    passportGoal: "Ebumnuche Paspọọtụ",
    stampsWord: "Akara",
    streakWord: "Nọgide",
    nextStopPrefix: "Nkwụsị ọzọ",
    reviewReadySuffix: "isiokwu ntụle dị njikere",
    continueCtaPrefix: "Gaa n'ihu",
    startCtaPrefix: "Malite",
    listenLabel: "Gee ntị",
    stopListeningLabel: "Kwụsị",
    showHint: "Gosi Ntụziaka",
    hideHint: "Zoo Ntụziaka",
    showWorking: "Gosi Ọrụ",
    hideWorking: "Zoo Ọrụ",
    tryAgain: "Nwaa ọzọ",
    continueNext: "Gaa n'ihu",
    understood: "Aghọtala m",
    finishRound: "Mechie Agba",
    notYet: "Ọ dịghị njikere ma",
    solution: "Azịza",
    fixItRound: "Agba ndozi",
    stepWorkingTitle: "NZỌỤKWỤ ỌRỤ MGBAKỌ",
    answerPrefix: "Azịza",
    hintPrefix: "Ntụziaka",
    soundLabel: "Ụda & Ọgụgụ",
    soundOn: "Ụda na ọgụgụ na-arụ ọrụ",
    soundOff: "Gbanyụọ (Pịa Gee ntị)",
    offlineReady: "Dị njikere na-enweghị data",
    offlineNow: "Enweghị ịntanetị (Offline)",
    mathCueLabel: "Okwu Mgbakọ",
    choosePortalTitle: "Họrọ Praịmarị ma ọ bụ Sekọndịrị",
    stayHere: "Nọrọ Ebe A",
    progressReport: "Ọganihu & Nchekwa",
    installApp: "Wụnye Ngwa",
    shareProgress: "Kekọrịta Ọganihu",
    conceptGuide: "Ntụziaka Nkuzi",
    scratchpad: "Mpempe Ọrụ",
    examCbtMode: "Ule CBT Nwere Oge",
    practiceMode: "Ọmụmụ Nnwale",
    nextHint: "Ntụziaka Ọzọ",
    reviewDue: "Oge ntụle",
  },
};

export const WORLD_UI_TITLES: Record<
  WorldId,
  Record<"ha" | "yo" | "ig", { title: string; cue: string }>
> = {
  "motor-park": {
    ha: {
      title: "Tasha Mota",
      cue: "Kudi = Fare · Nisa = km · Lokaci = min · Gudun = Speed",
    },
    yo: {
      title: "Ibùdó Ọkọ̀",
      cue: "Owó ọkọ̀ = Fare · Ìjìnnà = km · Àkókò = min · Eré = Speed",
    },
    ig: {
      title: "Ọdọ Ụgbọ",
      cue: "Ego ụgbọ = Fare · Ebe dị anya = km · Oge = min · Ọsọ = Speed",
    },
  },
  market: {
    ha: {
      title: "Kasuwa",
      cue: "Canji = Change · Kashi = Fraction · Riba = Profit · Ragewa = Discount",
    },
    yo: {
      title: "Ọjà",
      cue: "Ṣẹ́ńjì = Change · Ìpín = Fraction · Èrè = Profit · Ìdínkù = Discount",
    },
    ig: {
      title: "Ahịa",
      cue: "Mgbanwe = Change · Nkebi = Fraction · Uru = Profit · Mbelata = Discount",
    },
  },
  football: {
    ha: {
      title: "Filin Kwallo",
      cue: "Ma'auni = Balance · Matsakaici = Mean · Tsakiya = Median · Kwallaye = Goals",
    },
    yo: {
      title: "Pápá Bọ́ọ̀lù",
      cue: "Ìwọ̀ntúnwọ̀nsì = Balance · Àròpọ̀ ìpín = Mean · Ààrin = Median",
    },
    ig: {
      title: "Ebe Bọọlụ",
      cue: "Nhazi = Balance · Nkezi = Mean · Etiti = Median · Goolu = Goals",
    },
  },
  workshop: {
    ha: {
      title: "Gidan Gini",
      cue: "Kewayen = Perimeter · Fadi = Area · Girma = Volume · Kusurwa = Angle",
    },
    yo: {
      title: "Ibùdó Ìkọ́lé",
      cue: "Àyíká = Perimeter · Àgbègbè = Area · Ààyè = Volume · Igun = Angle",
    },
    ig: {
      title: "Ebe Ọrụ Nkà",
      cue: "Gburugburu = Perimeter · Mpaghara = Area · Olu = Volume · Nkuku = Angle",
    },
  },
  "solar-lab": {
    ha: {
      title: "Dakin Hasken Rana",
      cue: "Goma da Daya = Place value · Tushe 2 = Binary · Jerin = Sequence",
    },
    yo: {
      title: "Yàrá Oòrùn & Kọ̀ǹpútà",
      cue: "Ìdíye Ìpò = Place value · Bínárì = Base 2 · Ìtẹ̀léra = Sequence",
    },
    ig: {
      title: "Ụlọ Anyanwụ & Kọmputa",
      cue: "Ọnọdụ Ọnụọgụgụ = Place value · Baịnarị = Base 2 · Usoro = Sequence",
    },
  },
  tailor: {
    ha: {
      title: "Shagon Tela",
      cue: "Sikeli = Scale · Madubi = Reflection · Girman mazugi = Cone volume",
    },
    yo: {
      title: "Ilé Tẹ́lọ̀ & Aṣọ",
      cue: "Ìwọ̀n = Scale · Àfihàn dígí = Reflection · Ààyè kónù = Cone volume",
    },
    ig: {
      title: "Ụlọ Akwa & Tela",
      cue: "Ntụ = Scale · Enyo = Reflection · Olu kọnụ = Cone volume",
    },
  },
  clinic: {
    ha: {
      title: "Asibitin Al'umma",
      cue: "Ma'auni = Dosage · Matsakaici = Mean · Kashi = Quartile · Juyin = Inverse",
    },
    yo: {
      title: "Ilé-ìwòsàn Àdúgbò",
      cue: "Ìwọ̀n oògùn = Dosage · Àròpọ̀ = Mean · Ìdá mẹ́rin = Quartile",
    },
    ig: {
      title: "Ụlọ Ọgwụ Obodo",
      cue: "Ntụ ọgwụ = Dosage · Nkezi = Mean · Nkeji anọ = Quartile",
    },
  },
  "exam-hall": {
    ha: {
      title: "Dakin Jarrabawa",
      cue: "Karanta tambaya sau biyu · Duba mataki kafin amsa",
    },
    yo: {
      title: "Gbọ̀ngàn Ìdánwò",
      cue: "Ka ìbéèrè lẹ́ẹ̀mejì · Ṣàyẹ̀wò ìṣirò rẹ kí o tó dáhùn",
    },
    ig: {
      title: "Ụlọ Ule",
      cue: "Gụọ ajụjụ ugboro abụọ · Lelee ọrụ gị tupu ị zaa",
    },
  },
};

export function getWorldTitleForUi(
  worldId: WorldId,
  fallbackTitle: string,
  uiLang: UiLanguage,
): string {
  if (uiLang === "ha" || uiLang === "yo" || uiLang === "ig") {
    return WORLD_UI_TITLES[worldId][uiLang].title;
  }
  return fallbackTitle;
}

export function getWorldMathCue(
  worldId: WorldId,
  uiLang: UiLanguage,
): string | null {
  if (uiLang === "ha" || uiLang === "yo" || uiLang === "ig") {
    return WORLD_UI_TITLES[worldId][uiLang].cue;
  }
  return null;
}
