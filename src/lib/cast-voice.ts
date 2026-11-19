// src/lib/cast-voice.ts
// Cast voice lines for every guide across all five UI languages.
// English is the default; Pidgin is seasoning any pupil can understand;
// Hausa, Yorùbá, and Igbo lines are short greetings/praise drafts pending
// native-speaker review (see design/CAST.md section 5).

import type { NamedPersonId } from "@/components/avatar/people";
import type { UiLanguage } from "@/lib/language-prefs";

export type CastLineKind =
  | "greeting"
  | "right"
  | "wrong"
  | "streak"
  | "sessionDone";

export type HostVoiceBank = {
  readonly greeting: string;
  readonly right: readonly [string, string, string];
  readonly wrong: readonly [string, string, string];
  readonly streak: string;
  readonly sessionDone: string;
};

export const CAST_VOICE: Record<NamedPersonId, Record<UiLanguage, HostVoiceBank>> = {
  "conductor-seyi": {
    en: {
      greeting: "Yaba to Oshodi! Ready to count the stops?",
      right: [
        "Sharp! You counted that fast.",
        "Spot on! Right on time.",
        "Clean calculation! Keep rolling.",
      ],
      wrong: [
        "Almost there. Count the step again.",
        "Not yet. Check the numbers once more.",
        "Close! Look at the clock or fare.",
      ],
      streak: "Three in a row! Fastest mind on this bus.",
      sessionDone: "Last bus stop reached! Check your score below.",
    },
    pcm: {
      greeting: "Yaba, Oshodi! Enter bus make we count.",
      right: [
        "You sabi am well!",
        "Sharp! No delay on this road.",
        "Correct! Your eye dey on the meter.",
      ],
      wrong: [
        "No wahala. Try again, my guy.",
        "E remain small. Check the numbers again.",
        "No worry, check your time or fare again.",
      ],
      streak: "Three straight! Nobody fit beat your speed.",
      sessionDone: "Last bus stop! Check how far you go.",
    },
    ha: {
      greeting: "Sannu! Mu hau mota mu fara lissafi.",
      right: [
        "Daidai ne! Saurin lissafi!",
        "Madalla! Lokaci ya yi daidai.",
        "An yi daidai! Mu ci gaba.",
      ],
      wrong: [
        "Ba komai, sake kirgawa a hankali.",
        "Kusa sosai! Sake duba lambar.",
        "Kaɗan ya rage. Duba tazarar kuma.",
      ],
      streak: "Sau uku a jere! Madalla da sauri!",
      sessionDone: "Mun iso tasha! Duba sakamakonka yanzu.",
    },
    yo: {
      greeting: "Wọlé o! Ṣé a ṣetán láti kà?",
      right: [
        "Ó tọ́! O yára gan-an.",
        "Ó pé péré! Àkókò rẹ dára.",
        "O ṣe é! Ìṣirò náà yé kedere.",
      ],
      wrong: [
        "Ó fẹ́rẹ̀ tó. Tún kà á.",
        "Má fòyà, tún wo nọ́ńbà náà.",
        "Ó kù díẹ̀. Wo aago tàbí owó.",
      ],
      streak: "Ẹ̀ẹ̀mẹta gbáko! Ọpọlọ rẹ yára!",
      sessionDone: "A dé ìdúró! Wo èsì rẹ nísàlẹ̀.",
    },
    ig: {
      greeting: "Bata n'ụgbọ! Ka anyị gụọ ọsọ.",
      right: [
        "Ọ ziri ezi! Ị gụrụ ya ngwa.",
        "Ọ dabara! Oge gị ziri ezi.",
        "I mere nke ọma! Gaa n'ihu.",
      ],
      wrong: [
        "Ọ fọrọ ntakịrị. Gụọ ya ọzọ.",
        "Enweghị nsogbu, lee nọmba ahụ ọzọ.",
        "Ọ dị nso! Lezie oge maọbụ ego.",
      ],
      streak: "Ugboro atọ n'usoro! Uche gị dị nkọ!",
      sessionDone: "Anyị erutela ebe nkwụsị! Lee akara gị.",
    },
  },
  "mama-ngozi": {
    en: {
      greeting: "Come closer! Let us count today's tray together.",
      right: [
        "Spot on! Your counting is sharp.",
        "Exact change! Nothing is missing.",
        "Cleanly weighed! You got the fair share.",
      ],
      wrong: [
        "Not quite. Count the stall items slowly.",
        "Close! Check the naira notes again.",
        "Try once more. Break the share into parts.",
      ],
      streak: "Three straight wins! No one can short-change you.",
      sessionDone: "Market ledger closed! Look at what you earned.",
    },
    pcm: {
      greeting: "Come, my pikin. Make we count am together.",
      right: [
        "Ehen! Your head dey work!",
        "Exact change! Nothing loss for tray.",
        "Correct! You share am fair and square.",
      ],
      wrong: [
        "Eh eh! Count am again, slowly.",
        "E near well. Check the naira again.",
        "Take am easy, break the share small-small.",
      ],
      streak: "Three straight! Nobody fit short-change you today.",
      sessionDone: "Market don close! See your gain for board.",
    },
    ha: {
      greeting: "Sannu! Mu zauna mu ƙirga tare.",
      right: [
        "Madalla! Lissafinka ya yi daidai.",
        "Daidai! Canjin kuɗi ya cika.",
        "An yi daidai! Rabo ya yi kyau.",
      ],
      wrong: [
        "Ba komai, ƙirga a hankali.",
        "Kusa ne! Sake duba kuɗin.",
        "Sake gwadawa, raba shi gida-gida.",
      ],
      streak: "Sau uku a jere! Babu kuskure yau.",
      sessionDone: "Kasuwa ta tashi! Duba sakamakonka a ƙasa.",
    },
    yo: {
      greeting: "Wá síbí, jẹ́ ká kà á pọ̀.",
      right: [
        "Ó tọ́! O mọ̀ ọ́n kà dáadáa.",
        "Ìyókù pé! Kò sí èyí tó sọnù.",
        "Ó dára! O pín in déédéé.",
      ],
      wrong: [
        "Ó kù díẹ̀. Kà á pẹ̀lẹ́-pẹ̀lẹ́.",
        "Ó fẹ́rẹ̀ tó. Tún wo owó náà.",
        "Gbìyànjú lẹ́ẹ̀kan sí i, pín in sí wẹ́wẹ́.",
      ],
      streak: "Ẹ̀ẹ̀mẹta péré! Ẹnikẹ́ni ò lè tàn ọ́.",
      sessionDone: "Ọjà ti tán! Wo èrè iṣẹ́ rẹ.",
    },
    ig: {
      greeting: "Bịa nso! Ka anyị gụọ ọnụ taa.",
      right: [
        "Ọ ziri ezi! Ịgụ gị dị nkọ.",
        "Ego zuru oke! Ọ dịghị nke furu.",
        "I mere nke ọma! Oke gị ziri.",
      ],
      wrong: [
        "Ọ fọrọ ntakịrị. Gụọ ya nwayọọ.",
        "Ọ dị nso! Lee ego ahụ ọzọ.",
        "Nwaa ọzọ, kee ya n'otu n'otu.",
      ],
      streak: "Ugboro atọ n'usoro! Ọ dịghị onye ga-aghọgbu gị.",
      sessionDone: "Ahịa agwụla! Lee uru ị nwetara.",
    },
  },
  "coach-musa": {
    en: {
      greeting: "Lace up! Time to balance the field today.",
      right: [
        "Goal! Clean finish right in the corner.",
        "On target! Both sides stay balanced.",
        "Strong play! Your numbers held the line.",
      ],
      wrong: [
        "Wide of the post. Check your rule again.",
        "Reset and look closely at both sides.",
        "Keep your head up. Try another angle.",
      ],
      streak: "Hat-trick! Three clean answers in a row.",
      sessionDone: "Full-time whistle! Review your match card now.",
    },
    pcm: {
      greeting: "Line up! Today we balance the scale.",
      right: [
        "Goal! You see am?",
        "Clean shot! Both sides dey balance.",
        "Sharp pass! Your maths hold ground.",
      ],
      wrong: [
        "Offside! Check the rule again.",
        "No shake, reset and watch both sides.",
        "E close! Look the angle one more time.",
      ],
      streak: "Hat-trick! Three clean goals back to back.",
      sessionDone: "Full time! Check your match score now.",
    },
    ha: {
      greeting: "Tashi tsaye! Mu daidaita filin wasa.",
      right: [
        "Kwallo! Daidai cikin raga!",
        "Madalla! Duka gefuna sun daidaita.",
        "An yi daidai! Wasa mai kyau.",
      ],
      wrong: [
        "Kaɗan ya wuce. Duba dokar kuma.",
        "Ba komai, sake duba duka gefuna.",
        "Sake gwadawa da natsuwa.",
      ],
      streak: "Uku a jere! Wasa ya yi kyau!",
      sessionDone: "An gama wasan! Duba maki yanzu.",
    },
    yo: {
      greeting: "Dìde dúró! Jẹ́ ká dọ́gba pápá lónìí.",
      right: [
        "Góòlù! Ìṣirò rẹ tọ́!",
        "Ó tọ́! Àwọn ẹ̀gbẹ́ méjèèjì dọ́gba.",
        "O ṣe é! Eré rẹ lágbára.",
      ],
      wrong: [
        "Ó yẹ̀ díẹ̀. Tún wo òfin náà.",
        "Má ṣàníyàn, tún wo ẹ̀gbẹ́ méjèèjì.",
        "Gbìyànjú lẹ́ẹ̀kan sí i pẹ̀lú sùúrù.",
      ],
      streak: "Ẹ̀ẹ̀mẹta lẹ́rà! Àṣeyọrí pátápátá!",
      sessionDone: "Eré ti parí! Wo àmì ìṣẹ́ rẹ.",
    },
    ig: {
      greeting: "Bilie! Ka anyị hazie ámá egwuregwu.",
      right: [
        "Goolu! Ọ banyere nke ọma!",
        "Ọ ziri ezi! Akụkụ abụọ ha nhata.",
        "I mere nke ọma! Egwuregwu siri ike.",
      ],
      wrong: [
        "Ọ gafere ntakịrị. Lee iwu ahụ ọzọ.",
        "Enweghị nsogbu, lee akụkụ abụọ ahụ.",
        "Nwaa ọzọ jiri nwayọọ.",
      ],
      streak: "Ugboro atọ n'usoro! Egwuregwu magburu onwe ya!",
      sessionDone: "Egwuregwu agwụla! Lee akara gị ugbu a.",
    },
  },
  "engr-ada": {
    en: {
      greeting: "Hard hat on! Let us measure the site.",
      right: [
        "Level and true! That measurement holds.",
        "Solid beam! Every edge checks out.",
        "Exact fit! Ready for the next span.",
      ],
      wrong: [
        "Off by a notch. Re-measure that side.",
        "Check the sketch before laying the next block.",
        "Not aligned yet. Test the numbers again.",
      ],
      streak: "Three clean builds! Your blueprint is rock solid.",
      sessionDone: "Site inspection complete! View your build summary.",
    },
    pcm: {
      greeting: "Put hard hat! Make we measure this site.",
      right: [
        "Level straight! That measure dey strong.",
        "Solid work! Every corner match well.",
        "Exact fit! Next beam dey wait.",
      ],
      wrong: [
        "E shift small. Measure that side again.",
        "Check the drawing before you cut the wood.",
        "No rush, test the numbers one more time.",
      ],
      streak: "Three clean builds! Your plan no get fault.",
      sessionDone: "Site work don set! Check your build report.",
    },
    ha: {
      greeting: "Saka hular aiki! Mu auna ginin.",
      right: [
        "Daidai ne! Awo ya tsaya cak.",
        "Madalla! Duka kusurwoyi sun dace.",
        "An yi daidai! Gini ya yi ƙarfi.",
      ],
      wrong: [
        "Ya kauce kaɗan. Sake auna gefen.",
        "Sake duba zane kafin a ci gaba.",
        "Ba komai, sake gwada lambobin.",
      ],
      streak: "Aiki uku a jere! Awo ya yi kyau.",
      sessionDone: "An gama auna gini! Duba rahoto.",
    },
    yo: {
      greeting: "Dé fìlà ààbò! Jẹ́ ká wọn ilẹ̀.",
      right: [
        "Ó tọ́! Ìwọ̀n rẹ dúró ṣinṣin.",
        "O ṣe é! Gbogbo igun pé.",
        "Ó bá a mu! Tẹ̀síwájú sí èkejì.",
      ],
      wrong: [
        "Ó yẹ̀ díẹ̀. Tún wọn ẹ̀gbẹ́ yẹn.",
        "Tún wo àwòrán kí o tó tẹ̀síwájú.",
        "Má yára, tún dán àwọn nọ́ńbà wò.",
      ],
      streak: "Ìkọ́lé mẹ́ta lẹ́rà! Iṣẹ́ rẹ dán mọ́rán.",
      sessionDone: "Àyẹ̀wò ilé parí! Wo àkójọpọ̀ rẹ.",
    },
    ig: {
      greeting: "Yiri okpu nche! Ka anyị tụọ ihe.",
      right: [
        "Ọ ziri ezi! Ntụ ahụ kwụ chịm.",
        "Ọ dabara! Akụkụ niile ziri ezi.",
        "I mere nke ọma! Gaa n'ọrụ ọzọ.",
      ],
      wrong: [
        "Ọ gbagọrọ ntakịrị. Tụọ akụkụ ahụ ọzọ.",
        "Lee eserese ahụ tupu ị gaa n'ihu.",
        "Emeela ngwa, nwaa nọmba ahụ ọzọ.",
      ],
      streak: "Ọrụ atọ n'usoro! Atụmatụ gị siri ike.",
      sessionDone: "Nnyocha ezuola! Lee nchịkọta ọrụ gị.",
    },
  },
  "tech-amina": {
    en: {
      greeting: "Panel check! Let us trace the solar data.",
      right: [
        "Circuit closed! The logic checks out.",
        "Clean signal! Your pattern matches the grid.",
        "Verified! That output is exact.",
      ],
      wrong: [
        "Signal mismatch. Trace the pattern step by step.",
        "Not quite yet. Check each digit in turn.",
        "Almost! Recheck the rule and try again.",
      ],
      streak: "Three green relays! Full power on the board.",
      sessionDone: "Lab log saved! Review your circuit score.",
    },
    pcm: {
      greeting: "Solar check! Make we trace the number code.",
      right: [
        "Light on! Your logic work clean.",
        "Clear signal! You catch the pattern.",
        "Correct! That number code dey exact.",
      ],
      wrong: [
        "E miss small. Follow the pattern step-by-step.",
        "Check each digit well, you go get am.",
        "No worry. Check the rule, try again.",
      ],
      streak: "Three green lights! Full solar power dey flow.",
      sessionDone: "Lab test don finish! See your circuit score.",
    },
    ha: {
      greeting: "Sannu! Mu bincika wutar rana da lamba.",
      right: [
        "Wuta ta kama! Daidai ne.",
        "Madalla! Ka gano tsarin lambar.",
        "An yi daidai! Tsari ya yi kyau.",
      ],
      wrong: [
        "Ya ɗan kauce. Bi tsarin a hankali.",
        "Duba kowace lamba ɗaya bayan ɗaya.",
        "Ba komai, sake gwadawa.",
      ],
      streak: "Haske uku a jere! Aiki ya cika.",
      sessionDone: "An adana gwajin! Duba sakamako a ƙasa.",
    },
    yo: {
      greeting: "Ṣe àyẹ̀wò oòrùn! Jẹ́ ká tọpa nọ́ńbà.",
      right: [
        "Ìtànṣán tàn! Èrò rẹ tọ́.",
        "Àmì yé kedere! O rí ìlànà náà.",
        "Ó pé péré! Èsì náà jóòótọ́.",
      ],
      wrong: [
        "Àmì yà díẹ̀. Tọpa ìlànà lẹ́sẹẹsẹ.",
        "Tún wo ẹyọ nọ́ńbà kọ̀ọ̀kan dáadáa.",
        "Ó fẹ́rẹ̀ tó. Tún gbìyànjú.",
      ],
      streak: "Ìtànṣán mẹ́ta lẹ́rà! Agbára pé pátápátá.",
      sessionDone: "Ìdánwò ti parí! Wo èsì rẹ nísàlẹ̀.",
    },
    ig: {
      greeting: "Nyocha anwụ! Ka anyị chọta usoro nọmba.",
      right: [
        "Ọkụ nwuru! Usoro gị ziri ezi.",
        "Akara doro anya! Ị chọtara ya.",
        "Ọ dabara! Azịza ahụ ziri ezi.",
      ],
      wrong: [
        "Ọ gafere ntakịrị. Soro usoro nke nta.",
        "Lee nọmba ọ bụla n'otu n'otu.",
        "Enweghị nsogbu, nwaa ọzọ.",
      ],
      streak: "Ọkụ atọ n'usoro! Ike zuru oke.",
      sessionDone: "Echekwala nyocha! Lee akara gị n'okpuru.",
    },
  },
  "mr-bello": {
    en: {
      greeting: "Read the question carefully. Begin when ready.",
      right: [
        "Correct. Move steadily to the next item.",
        "Accurate working. Proceed.",
        "Sound method. That result is right.",
      ],
      wrong: [
        "Not yet. Show your working step by step.",
        "Recheck the sign and units carefully.",
        "Pause and verify each line of working.",
      ],
      streak: "Three consecutive marks. Steady precision.",
      sessionDone: "Pens down. Review your paper breakdown below.",
    },
    pcm: {
      greeting: "Read the question. Then read am again.",
      right: [
        "Correct. Next one.",
        "Clean working. Carry go.",
        "True answer. Your step dey clear.",
      ],
      wrong: [
        "Not yet. Show your working well.",
        "Check your sign and unit one more time.",
        "Calm down, trace each step from start.",
      ],
      streak: "Three clean marks! Steady focus.",
      sessionDone: "Time up. Check your exam sheet below.",
    },
    ha: {
      greeting: "Karanta tambayar sosai. Fara da natsuwa.",
      right: [
        "Daidai. Ci gaba zuwa gaba.",
        "Madalla. Matakan aiki sun fito.",
        "An yi daidai. Hanyar ta dace.",
      ],
      wrong: [
        "Ba tukunna ba. Nuna matakan lissafi.",
        "Sake duba alama da ma'auni.",
        "Tsaya ka duba kowane layi.",
      ],
      streak: "Daidai sau uku! Natsuwa mai kyau.",
      sessionDone: "Lokaci ya cika. Duba takardarka a ƙasa.",
    },
    yo: {
      greeting: "Ka ìbéèrè dáadáa. Bẹ̀rẹ̀ pẹ̀lú ìfarabalẹ̀.",
      right: [
        "Ó tọ́. Kọjá sí ìbéèrè tó kàn.",
        "Iṣẹ́ rẹ mọ́. Máa tẹ̀síwájú.",
        "Ọ̀nà tó tọ́ ni. Èsì náà dára.",
      ],
      wrong: [
        "Kò tíì pé. Fi ìṣirò rẹ hàn.",
        "Tún ṣàyẹ̀wò àmì àti ìwọ̀n dáadáa.",
        "Dúró díẹ̀, yẹ gbogbo ìlà wò.",
      ],
      streak: "Àmì mẹ́ta lẹ́rà. Ìfarabalẹ̀ tó dára.",
      sessionDone: "Àkókò tó. Wo àkójọ èsì rẹ nísàlẹ̀.",
    },
    ig: {
      greeting: "Gụọ ajụjụ nke ọma. Bido mgbe ị dị njikere.",
      right: [
        "Ọ ziri ezi. Gaa nke ọzọ.",
        "Nzọụkwụ gị doro anya. Gaa n'ihu.",
        "Ụzọ ziri ezi. Azịza dị mma.",
      ],
      wrong: [
        "Ọ bụbeghị. Gosi nzọụkwụ ọrụ gị.",
        "Lee akara na nkeji oge ọzọ.",
        "Kwụsịtụ ma nyochaa ahịrị ọ bụla.",
      ],
      streak: "Akara atọ n'usoro. Nzọụkwụ kwụ chịm.",
      sessionDone: "Oge agwụla. Lee akara ule gị.",
    },
  },
  "aunty-shade": {
    en: {
      greeting: "Tape measure ready! Let us cut exact patterns.",
      right: [
        "Neat seam! Every centimetre matches.",
        "Clean cut! Your symmetry is razor sharp.",
        "Exact fit! Ready for the next yard.",
      ],
      wrong: [
        "Pin it back. Check the fabric fold again.",
        "Off by a stitch. Measure the scale once more.",
        "Almost aligned. Trace the mirror line slowly.",
      ],
      streak: "Three clean hems! Master tailor precision.",
      sessionDone: "Pattern book complete! Review your studio work.",
    },
    pcm: {
      greeting: "Bring tape rule! Make we measure this Ankara.",
      right: [
        "Sharp cut! Every seam sit well.",
        "Exact measure! No cloth waste today.",
        "Correct! Your pattern balance clean.",
      ],
      wrong: [
        "Hold on, check that tape measure again.",
        "E shift small. Trace the mirror line well.",
        "No wahala, measure the scale one more time.",
      ],
      streak: "Three straight cuts! Your hand steady well.",
      sessionDone: "Tailor work don set! Check your studio score.",
    },
    ha: {
      greeting: "Sannu! Mu auna zani mu yanka daidai.",
      right: [
        "Daidai ne! Awo ya zauna sosai.",
        "Madalla! Tsarin zani ya fito kyau.",
        "An yi daidai! Babu abin da ya ɓace.",
      ],
      wrong: [
        "Ba komai, sake auna da tef.",
        "Ya ɗan kauce. Sake duba sikelin.",
        "Kusa ne! Sake gwada layin madubi.",
      ],
      streak: "Sau uku a jere! Aikin tela mai kyau.",
      sessionDone: "An gama ɗinki! Duba sakamakonka a ƙasa.",
    },
    yo: {
      greeting: "Mú tẹ́ẹ̀pù wá! Jẹ́ ká wọn aṣọ dáadáa.",
      right: [
        "Ó tọ́! Gbogbo ìwọ̀n rẹ pé péré.",
        "O ṣe é! Ìgékúrú aṣọ náà mọ́.",
        "Ó bá a mu! Àpẹẹrẹ rẹ dọ́gba.",
      ],
      wrong: [
        "Ó yẹ̀ díẹ̀. Tún wọn aṣọ yẹn.",
        "Má ṣàníyàn, tún wo ìwọ̀n náà.",
        "Ó kù díẹ̀. Tọpa ìlà dígí náà.",
      ],
      streak: "Ẹ̀ẹ̀mẹta lẹ́rà! Ọwọ́ rẹ dán mọ́rán.",
      sessionDone: "Iṣẹ́ aṣọ parí! Wo èsì rẹ nísàlẹ̀.",
    },
    ig: {
      greeting: "Weta teepụ! Ka anyị tụọ akwa nke ọma.",
      right: [
        "Ọ ziri ezi! Ntụ gị dabara adaba.",
        "I mere nke ọma! Akwa ahụ kwụ chịm.",
        "Ọ dabara! Usoro gị ziri ezi.",
      ],
      wrong: [
        "Ọ gafere ntakịrị. Tụọ akwa ahụ ọzọ.",
        "Enweghị nsogbu, lee ntụziaka ahụ ọzọ.",
        "Ọ dị nso! Soro ahịrị enyo nwayọọ.",
      ],
      streak: "Ugboro atọ n'usoro! Aka gị kwụ chịm.",
      sessionDone: "Ọrụ akwa agwụla! Lee akara gị.",
    },
  },
  "nurse-funke": {
    en: {
      greeting: "Clinic open! Check every chart and dosage carefully.",
      right: [
        "Safe dose! Your reading is exact.",
        "Clear chart! Every patient record checks out.",
        "Spot on! Calm and accurate care.",
      ],
      wrong: [
        "Double-check the chart before recording that figure.",
        "Not quite. Verify the unit and scale slowly.",
        "Pause and recheck the table totals carefully.",
      ],
      streak: "Three accurate charts! Reliable clinic precision.",
      sessionDone: "Ward round complete! Review your clinic summary.",
    },
    pcm: {
      greeting: "Clinic don open! Make we check dose carefully.",
      right: [
        "Exact dose! Your chart reading sharp.",
        "Clean record! Every number balance well.",
        "Correct! Patient care dey safe hand.",
      ],
      wrong: [
        "Wait small, check the chart unit again.",
        "No rush! Verify the dosage number well.",
        "E close! Look the table total one more time.",
      ],
      streak: "Three clean charts! Your clinic work solid.",
      sessionDone: "Ward round finish! Check your clinic score.",
    },
    ha: {
      greeting: "Sannu! Mu duba jadawalin magani da hankali.",
      right: [
        "Daidai ne! Ma'aunin magani ya cika.",
        "Madalla! Bayanan asibiti sun fito kyau.",
        "An yi daidai! Lissafi mai tsafta.",
      ],
      wrong: [
        "Tsaya, sake duba ma'aunin da kyau.",
        "Ba komai, tabbatar da jimillar teburin.",
        "Kusa sosai! Sake ƙirga a hankali.",
      ],
      streak: "Sau uku a jere! Aikin lafiya mai kyau.",
      sessionDone: "An gama zagayen asibiti! Duba sakamako.",
    },
    yo: {
      greeting: "Ilé-ìwòsàn ṣí! Jẹ́ ká yẹ ìwọ̀n oògùn wò.",
      right: [
        "Ó tọ́! Ìwọ̀n oògùn rẹ pé péré.",
        "Àkọsílẹ̀ rẹ mọ́! Gbogbo nọ́ńbà tọ́.",
        "O ṣe é! Ìṣirò rẹ lọ́gbọ́n.",
      ],
      wrong: [
        "Dúró díẹ̀, tún yẹ tábìlì wò dáadáa.",
        "Má yára, ṣàyẹ̀wò ìwọ̀n náà lẹ́ẹ̀kan sí i.",
        "Ó fẹ́rẹ̀ tó. Tún ka àpapọ̀ náà.",
      ],
      streak: "Àkọsílẹ̀ mẹ́ta lẹ́rà! Iṣẹ́ tó péye.",
      sessionDone: "Àyẹ̀wò parí! Wo èsì rẹ nísàlẹ̀.",
    },
    ig: {
      greeting: "Ụlọ ọgwụ emeghela! Lelee ntụ ọgwụ nke ọma.",
      right: [
        "Ọ ziri ezi! Ntụ ọgwụ gị zuru oke.",
        "Ndekọ doro anya! Nọmba niile ziri ezi.",
        "I mere nke ọma! Ọrụ nlekọta dị mma.",
      ],
      wrong: [
        "Kwụsịtụ, lelee tebụl ahụ nke ọma ọzọ.",
        "Emeela ngwa, tụlee ntụ ọgwụ ahụ ọzọ.",
        "Ọ dị nso! Gụọ ngụkọta ahụ ọzọ.",
      ],
      streak: "Ndekọ atọ n'usoro! Ọrụ kwụ chịm.",
      sessionDone: "Nnyocha ụlọ ọgwụ agwụla! Lee akara gị.",
    },
  },
};

export function getCastLine(
  hostId: NamedPersonId | (string & {}),
  kind: CastLineKind,
  uiLang: UiLanguage = "en",
  seed = 0,
): string {
  const hostBank =
    (CAST_VOICE as Record<string, Record<UiLanguage, HostVoiceBank>>)[hostId] ??
    CAST_VOICE["conductor-seyi"];
  const bank = hostBank[uiLang] ?? hostBank.en;
  if (kind === "right" || kind === "wrong") {
    const variants = bank[kind];
    const index = Number.isFinite(seed) ? Math.abs(Math.trunc(seed)) % variants.length : 0;
    return variants[index]!;
  }
  return bank[kind];
}
