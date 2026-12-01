/**
 * Baza lekcji kursu „Niemiecki w robocie”.
 *
 * Konwencje:
 * - Polecenia i wyjaśnienia po polsku, materiał do nauki po niemiecku.
 * - {{klucz}} w tekście to słowo regionalne (patrz REGIONAL_LEXICON w regions.ts) –
 *   podmieniane w zależności od regionu wybranego przy onboardingu.
 * - W zadaniach typu choice/listen/fill poprawna odpowiedź jest wskazana indeksem;
 *   kolejność opcji jest losowana w trakcie lekcji.
 */
import type {
  ChoiceExercise,
  FillExercise,
  Gender,
  GenderExercise,
  Lesson,
  ListenExercise,
  MatchExercise,
  RegionalStep,
  Unit,
  WordBankExercise,
} from "./types";

type Extra = { explain?: string; regionTip?: string };

const mc = (prompt: string, options: string[], answer: number, extra: Extra = {}): ChoiceExercise => ({
  type: "choice",
  prompt,
  options,
  answer,
  ...extra,
});

/** Tłumaczenie zdania DE → PL (wybór). */
const tr = (sentence: string, options: string[], answer: number, extra: Extra = {}): ChoiceExercise => ({
  type: "choice",
  prompt: "Co znaczy to zdanie?",
  sentence,
  options,
  answer,
  ...extra,
});

const listen = (audio: string, options: string[], answer: number, extra: Extra = {}): ListenExercise => ({
  type: "listen",
  audio,
  options,
  answer,
  ...extra,
});

const wb = (
  pl: string,
  answer: string,
  distractors: string[],
  extra: Extra & { alternatives?: string[] } = {},
): WordBankExercise => ({ type: "wordbank", pl, answer, distractors, ...extra });

const match = (pairs: [string, string][], extra: Extra = {}): MatchExercise => ({
  type: "match",
  pairs,
  ...extra,
});

const art = (word: string, pl: string, answer: Gender, sentence?: string, extra: Extra = {}): GenderExercise => ({
  type: "gender",
  word,
  pl,
  answer,
  sentence,
  ...extra,
});

const fill = (sentence: string, pl: string, options: string[], answer: number, extra: Extra = {}): FillExercise => ({
  type: "fill",
  sentence,
  pl,
  options,
  answer,
  ...extra,
});

const region = (tip: string): RegionalStep => ({ type: "regional", tip });

/* ------------------------------------------------------------------ */
/* UNIT 1 – Pierwszy dzień i komunikacja podstawowa                    */
/* ------------------------------------------------------------------ */

const u1l1: Lesson = {
  id: "u1-l1",
  title: "Powitania",
  subtitle: "Hallo, Moin, Servus!",
  icon: "hand",
  grammar: {
    title: "Ty czy Pan? – du i Sie",
    body: [
      "Na budowie i w magazynie koledzy mówią sobie zwykle **du** (ty) – często nawet do majstra, jeśli on tak zaczął.",
      "Do obcych, policji, klienta na rozładunku i w biurze mówisz **Sie** (Pan/Pani). Zawsze z dużej litery.",
      "Czasownik **sein** (być) jest nieregularny – naucz się go na pamięć, przyda się w każdej rozmowie.",
    ],
    table: {
      head: ["sein", "być"],
      rows: [
        ["ich bin", "jestem"],
        ["du bist", "jesteś"],
        ["er / sie ist", "on / ona jest"],
        ["wir sind", "jesteśmy"],
        ["Sie sind", "Pan / Pani jest"],
      ],
    },
    examples: [
      { de: "Ich bin Marek.", pl: "Jestem Marek." },
      { de: "Sind Sie der Fahrer?", pl: "Czy Pan jest kierowcą?" },
    ],
  },
  steps: [
    region("gruss"),
    tr("{{gruss}}, ich bin Marek.", ["Cześć, jestem Marek.", "Do widzenia, Marek.", "Czy to Pan Marek?"], 0),
    match([
      ["Guten Morgen", "Dzień dobry (rano)"],
      ["{{gruss}}", "Cześć"],
      ["Guten Abend", "Dobry wieczór"],
      ["Danke", "Dziękuję"],
      ["Bitte", "Proszę"],
    ]),
    mc("Jak przywitasz kolegę o 6:00 na placu?", ["Guten Morgen!", "Gute Nacht!", "Auf Wiedersehen!"], 0, {
      explain: "„Gute Nacht” mówi się tylko na dobranoc, a „Auf Wiedersehen” na pożegnanie.",
    }),
    fill("Ich ___ Marek.", "Jestem Marek.", ["bin", "bist", "ist"], 0),
    fill("___ Sie der Fahrer?", "Czy Pan jest kierowcą?", ["Sind", "Bist", "Bin"], 0, {
      explain: "Do obcych – forma grzecznościowa: Sie sind.",
    }),
    wb("Cześć, jestem Tomek.", "{{gruss}}, ich bin Tomek.", ["bist", "du", "Sie"]),
    listen("Wie geht's?", ["Jak leci?", "Jak się nazywasz?", "Gdzie jesteś?"], 0),
    mc("Kierownik pyta: „Wie heißen Sie?” O co pyta?", ["Jak się Pan nazywa?", "Skąd Pan jest?", "Ile ma Pan lat?"], 0),
    wb("Dzień dobry, nazywam się Kowalski.", "Guten Tag, ich heiße Kowalski.", ["bin", "Morgen", "heißt"]),
    fill("Und du? Wie ___ du?", "A ty? Jak się nazywasz?", ["heißt", "heiße", "heißen"], 0),
    mc("Kończycie zmianę. Co powiesz kolegom?", ["{{tschuess}}, bis morgen!", "Guten Morgen!", "Wie heißen Sie?"], 0, {
      regionTip: "tschuess",
      explain: "„Bis morgen” = do jutra.",
    }),
  ],
};

const u1l2: Lesson = {
  id: "u1-l2",
  title: "Kim jesteś i skąd?",
  subtitle: "Ich komme aus Polen",
  icon: "user",
  grammar: {
    title: "Czasownik zawsze na 2. miejscu",
    body: [
      "Najważniejsza zasada niemieckiego: w zdaniu oznajmującym **czasownik stoi na drugim miejscu**.",
      "Jeśli zaczniesz od czegoś innego niż podmiot (np. od czasu: „Heute”), podmiot przeskakuje **za** czasownik: Heute **arbeite ich** …",
      "Czasowniki regularne mają proste końcówki: ich **-e**, du **-st**, er/sie **-t**, wir/Sie **-en**.",
    ],
    table: {
      head: ["kommen", "przychodzić / pochodzić"],
      rows: [
        ["ich komme", "pochodzę"],
        ["du kommst", "pochodzisz"],
        ["er / sie kommt", "on / ona pochodzi"],
        ["wir kommen", "pochodzimy"],
        ["Sie kommen", "Pan / Pani pochodzi"],
      ],
    },
    examples: [
      { de: "Ich arbeite heute in Halle 3.", pl: "Pracuję dziś w hali 3." },
      { de: "Heute arbeite ich in Halle 3.", pl: "Dziś pracuję w hali 3." },
    ],
  },
  steps: [
    tr("Ich komme aus Polen.", ["Pochodzę z Polski.", "Jadę do Polski.", "Mieszkam w Polsce."], 0),
    match([
      ["der Fahrer", "kierowca"],
      ["der Maurer", "murarz"],
      ["der Lagerist", "magazynier"],
      ["der Elektriker", "elektryk"],
      ["der Kollege", "kolega z pracy"],
    ]),
    fill("Woher ___ du?", "Skąd jesteś?", ["kommst", "komme", "kommt"], 0),
    wb("Jestem kierowcą z Polski.", "Ich bin Fahrer aus Polen.", ["ein", "komme", "nach"], {
      explain: "Przed zawodem zwykle nie ma rodzajnika: „Ich bin Fahrer”.",
    }),
    mc("Jak powiesz „Mówię trochę po niemiecku”?", [
      "Ich spreche ein bisschen Deutsch.",
      "Ich verstehe kein Deutsch.",
      "Ich lerne Polnisch.",
    ], 0),
    wb("Dziś pracuję w hali 3.", "Heute arbeite ich in Halle 3.", ["arbeitest", "auf", "morgen"], {
      alternatives: ["Ich arbeite heute in Halle 3."],
      explain: "Zaczynasz od „Heute” → czasownik na 2. miejscu, „ich” za nim.",
    }),
    mc("Które zdanie ma poprawny szyk?", [
      "Morgen fahre ich nach Hamburg.",
      "Morgen ich fahre nach Hamburg.",
      "Ich morgen fahre nach Hamburg.",
    ], 0, { explain: "Czasownik (fahre) musi być na 2. miejscu." }),
    listen("Ich verstehe nicht. Bitte langsam.", [
      "Nie rozumiem. Proszę wolniej.",
      "Nie wiem. Proszę jeszcze raz.",
      "Rozumiem. Dziękuję.",
    ], 0),
    mc("Nie zrozumiałeś majstra. Co mówisz?", [
      "Können Sie das bitte wiederholen?",
      "Das ist gut.",
      "Ich habe Feierabend.",
    ], 0, { explain: "„Czy może Pan to powtórzyć?” – najważniejsze zdanie na start!" }),
    fill("Wir ___ aus Polen.", "Jesteśmy z Polski.", ["kommen", "kommt", "komme"], 0),
    wb("Mieszkam w Lipsku.", "Ich wohne in Leipzig.", ["aus", "wohnst", "nach"]),
  ],
};

const u1l3: Lesson = {
  id: "u1-l3",
  title: "Liczby, godziny, dni",
  subtitle: "Um sieben geht's los",
  icon: "clock",
  grammar: {
    title: "Godziny i liczby",
    body: [
      "Liczby 21–99 czytasz „od tyłu”: 24 = vier**und**zwanzig (cztery i dwadzieścia). Uważaj przy numerach bram i ramp!",
      "**halb sieben** = 6:30 – dokładnie jak polskie „wpół do siódmej”.",
      "„O której?” = **Um wie viel Uhr?** Odpowiedź: **Um** sieben Uhr.",
      "Dni tygodnia mają rodzajnik der, a „w poniedziałek” to **am** Montag.",
    ],
    examples: [
      { de: "Wir fangen um sechs Uhr an.", pl: "Zaczynamy o szóstej." },
      { de: "Es ist halb acht.", pl: "Jest wpół do ósmej (7:30)." },
      { de: "Am Montag habe ich frei.", pl: "W poniedziałek mam wolne." },
    ],
  },
  steps: [
    match([
      ["eins", "1"],
      ["drei", "3"],
      ["sieben", "7"],
      ["zwölf", "12"],
      ["zwanzig", "20"],
    ]),
    mc("Ile to jest „vierundzwanzig”?", ["24", "42", "14"], 0, {
      explain: "vier-und-zwanzig = cztery i dwadzieścia = 24.",
    }),
    listen("Um sechs Uhr", ["o szóstej", "o siódmej", "o szesnastej"], 0),
    mc("„Es ist halb sieben.” Która godzina?", ["6:30", "7:30", "7:00"], 0, {
      explain: "Jak po polsku: wpół do siódmej = 6:30.",
    }),
    region("uhrzeit"),
    mc("„Viertel nach acht” to:", ["8:15", "7:45", "8:45"], 0),
    wb("Zaczynamy o siódmej.", "Wir fangen um sieben an.", ["am", "beginnt", "Uhr"], {
      alternatives: ["Wir fangen um sieben Uhr an."],
    }),
    region("samstag"),
    tr("Am {{samstag}} arbeiten wir bis zwölf.", [
      "W sobotę pracujemy do dwunastej.",
      "W niedzielę mamy wolne.",
      "W sobotę zaczynamy o dwunastej.",
    ], 0),
    match([
      ["Montag", "poniedziałek"],
      ["Dienstag", "wtorek"],
      ["Mittwoch", "środa"],
      ["Donnerstag", "czwartek"],
      ["Freitag", "piątek"],
    ]),
    fill("Ich habe ___ Montag frei.", "W poniedziałek mam wolne.", ["am", "um", "im"], 0, {
      explain: "am + dzień tygodnia, um + godzina.",
    }),
    listen("Die Rampe Nummer achtundvierzig", ["rampa nr 48", "rampa nr 84", "rampa nr 18"], 0),
  ],
};

const u1l4: Lesson = {
  id: "u1-l4",
  title: "Gdzie jest…?",
  subtitle: "Pytanie o drogę na placu",
  icon: "map",
  grammar: {
    title: "Pytania z W-",
    body: [
      "Pytania szczegółowe zaczynają się od W-słówka: **Wo** (gdzie), **Wer** (kto), **Was** (co), **Wann** (kiedy), **Wie** (jak), **Wohin** (dokąd).",
      "Po W-słówku od razu czasownik: **Wo ist** das Büro?",
      "Pytanie tak/nie (bez W-słówka): czasownik idzie na sam początek: **Ist** hier die Anmeldung?",
    ],
    examples: [
      { de: "Wo ist die Toilette?", pl: "Gdzie jest toaleta?" },
      { de: "Wann kommt der Chef?", pl: "Kiedy przyjdzie szef?" },
      { de: "Ist hier die Anmeldung?", pl: "Czy tu jest rejestracja?" },
    ],
  },
  steps: [
    match([
      ["links", "w lewo / po lewej"],
      ["rechts", "w prawo / po prawej"],
      ["geradeaus", "prosto"],
      ["hinten", "z tyłu"],
      ["vorne", "z przodu"],
    ]),
    wb("Gdzie jest biuro?", "Wo ist das Büro?", ["Wer", "Wohin", "sind"]),
    tr("Die Toilette ist hinten links.", [
      "Toaleta jest z tyłu po lewej.",
      "Toaleta jest z przodu po prawej.",
      "Toaleta jest zamknięta.",
    ], 0),
    mc("Chcesz zapytać, KIEDY przyjdzie szef. Którego słowa użyjesz?", ["Wann", "Wo", "Wer"], 0),
    listen("Fahren Sie geradeaus und dann rechts.", [
      "Proszę jechać prosto, a potem w prawo.",
      "Proszę skręcić w lewo i stanąć.",
      "Proszę cofnąć w prawo.",
    ], 0),
    art("Büro", "biuro", "das", "Wo ist ___ Büro?"),
    art("Halle", "hala", "die", "___ Halle 3 ist links."),
    art("Pausenraum", "pokój socjalny", "der", "Wo ist ___ Pausenraum?"),
    fill("___ ist der Chef hier? – Herr Becker.", "Kto jest tu szefem? – Pan Becker.", ["Wer", "Wo", "Was"], 0),
    wb("Czy tu jest rejestracja?", "Ist hier die Anmeldung?", ["Wo", "sind", "der"], {
      explain: "Pytanie tak/nie → czasownik na początku.",
    }),
    mc("Kierowca pyta: „Wo kann ich parken?” Co to znaczy?", [
      "Gdzie mogę zaparkować?",
      "Kiedy mogę jechać?",
      "Czy mogę tu zaparkować?",
    ], 0),
  ],
};

/* ------------------------------------------------------------------ */
/* UNIT 2 – Na rampie i w trasie (Transport)                           */
/* ------------------------------------------------------------------ */

const u2l1: Lesson = {
  id: "u2-l1",
  title: "Zgłoszenie i dokumenty",
  subtitle: "Lieferschein, CMR, Anmeldung",
  icon: "file",
  grammar: {
    title: "Rodzajniki der / die / das",
    body: [
      "Każdy rzeczownik ma rodzaj: **der** (męski), **die** (żeński), **das** (nijaki). Często NIE zgadza się z polskim: die Palette, ale der Lieferschein.",
      "Ucz się słówek ZAWSZE z rodzajnikiem. Kolory w aplikacji pomagają: **niebieski = der**, **czerwony = die**, **zielony = das**.",
      "Liczba mnoga ma zawsze **die**: die Paletten, die Papiere. Rodzajnik nieokreślony: der/das → **ein**, die → **eine**.",
      "Ściągawka: słowa na **-ung, -heit, -keit** to zawsze die (die Ladung, die Sicherheit). Na **-chen** zawsze das.",
    ],
    examples: [
      { de: "Ich habe eine Lieferung für Halle 2.", pl: "Mam dostawę do hali 2." },
      { de: "Hier ist der Lieferschein.", pl: "Tu jest dowód dostawy." },
      { de: "Das Kennzeichen ist PO 4521.", pl: "Numer rejestracyjny to PO 4521." },
    ],
  },
  steps: [
    match([
      ["der Lieferschein", "dowód dostawy (WZ)"],
      ["der Frachtbrief", "list przewozowy (CMR)"],
      ["die Ladung", "ładunek"],
      ["das Kennzeichen", "numer rejestracyjny"],
      ["die Unterschrift", "podpis"],
    ]),
    tr("Ich habe eine Lieferung für Halle 2.", ["Mam dostawę do hali 2.", "Mam odbiór z hali 2.", "Szukam hali 2."], 0),
    art("Ladung", "ładunek", "die", "___ Ladung ist gesichert.", { explain: "Końcówka -ung = zawsze die." }),
    art("Kennzeichen", "numer rejestracyjny", "das"),
    art("Lieferschein", "dowód dostawy", "der", "Hier ist ___ Lieferschein."),
    mc("Portier (der Pförtner) pyta: „Abholung oder Anlieferung?” O co chodzi?", [
      "Odbiór czy dostawa?",
      "Pełny czy pusty?",
      "Z naczepą czy bez?",
    ], 0),
    wb("Muszę rozładować.", "Ich muss abladen.", ["aufladen", "bin", "lade"], {
      alternatives: ["Ich muss entladen."],
    }),
    listen("Bitte unterschreiben Sie hier.", ["Proszę tu podpisać.", "Proszę tu poczekać.", "Proszę tu zaparkować."], 0),
    fill("Wo ist ___ Stempel?", "Gdzie jest pieczątka?", ["der", "die", "das"], 0),
    mc("Jak podasz numer rejestracyjny?", [
      "Mein Kennzeichen ist PO 4521.",
      "Meine Nummer ist kaputt.",
      "Ich habe kein Kennzeichen.",
    ], 0),
    wb("Tu jest dowód dostawy.", "Hier ist der Lieferschein.", ["die", "das", "sind"]),
  ],
};

const u2l2: Lesson = {
  id: "u2-l2",
  title: "Na rampie",
  subtitle: "Załadunek i rozładunek",
  icon: "package",
  grammar: {
    title: "Polecenia i czasowniki rozdzielne",
    body: [
      "Na rampie dostajesz krótkie polecenia. Forma grzecznościowa: **czasownik + Sie**: „Fahren Sie an Tor 7!”",
      "Wiele czasowników ma odrywany przedrostek, który ucieka na **koniec zdania**: auf|machen → „Machen Sie die Türen **auf**!”",
      "Popularne: **auf**machen (otworzyć), **zu**machen (zamknąć), **ab**laden (rozładować), **an**docken (podstawić się pod dok), **los**fahren (ruszyć).",
    ],
    examples: [
      { de: "Fahren Sie rückwärts an Tor 7!", pl: "Proszę podjechać tyłem pod bramę 7!" },
      { de: "Machen Sie die Türen auf!", pl: "Proszę otworzyć drzwi!" },
      { de: "Warten Sie bitte im LKW.", pl: "Proszę czekać w ciężarówce." },
    ],
  },
  steps: [
    match([
      ["die Rampe", "rampa"],
      ["das Tor", "brama / dok"],
      ["die Palette", "paleta"],
      ["der Gabelstapler", "wózek widłowy"],
      ["der Spanngurt", "pas transportowy"],
    ]),
    listen("Fahren Sie rückwärts an Tor 7.", [
      "Proszę podjechać tyłem pod bramę 7.",
      "Proszę jechać prosto do bramy 7.",
      "Brama 7 jest zamknięta.",
    ], 0),
    wb("Proszę otworzyć drzwi!", "Machen Sie die Türen auf!", ["zu", "Mach", "offen"]),
    region("hubwagen"),
    art("Palette", "paleta", "die"),
    art("Gabelstapler", "wózek widłowy", "der", "___ Gabelstapler ist kaputt."),
    mc("Magazynier pyta: „Wie viele Paletten haben Sie?” Co odpowiesz?", [
      "Ich habe 33 Paletten.",
      "Ich habe 33 Kilometer.",
      "Ich bin 33.",
    ], 0),
    fill("Machen Sie bitte die Plane ___!", "Proszę otworzyć plandekę!", ["auf", "an", "ab"], 0),
    tr("Die Ladung muss gesichert werden.", [
      "Ładunek musi zostać zabezpieczony.",
      "Ładunek jest już rozładowany.",
      "Ładunek jest za ciężki.",
    ], 0),
    mc("Co to jest „die Ladungssicherung”?", ["zabezpieczenie ładunku", "list przewozowy", "waga ładunku"], 0),
    wb("Proszę czekać w ciężarówce.", "Warten Sie bitte im LKW.", ["auf", "Wartet", "in"], {
      alternatives: ["Bitte warten Sie im LKW.", "Warten Sie im LKW bitte."],
    }),
    art("Antirutschmatte", "mata antypoślizgowa", "die"),
  ],
};

const u2l3: Lesson = {
  id: "u2-l3",
  title: "Czas pracy kierowcy",
  subtitle: "Lenkzeit, Ruhezeit, Fahrerkarte",
  icon: "timer",
  grammar: {
    title: "müssen – „muszę” i klamra zdaniowa",
    body: [
      "**müssen** = musieć. Przy ich i er/sie nie ma końcówki: ich **muss**, er **muss** (nie: ich musse).",
      "Czasownik modalny stoi na 2. miejscu, a **drugi czasownik ucieka na sam koniec** w bezokoliczniku: Ich **muss** jetzt Pause **machen**. To tzw. klamra – Niemcy czekają na ostatnie słowo!",
    ],
    table: {
      head: ["müssen", "musieć"],
      rows: [
        ["ich muss", "muszę"],
        ["du musst", "musisz"],
        ["er / sie muss", "on / ona musi"],
        ["wir müssen", "musimy"],
        ["Sie müssen", "Pan / Pani musi"],
      ],
    },
    examples: [
      { de: "Ich muss jetzt 45 Minuten Pause machen.", pl: "Muszę teraz zrobić 45 minut przerwy." },
      { de: "Ich habe noch eine Stunde Lenkzeit.", pl: "Zostało mi jeszcze godzinę jazdy." },
    ],
  },
  steps: [
    match([
      ["die Lenkzeit", "czas jazdy"],
      ["die Ruhezeit", "odpoczynek"],
      ["die Pause", "przerwa"],
      ["die Fahrerkarte", "karta kierowcy"],
      ["der Fahrtenschreiber", "tachograf"],
    ]),
    mc("Po ilu godzinach jazdy musisz zrobić 45 min przerwy (przepisy UE)?", ["po 4,5 h", "po 6 h", "po 9 h"], 0, {
      explain: "Nach 4,5 Stunden Lenkzeit – 45 Minuten Pause (można podzielić na 15 + 30 min).",
    }),
    fill("Ich ___ jetzt Pause machen.", "Muszę teraz zrobić przerwę.", ["muss", "musse", "müssen"], 0),
    wb("Muszę teraz zrobić przerwę.", "Ich muss jetzt Pause machen.", ["mache", "müssen", "Ruhe"], {
      alternatives: ["Ich muss jetzt eine Pause machen.", "Jetzt muss ich Pause machen."],
    }),
    tr("Ich habe noch eine Stunde Lenkzeit.", [
      "Mam jeszcze godzinę jazdy.",
      "Jechałem już godzinę.",
      "Mam godzinę przerwy.",
    ], 0),
    listen("Meine Lenkzeit ist gleich vorbei.", [
      "Zaraz skończy mi się czas jazdy.",
      "Mój czas jazdy dopiero się zaczyna.",
      "Mam długą przerwę.",
    ], 0),
    mc("Dyspozytor pyta: „Schaffst du es heute noch nach München?” Nie zdążysz. Co mówisz?", [
      "Nein, ich muss um 18 Uhr Pause machen.",
      "Ja, kein Problem.",
      "Ich bin in München.",
    ], 0, { explain: "„Schaffst du es…?” = Dasz radę…? / Zdążysz…?" }),
    fill("Wir ___ morgen um vier Uhr losfahren.", "Musimy jutro wyruszyć o czwartej.", ["müssen", "muss", "musst"], 0),
    mc("„Die Wochenruhezeit” to:", ["odpoczynek tygodniowy", "tygodniowy czas jazdy", "tygodniówka (wypłata)"], 0),
    wb("Gdzie jest moja karta kierowcy?", "Wo ist meine Fahrerkarte?", ["mein", "sind", "Wer"]),
    fill("Du ___ die Fahrerkarte stecken.", "Musisz włożyć kartę kierowcy.", ["musst", "muss", "müsst"], 0),
  ],
};

const u2l4: Lesson = {
  id: "u2-l4",
  title: "Awaria na autostradzie",
  subtitle: "Panne auf der A2",
  icon: "alert",
  grammar: {
    title: "Gdzie? auf / an / in + dem / der",
    body: [
      "Na pytanie **Wo?** (gdzie?) po przyimkach auf, an, in rodzajnik się zmienia: der → **dem**, das → **dem**, die → **der**.",
      "**auf** = na (powierzchni): auf der Autobahn, auf dem Parkplatz.",
      "**an** = przy / obok: an der Rampe, **am** (= an dem) Tor.",
      "**in** = w (środku): in der Halle, **im** (= in dem) LKW.",
    ],
    table: {
      head: ["rzeczownik", "Wo? (gdzie?)"],
      rows: [
        ["der Parkplatz", "auf dem Parkplatz"],
        ["das Tor", "am Tor"],
        ["die Autobahn", "auf der Autobahn"],
        ["der LKW", "im LKW"],
        ["die Halle", "in der Halle"],
      ],
    },
    examples: [
      { de: "Ich stehe auf der A2, Kilometer 214.", pl: "Stoję na A2, kilometr 214." },
      { de: "Ich warte am Tor 3.", pl: "Czekam przy bramie 3." },
    ],
  },
  steps: [
    region("lkw"),
    match([
      ["die Panne", "awaria"],
      ["der Reifen", "opona"],
      ["das Warndreieck", "trójkąt ostrzegawczy"],
      ["die Warnweste", "kamizelka odblaskowa"],
      ["der Pannendienst", "pomoc drogowa"],
    ]),
    tr("Ich habe eine Panne auf der A2.", ["Mam awarię na A2.", "Mam przerwę na A2.", "Jadę A2 bez problemów."], 0),
    fill("Ich stehe ___ der Autobahn.", "Stoję na autostradzie.", ["auf", "in", "an"], 0),
    fill("Der Fahrer wartet ___ LKW.", "Kierowca czeka w ciężarówce.", ["im", "am", "auf"], 0, {
      explain: "im = in dem (w środku).",
    }),
    fill("Ich bin ___ der Rampe.", "Jestem przy rampie.", ["an", "auf", "im"], 0),
    listen("Der Reifen ist geplatzt.", ["Opona pękła.", "Opona jest nowa.", "Opona jest za słabo napompowana."], 0),
    wb("Stoję na A2, kierunek Berlin.", "Ich stehe auf der A2, Richtung Berlin.", ["in", "dem", "nach"], {
      alternatives: ["Ich stehe auf der A2 in Richtung Berlin."],
    }),
    mc("Co robisz NAJPIERW przy awarii na autostradzie?", [
      "Warnweste anziehen und Warndreieck aufstellen",
      "Pannendienst anrufen und im LKW schlafen",
      "Weiterfahren bis zum Rastplatz",
    ], 0, {
      explain: "Najpierw kamizelka i trójkąt – na autostradzie min. ok. 150–200 m za pojazdem.",
    }),
    mc("Pomoc drogowa pyta: „Wo genau stehen Sie?” Jak odpowiesz?", [
      "Auf der A2, Kilometer 214, Richtung Hannover.",
      "Ich heiße Marek.",
      "Mein Reifen ist kaputt.",
    ], 0),
    art("Warndreieck", "trójkąt ostrzegawczy", "das"),
    mc("„Der Rastplatz” to:", ["parking przy autostradzie (MOP)", "stacja benzynowa w mieście", "pomoc drogowa"], 0, {
      explain: "Rastplatz – parking z toaletą; Raststätte – z restauracją i stacją; Autohof – duży parking dla TIR-ów przy zjeździe.",
    }),
  ],
};

/* ------------------------------------------------------------------ */
/* UNIT 3 – Plac budowy i narzędzia (Budowlanka)                       */
/* ------------------------------------------------------------------ */

const u3l1: Lesson = {
  id: "u3-l1",
  title: "Narzędzia ręczne",
  subtitle: "Gib mir mal den Hammer!",
  icon: "hammer",
  grammar: {
    title: "Biernik: der → den",
    body: [
      "Gdy coś bierzesz, podajesz, potrzebujesz (kogo? co?), rodzajnik **der** zmienia się na **den**. **die** i **das** zostają bez zmian.",
      "Tak samo przy „ein”: der → **einen**: Ich brauche **einen** Hammer.",
      "„mal” w poleceniu („Gib mir **mal** …”) to luźne „daj no” – brzmi po koleżeńsku, nie niegrzecznie.",
    ],
    table: {
      head: ["kto? co?", "kogo? co? (biernik)"],
      rows: [
        ["der Hammer", "den Hammer"],
        ["die Zange", "die Zange"],
        ["das Messer", "das Messer"],
        ["ein Hammer", "einen Hammer"],
      ],
    },
    examples: [
      { de: "Gib mir mal den Hammer!", pl: "Daj no młotek!" },
      { de: "Ich brauche einen Schraubendreher.", pl: "Potrzebuję śrubokręta." },
    ],
  },
  steps: [
    match([
      ["der Hammer", "młotek"],
      ["die Zange", "kombinerki / obcęgi"],
      ["die Wasserwaage", "poziomica"],
      ["die Säge", "piła"],
      ["das Messer", "nóż"],
    ]),
    region("schraubendreher"),
    mc("Majster: „Gib mir mal den {{schraubendreher}}!” Co podajesz?", ["śrubokręt", "młotek", "poziomicę"], 0),
    fill("Gib mir mal ___ Hammer!", "Daj no młotek!", ["den", "der", "dem"], 0, {
      explain: "der Hammer → den Hammer (biernik).",
    }),
    fill("Ich brauche ___ Zange.", "Potrzebuję kombinerek.", ["die", "den", "der"], 0, {
      explain: "die zostaje bez zmian.",
    }),
    art("Wasserwaage", "poziomica", "die"),
    art("Hammer", "młotek", "der"),
    region("spachtel"),
    art("Messer", "nóż", "das"),
    wb("Potrzebuję poziomicy.", "Ich brauche die Wasserwaage.", ["der", "den", "brauchst"], {
      alternatives: ["Ich brauche eine Wasserwaage."],
    }),
    listen("Bring mir bitte die Säge.", ["Przynieś mi proszę piłę.", "Weź piłę ze sobą.", "Piła jest tępa."], 0),
    fill("Hast du ___ Cuttermesser?", "Masz nożyk do tapet?", ["ein", "einen", "eine"], 0, {
      explain: "das Cuttermesser → ein Cuttermesser.",
    }),
  ],
};

const u3l2: Lesson = {
  id: "u3-l2",
  title: "Elektronarzędzia i BHP",
  subtitle: "Helm auf, Flex an",
  icon: "drill",
  grammar: {
    title: "dürfen – wolno / nie wolno",
    body: [
      "**dürfen** = mieć pozwolenie. **nicht dürfen** = nie wolno. Pojawia się na każdej tablicy BHP.",
      "**man darf nicht** = nie wolno (ogólnie, nikomu): Hier darf man nicht rauchen.",
      "Na tabliczkach często bez czasownika: **Rauchen verboten!** (Palenie zabronione), **Zutritt verboten!** (Wstęp wzbroniony), **Helm tragen!** (Nosić kask).",
    ],
    table: {
      head: ["dürfen", "mieć pozwolenie"],
      rows: [
        ["ich darf", "wolno mi"],
        ["du darfst", "wolno ci"],
        ["er / sie / man darf", "jemu / jej / wolno"],
        ["wir dürfen", "wolno nam"],
        ["Sie dürfen", "Panu / Pani wolno"],
      ],
    },
    examples: [
      { de: "Ohne Helm darfst du nicht auf die Baustelle.", pl: "Bez kasku nie wolno ci wejść na budowę." },
      { de: "Darf ich die Flex benutzen?", pl: "Czy mogę użyć szlifierki?" },
    ],
  },
  steps: [
    match([
      ["die Bohrmaschine", "wiertarka"],
      ["der Akkuschrauber", "wkrętarka akumulatorowa"],
      ["die Flex", "szlifierka kątowa"],
      ["die Kreissäge", "pilarka tarczowa"],
      ["die Kabeltrommel", "przedłużacz bębnowy"],
    ]),
    match([
      ["der Helm", "kask"],
      ["die Schutzbrille", "okulary ochronne"],
      ["der Gehörschutz", "ochronniki słuchu"],
      ["die Handschuhe", "rękawice"],
      ["die Sicherheitsschuhe", "buty robocze (S3)"],
    ]),
    fill("Hier ___ man nicht rauchen.", "Tu nie wolno palić.", ["darf", "dürfen", "darfst"], 0),
    tr("Ohne Helm darfst du nicht auf die Baustelle.", [
      "Bez kasku nie wolno ci wejść na budowę.",
      "Bez kasku możesz iść na budowę.",
      "Kask leży na budowie.",
    ], 0),
    mc("Tabliczka: „Zutritt verboten!” Co znaczy?", ["Wstęp wzbroniony", "Uwaga, wysokie napięcie", "Wyjście ewakuacyjne"], 0),
    listen("Achtung! Schwebende Last!", ["Uwaga! Wiszący ładunek!", "Uwaga! Śliska podłoga!", "Uwaga! Prace na dachu!"], 0, {
      explain: "Nigdy nie stawaj pod ładunkiem na dźwigu: „Nicht unter schwebende Lasten treten!”",
    }),
    art("Gerüst", "rusztowanie", "das", "___ Gerüst ist noch nicht fertig."),
    wb("Czy mogę użyć wiertarki?", "Darf ich die Bohrmaschine benutzen?", ["darfst", "der", "benutze"]),
    mc("Kolega tnie flexem bez okularów. Co mówisz?", [
      "Setz die Schutzbrille auf!",
      "Mach Feierabend!",
      "Gib mir den Hammer!",
    ], 0),
    fill("Wir ___ hier nicht ohne Gehörschutz arbeiten.", "Nie wolno nam tu pracować bez ochronników słuchu.", [
      "dürfen",
      "darf",
      "darfst",
    ], 0),
    mc("„Der Akku ist leer.” Co się stało?", [
      "Akumulator jest rozładowany.",
      "Akumulator jest nowy.",
      "Wkrętarka jest pusta w środku.",
    ], 0),
  ],
};

const u3l3: Lesson = {
  id: "u3-l3",
  title: "Polecenia majstra",
  subtitle: "Polier, materiały, Feierabend",
  icon: "hardhat",
  grammar: {
    title: "Czasowniki rozdzielne w poleceniach",
    body: [
      "Majster mówi szybko i krótko. Po koleżeńsku (du) polecenie to sam czasownik bez „du”: „**Hol** mal den Sack!”, „**Räum** auf!”",
      "Czasowniki rozdzielne: przedrostek leci na koniec: **an**fangen → Wir fangen um 7 **an**. **auf**räumen → Räum das Werkzeug **auf**!",
      "Przydatne na budowie: **an**fangen (zaczynać), **auf**hören (kończyć), **auf**räumen (sprzątać), **mit**bringen (przynieść ze sobą), **ab**bauen (rozebrać).",
    ],
    examples: [
      { de: "Wir fangen morgen um sieben an.", pl: "Jutro zaczynamy o siódmej." },
      { de: "Räum bitte das Werkzeug auf!", pl: "Posprzątaj proszę narzędzia!" },
      { de: "Bring morgen die Sicherheitsschuhe mit!", pl: "Jutro przynieś buty robocze!" },
    ],
  },
  steps: [
    match([
      ["der Polier", "majster (brygadzista)"],
      ["der Feierabend", "fajrant, koniec pracy"],
      ["die Baustelle", "budowa"],
      ["das Werkzeug", "narzędzia"],
      ["der Bauleiter", "kierownik budowy"],
    ]),
    region("pause"),
    tr("Um neun machen wir {{pause}}.", [
      "O dziewiątej robimy przerwę śniadaniową.",
      "O dziewiątej kończymy pracę.",
      "O dziewiątej przychodzi szef.",
    ], 0),
    fill("Wir fangen um sieben ___.", "Zaczynamy o siódmej.", ["an", "auf", "ab"], 0),
    wb("Posprzątaj proszę narzędzia!", "Räum bitte das Werkzeug auf!", ["ab", "den", "Räumst"], {
      alternatives: ["Räum das Werkzeug bitte auf!"],
    }),
    listen("Hol mal zwei Säcke Zement!", [
      "Przynieś no dwa worki cementu!",
      "Wymieszaj dwa worki cementu!",
      "Mamy dwa worki cementu.",
    ], 0),
    match([
      ["der Zement", "cement"],
      ["der Beton", "beton"],
      ["der Sand", "piasek"],
      ["der Ziegel", "cegła"],
      ["die Fliese", "płytka"],
    ]),
    mc("Majster: „Mach das bis Mittag fertig!” Co masz zrobić?", [
      "Skończyć to do południa",
      "Zacząć to po południu",
      "Zrobić przerwę w południe",
    ], 0),
    art("Mörtel", "zaprawa", "der"),
    art("Schalung", "szalunek", "die", undefined, { explain: "-ung = zawsze die." }),
    wb("Jutro przynieś buty robocze!", "Bring morgen die Sicherheitsschuhe mit!", ["an", "bringst", "der"]),
    mc("Kolega woła: „Feierabend!” Co to znaczy?", ["Koniec pracy na dziś!", "Uwaga, pożar!", "Przerwa na papierosa!"], 0, {
      explain: "Feier = święto/impreza, Feuer = ogień. Feierabend = fajrant.",
    }),
  ],
};

const u3l4: Lesson = {
  id: "u3-l4",
  title: "Wymiary i ilości",
  subtitle: "Wie lang? Wie viele?",
  icon: "ruler",
  grammar: {
    title: "Liczba mnoga i „wie viel / wie viele”",
    body: [
      "**Wie viel?** – ile (czegoś niepoliczalnego): Wie viel Beton? Wie viel Sand?",
      "**Wie viele?** – ile (sztuk): Wie viele Säcke? Wie viele Fliesen?",
      "Liczba mnoga jest nieregularna – ucz się jej razem ze słówkiem: der Sack → die **Säcke**, die Fliese → die **Fliesen**, der Ziegel → die **Ziegel**.",
      "Wymiary: 2,40 m czytasz „zwei Meter vierzig”. Przecinek jak w Polsce: 2,5 = „zwei Komma fünf”.",
    ],
    examples: [
      { de: "Die Wand ist drei Meter hoch.", pl: "Ściana ma trzy metry wysokości." },
      { de: "Wie viele Säcke brauchen wir?", pl: "Ile worków potrzebujemy?" },
    ],
  },
  steps: [
    region("zollstock"),
    match([
      ["der Meter", "metr"],
      ["der Zentimeter", "centymetr"],
      ["der Quadratmeter", "metr kwadratowy"],
      ["der Kubikmeter", "metr sześcienny"],
      ["das Kilo", "kilogram"],
    ]),
    tr("Die Wand ist drei Meter hoch.", [
      "Ściana ma trzy metry wysokości.",
      "Ściana ma trzy metry długości.",
      "Ściana jest trzy metry dalej.",
    ], 0),
    listen("Zwei Meter vierzig", ["2,40 m", "2,14 m", "4,20 m"], 0),
    fill("Wie ___ Säcke Zement brauchen wir?", "Ile worków cementu potrzebujemy?", ["viele", "viel", "vieles"], 0),
    fill("Wie ___ Beton brauchen wir?", "Ile betonu potrzebujemy?", ["viel", "viele", "vielen"], 0, {
      explain: "Beton liczymy w m³, nie w sztukach → viel.",
    }),
    mc("Liczba mnoga od „der Sack” to:", ["die Säcke", "die Sacks", "die Sacken"], 0),
    wb("Podaj mi miarkę.", "Gib mir den {{zollstock}}.", ["die", "dem", "gibst"], { regionTip: "zollstock" }),
    mc("Majster: „Miss mal die Länge!” Co masz zrobić?", ["Zmierzyć długość", "Zmierzyć wysokość", "Pomalować ścianę"], 0),
    match([
      ["die Länge", "długość"],
      ["die Breite", "szerokość"],
      ["die Höhe", "wysokość"],
      ["die Tiefe", "głębokość"],
      ["das Gewicht", "waga / ciężar"],
    ]),
    wb("Worek waży 25 kilo.", "Der Sack wiegt 25 Kilo.", ["ist", "Die", "wiegen"]),
    art("Maßband", "miara zwijana", "das"),
  ],
};

/* ------------------------------------------------------------------ */
/* UNIT 4 – Gramatyka w praktyce i sytuacje kryzysowe                  */
/* ------------------------------------------------------------------ */

const u4l1: Lesson = {
  id: "u4-l1",
  title: "Czasowniki modalne w pracy",
  subtitle: "kann, muss, darf, soll, möchte",
  icon: "book",
  grammar: {
    title: "Pięć czasowników, które załatwiają pół rozmowy",
    body: [
      "**können** – móc, umieć: Ich kann Stapler fahren.",
      "**müssen** – musieć: Ich muss um 6 da sein.",
      "**dürfen** – mieć pozwolenie: Darf ich gehen?",
      "**sollen** – mieć polecone (ktoś mi kazał): Ich soll den Chef anrufen.",
      "**wollen** – chcieć (stanowczo). Grzeczniej: **möchten** – chciałbym.",
      "Zawsze: modalny na 2. miejscu, bezokolicznik na końcu. Przy ich i er/sie forma jest taka sama i bez końcówki.",
    ],
    table: {
      head: ["bezokolicznik", "ich / er / sie"],
      rows: [
        ["können", "kann"],
        ["müssen", "muss"],
        ["dürfen", "darf"],
        ["sollen", "soll"],
        ["wollen", "will"],
        ["möchten", "möchte"],
      ],
    },
    examples: [
      { de: "Kannst du mir helfen?", pl: "Możesz mi pomóc?" },
      { de: "Wir müssen bis 15 Uhr fertig sein.", pl: "Musimy skończyć do 15:00." },
    ],
  },
  steps: [
    match([
      ["können", "móc / umieć"],
      ["müssen", "musieć"],
      ["dürfen", "mieć pozwolenie"],
      ["sollen", "mieć polecone"],
      ["möchten", "chcieć (grzecznie)"],
    ]),
    fill("___ du mir helfen?", "Możesz mi pomóc?", ["Kannst", "Kann", "Können"], 0),
    wb("Umiem jeździć wózkiem widłowym.", "Ich kann Stapler fahren.", ["fahre", "muss", "kannst"], {
      alternatives: ["Ich kann Gabelstapler fahren."],
    }),
    tr("Ich soll den Chef anrufen.", [
      "Mam zadzwonić do szefa (kazano mi).",
      "Chcę zadzwonić do szefa.",
      "Szef do mnie dzwoni.",
    ], 0),
    fill("Ich ___ heute nicht länger bleiben.", "Nie mogę dziś zostać dłużej.", ["kann", "können", "kannst"], 0),
    mc("Które zdanie ma POPRAWNY szyk?", [
      "Wir müssen bis 15 Uhr fertig sein.",
      "Wir müssen sein fertig bis 15 Uhr.",
      "Wir bis 15 Uhr müssen fertig sein.",
    ], 0, { explain: "Modalny (müssen) na 2. miejscu, bezokolicznik (sein) na końcu." }),
    listen("Darf ich kurz telefonieren?", [
      "Czy mogę na chwilę zadzwonić?",
      "Czy możesz do mnie zadzwonić?",
      "Muszę pilnie zadzwonić.",
    ], 0),
    fill("Er ___ heute die Ladung prüfen.", "On ma dziś sprawdzić ładunek (dostał polecenie).", ["soll", "sollst", "sollen"], 0),
    wb("Chciałbym kawę.", "Ich möchte einen Kaffee.", ["will", "ein", "möchtest"]),
    mc("Które zdanie jest najgrzeczniejsze wobec szefa?", [
      "Ich möchte morgen frei haben.",
      "Ich will morgen frei haben!",
      "Ich muss morgen frei haben!",
    ], 0),
    fill("Wir ___ hier nicht parken.", "Nie wolno nam tu parkować.", ["dürfen", "darf", "dürft"], 0),
  ],
};

const u4l2: Lesson = {
  id: "u4-l2",
  title: "Kontrola BAG / Polizei",
  subtitle: "Verkehrskontrolle – spokojnie",
  icon: "shield",
  grammar: {
    title: "Pytania urzędowe – forma Sie",
    body: [
      "Policja i kontrolerzy zawsze mówią **Sie**. Pytanie tak/nie zaczyna się od czasownika: **Haben Sie** …? **Fahren Sie** …?",
      "Polecenia: czasownik + Sie: **Zeigen Sie** mir bitte … (Proszę mi pokazać …), **Steigen Sie** bitte aus. (Proszę wysiąść.)",
      "Nie rozumiesz? To normalne. Powiedz: **Ich verstehe nicht. Bitte sprechen Sie langsamer.** Masz prawo poprosić o tłumacza: **Ich brauche einen Dolmetscher.**",
    ],
    examples: [
      { de: "Allgemeine Verkehrskontrolle. Ihre Papiere, bitte.", pl: "Rutynowa kontrola drogowa. Proszę dokumenty." },
      { de: "Was haben Sie geladen?", pl: "Co Pan wiezie?" },
      { de: "Wohin fahren Sie?", pl: "Dokąd Pan jedzie?" },
    ],
  },
  steps: [
    region("kontrolle"),
    match([
      ["der Führerschein", "prawo jazdy"],
      ["der Fahrzeugschein", "dowód rejestracyjny"],
      ["die Frachtpapiere", "dokumenty przewozowe"],
      ["die Fahrerkarte", "karta kierowcy"],
      ["der Ausweis", "dowód osobisty"],
    ]),
    listen("Allgemeine Verkehrskontrolle. Ihre Papiere, bitte.", [
      "Rutynowa kontrola drogowa. Proszę dokumenty.",
      "Kontrola wagi. Proszę wjechać na wagę.",
      "Mandat. Proszę zapłacić.",
    ], 0),
    mc("Kontroler: „Was haben Sie geladen?” Co odpowiesz?", [
      "Ich habe 24 Paletten Getränke geladen.",
      "Ich habe heute frei.",
      "Ich fahre nach Polen.",
    ], 0),
    tr("Wohin fahren Sie?", ["Dokąd Pan jedzie?", "Skąd Pan jedzie?", "Jak długo Pan jedzie?"], 0),
    fill("___ Sie bitte aus.", "Proszę wysiąść.", ["Steigen", "Steig", "Steigt"], 0),
    tr("Sie haben die Lenkzeit überschritten.", [
      "Przekroczył Pan czas jazdy.",
      "Ma Pan jeszcze czas jazdy.",
      "Pana czas jazdy jest prawidłowy.",
    ], 0),
    mc("„Sie müssen eine Sicherheitsleistung zahlen.” Co to oznacza?", [
      "Musi Pan od razu wpłacić zabezpieczenie (kaucję) grzywny",
      "Musi Pan kupić ubezpieczenie",
      "Musi Pan zapłacić za parking",
    ], 0, {
      explain: "Kierowcy spoza Niemiec często muszą wpłacić „Sicherheitsleistung” na miejscu – gotówką lub kartą.",
    }),
    wb("Nie rozumiem. Proszę mówić wolniej.", "Ich verstehe nicht. Bitte sprechen Sie langsamer.", [
      "verstehen",
      "langsam",
      "Du",
    ]),
    wb("Potrzebuję tłumacza.", "Ich brauche einen Dolmetscher.", ["ein", "brauchen", "eine"]),
    mc("Kontroler: „Zeigen Sie mir bitte die Fahrerkarte.” Co robisz?", [
      "Pokazuję kartę kierowcy",
      "Wysiadam z auta",
      "Otwieram naczepę",
    ], 0),
    mc("„Die Ladung ist nicht richtig gesichert.” Co jest nie tak?", [
      "Ładunek jest źle zabezpieczony",
      "Ładunek jest za ciężki",
      "Brakuje dokumentów ładunku",
    ], 0),
  ],
};

const u4l3: Lesson = {
  id: "u4-l3",
  title: "Zgłaszanie usterki szefowi",
  subtitle: "Perfekt: Was ist passiert?",
  icon: "wrench",
  grammar: {
    title: "Perfekt – czas przeszły w rozmowie",
    body: [
      "Opowiadając o tym, co się stało, Niemcy używają czasu **Perfekt**: **haben / sein** (na 2. miejscu) + **imiesłów** (na końcu).",
      "Imiesłów zwykle: **ge-** + rdzeń + **-t**: machen → **gemacht**, prüfen → **geprüft**. Nieregularne kończą się na **-en**: fahren → **gefahren**, sehen → **gesehen**.",
      "**sein** przy ruchu i zmianie stanu: ich **bin** gefahren, er **ist** gefallen, das ist kaputt**gegangen**. W pozostałych przypadkach: **haben**.",
      "Czasowniki na **-ieren** – bez ge-: reparieren → repariert, funktionieren → funktioniert.",
    ],
    table: {
      head: ["bezokolicznik", "Perfekt"],
      rows: [
        ["machen", "hat gemacht"],
        ["fahren", "ist gefahren"],
        ["fallen", "ist gefallen"],
        ["sehen", "hat gesehen"],
        ["reparieren", "hat repariert"],
      ],
    },
    examples: [
      { de: "Ich bin gegen den Pfosten gefahren.", pl: "Wjechałem w słupek." },
      { de: "Ich habe den Schaden fotografiert.", pl: "Zrobiłem zdjęcie szkody." },
    ],
  },
  steps: [
    region("kaputt"),
    tr("Der Gabelstapler ist kaputt.", [
      "Wózek widłowy jest zepsuty.",
      "Wózek widłowy jest naładowany.",
      "Wózek widłowy stoi przy rampie.",
    ], 0),
    fill("Ich ___ den Schaden fotografiert.", "Sfotografowałem szkodę.", ["habe", "bin", "hat"], 0),
    fill("Ich ___ gegen den Pfosten gefahren.", "Wjechałem w słupek.", ["bin", "habe", "ist"], 0, {
      explain: "Ruch (fahren) → Perfekt z „sein”.",
    }),
    mc("Imiesłów od „machen” to:", ["gemacht", "gemachen", "machte"], 0),
    wb("Hamulec nie zadziałał.", "Die Bremse hat nicht funktioniert.", ["ist", "gefunktioniert", "Der"]),
    listen("Chef, ich habe ein Problem. Die Heizung funktioniert nicht.", [
      "Szefie, mam problem. Ogrzewanie nie działa.",
      "Szefie, mam pytanie o ogrzewanie.",
      "Szefie, naprawiłem ogrzewanie.",
    ], 0),
    fill("Der Kollege ist vom Gerüst ___.", "Kolega spadł z rusztowania.", ["gefallen", "gefallt", "fallen"], 0),
    mc("Kolega jest ranny. Na jaki numer dzwonisz w Niemczech po karetkę?", ["112", "997", "110"], 0, {
      explain: "112 – pogotowie i straż pożarna (Notruf). 110 – policja.",
    }),
    wb("Wczoraj naprawiłem wkrętarkę.", "Gestern habe ich den Akkuschrauber repariert.", ["bin", "gerepariert", "der"], {
      alternatives: ["Ich habe gestern den Akkuschrauber repariert."],
    }),
    mc("Jak NEUTRALNIE zgłosić usterkę szefowi?", [
      "Die Hebebühne funktioniert nicht.",
      "Die Hebebühne ist mir egal.",
      "Keine Ahnung, nicht mein Problem.",
    ], 0),
    tr("Was ist passiert?", ["Co się stało?", "Kto to zrobił?", "Gdzie to jest?"], 0),
  ],
};

const u4l4: Lesson = {
  id: "u4-l4",
  title: "Zakupy i przerwa",
  subtitle: "Bäcker, Imbiss, Tankstelle",
  icon: "coffee",
  grammar: {
    title: "„Ich hätte gern…” – zamawianie",
    body: [
      "Najprościej i grzecznie: **Ich hätte gern** … (Poproszę …) albo **Ich möchte** …",
      "Po tych zwrotach jest biernik: der → **einen**: Ich hätte gern **einen** Kaffee. die → **eine** Cola, das → **ein** Wasser.",
      "Na wynos: **zum Mitnehmen**. Na miejscu: **zum hier Essen**.",
      "Przy kasie usłyszysz: **Bar oder mit Karte?** (Gotówką czy kartą?)",
    ],
    examples: [
      { de: "Ich hätte gern einen Kaffee zum Mitnehmen.", pl: "Poproszę kawę na wynos." },
      { de: "Kann ich mit Karte zahlen?", pl: "Czy mogę zapłacić kartą?" },
    ],
  },
  steps: [
    region("broetchen"),
    wb("Poproszę dwie bułki z serem.", "Ich hätte gern zwei {{broetchenPl}} mit Käse.", ["eine", "mich", "hatte"]),
    fill("Ich hätte gern ___ Kaffee zum Mitnehmen.", "Poproszę kawę na wynos.", ["einen", "eine", "ein"], 0, {
      explain: "der Kaffee → einen Kaffee (biernik).",
    }),
    listen("Bar oder mit Karte?", ["Gotówką czy kartą?", "Na miejscu czy na wynos?", "Z cukrem czy bez?"], 0),
    mc("Jak zapytasz, czy można zapłacić kartą?", [
      "Kann ich mit Karte zahlen?",
      "Kann ich die Karte essen?",
      "Wo ist meine Karte?",
    ], 0),
    region("frikadelle"),
    match([
      ["die Currywurst", "kiełbasa curry"],
      ["die Pommes", "frytki"],
      ["das Wasser", "woda"],
      ["der Kaffee", "kawa"],
      ["das Brot", "chleb"],
    ]),
    tr("Was kostet das?", ["Ile to kosztuje?", "Co to jest?", "Czy to jest drogie?"], 0),
    fill(
      "Eine Currywurst mit Pommes, bitte. – Zum hier Essen oder ___?",
      "Kiełbasa curry z frytkami, proszę. – Na miejscu czy na wynos?",
      ["zum Mitnehmen", "mit Karte", "ohne Pommes"],
      0,
    ),
    region("krapfen"),
    mc("Kasjerka: „Brauchen Sie eine Tüte?” O co pyta?", [
      "Czy potrzebuje Pan reklamówki?",
      "Czy potrzebuje Pan paragonu?",
      "Czy ma Pan kartę klienta?",
    ], 0, { regionTip: "tuete" }),
    wb("Poproszę wodę niegazowaną.", "Ich hätte gern ein Wasser ohne Kohlensäure.", ["eine", "mit", "einen"], {
      alternatives: ["Ich hätte gern ein stilles Wasser."],
    }),
    mc("Na stacji przy kasie mówisz: „Säule 4, bitte.” Co to znaczy?", [
      "Płacę za dystrybutor nr 4.",
      "Poproszę 4 kawy.",
      "Poproszę 4 litry.",
    ], 0),
  ],
};

/* ------------------------------------------------------------------ */

export const UNITS: Unit[] = [
  {
    id: "u1",
    number: 1,
    title: "Pierwszy dzień na robocie",
    subtitle: "Powitania, przedstawianie się, liczby, godziny i pytanie o drogę",
    sector: "allgemein",
    color: "sky",
    lessons: [u1l1, u1l2, u1l3, u1l4],
  },
  {
    id: "u2",
    number: 2,
    title: "Na rampie i w trasie",
    subtitle: "Dokumenty CMR, załadunek, czas pracy kierowcy, awaria na autostradzie",
    sector: "transport",
    color: "amber",
    lessons: [u2l1, u2l2, u2l3, u2l4],
  },
  {
    id: "u3",
    number: 3,
    title: "Plac budowy i narzędzia",
    subtitle: "Narzędzia, BHP, polecenia majstra, materiały i wymiary",
    sector: "bau",
    color: "orange",
    lessons: [u3l1, u3l2, u3l3, u3l4],
  },
  {
    id: "u4",
    number: 4,
    title: "Gramatyka w praktyce i sytuacje kryzysowe",
    subtitle: "Czasowniki modalne, kontrola drogowa, zgłaszanie usterek, zakupy na przerwie",
    sector: "allgemein",
    color: "violet",
    lessons: [u4l1, u4l2, u4l3, u4l4],
  },
];

export const ALL_LESSONS: Lesson[] = UNITS.flatMap((u) => u.lessons);

export function getLesson(id: string): Lesson | undefined {
  return ALL_LESSONS.find((l) => l.id === id);
}

export function getUnitOfLesson(id: string): Unit | undefined {
  return UNITS.find((u) => u.lessons.some((l) => l.id === id));
}
