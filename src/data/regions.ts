import type { Region, RegionalTip, VariantRegion } from "./types";

export const REGIONS: Record<Region, { label: string; short: string; desc: string }> = {
  nord: {
    label: "Północ",
    short: "Północ",
    desc: "Hamburg, Brema, Dolna Saksonia, Szlezwik-Holsztyn, Meklemburgia",
  },
  sued: {
    label: "Południe / Bawaria",
    short: "Bawaria",
    desc: "Bawaria, Badenia-Wirtembergia (blisko Austrii i Szwajcarii)",
  },
  west: {
    label: "Zachód / NRW",
    short: "NRW",
    desc: "Nadrenia Północna-Westfalia, Zagłębie Ruhry, Kolonia, Hesja",
  },
  ost: {
    label: "Wschód",
    short: "Wschód",
    desc: "Berlin, Brandenburgia, Saksonia, Turyngia, Saksonia-Anhalt",
  },
  alle: {
    label: "Całe Niemcy",
    short: "Standard",
    desc: "Standardowy niemiecki (Hochdeutsch) – zrozumiały wszędzie",
  },
};

export const VARIANT_LABELS: Record<VariantRegion, string> = {
  nord: "Północ",
  sued: "Bawaria / Płd.",
  west: "NRW / Zachód",
  ost: "Wschód / Berlin",
  at: "Austria",
  ch: "Szwajcaria",
  std: "Standard",
};

export const VARIANT_FLAGS: Record<VariantRegion, string> = {
  nord: "⚓",
  sued: "🥨",
  west: "🏭",
  ost: "🐻",
  at: "🇦🇹",
  ch: "🇨🇭",
  std: "🇩🇪",
};

/**
 * Słowa podmieniane w treści lekcji zależnie od regionu użytkownika.
 * W curriculum.ts piszemy np. "{{gruss}}, ich bin Marek." – a uczeń z Hamburga
 * zobaczy "Moin, ich bin Marek.", z Monachium "Servus, ich bin Marek.".
 * Wszystkie warianty w danym kluczu mają ten sam rodzajnik, żeby zdania zawsze były poprawne.
 */
export const REGIONAL_LEXICON: Record<string, Record<Region, string>> = {
  gruss: { nord: "Moin", sued: "Servus", west: "Tach", ost: "Hallo", alle: "Hallo" },
  tschuess: { nord: "Tschüss", sued: "Servus", west: "Tschö", ost: "Tschüss", alle: "Tschüss" },
  broetchenPl: {
    nord: "Brötchen",
    sued: "Semmeln",
    west: "Brötchen",
    ost: "Schrippen",
    alle: "Brötchen",
  },
  samstag: { nord: "Sonnabend", sued: "Samstag", west: "Samstag", ost: "Sonnabend", alle: "Samstag" },
  schraubendreher: {
    nord: "Schraubendreher",
    sued: "Schraubenzieher",
    west: "Schraubenzieher",
    ost: "Schraubendreher",
    alle: "Schraubendreher",
  },
  zollstock: { nord: "Zollstock", sued: "Meterstab", west: "Zollstock", ost: "Zollstock", alle: "Zollstock" },
  pause: {
    nord: "Frühstückspause",
    sued: "Brotzeit",
    west: "Frühstückspause",
    ost: "Frühstückspause",
    alle: "Frühstückspause",
  },
};

/** Podmienia {{klucz}} na wariant regionalny. */
export function resolveRegional(text: string, region: Region): string {
  return text.replace(/\{\{(\w+)\}\}/g, (m, key: string) => REGIONAL_LEXICON[key]?.[region] ?? m);
}

/** Rekurencyjnie podmienia tokeny regionalne we wszystkich napisach obiektu. */
export function resolveDeep<T>(value: T, region: Region): T {
  if (typeof value === "string") return resolveRegional(value, region) as T;
  if (Array.isArray(value)) return value.map((v) => resolveDeep(v, region)) as T;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = resolveDeep(v, region);
    return out as T;
  }
  return value;
}

/** Który wariant regionalny pasuje do regionu użytkownika. */
export function variantMatchesRegion(v: VariantRegion, region: Region): boolean {
  if (region === "alle") return v === "std";
  return v === region;
}

export const REGIONAL_TIPS: Record<string, RegionalTip> = {
  gruss: {
    id: "gruss",
    title: "„Dzień dobry” zależy od landu",
    intro:
      "Powitanie od razu zdradza, skąd ktoś jest. Wszędzie zrozumieją „Hallo” i „Guten Morgen”, ale miejscowi witają się po swojemu – warto odpowiadać tak samo.",
    variants: [
      { region: "std", word: "Hallo / Guten Tag", note: "zawsze bezpieczne" },
      { region: "nord", word: "Moin / Moin moin", note: "o każdej porze dnia, nawet wieczorem!" },
      { region: "sued", word: "Servus / Grüß Gott", note: "Servus – do kolegów, Grüß Gott – do szefa, w urzędzie" },
      { region: "west", word: "Tach / Hallo", note: "Tach = skrót od „Guten Tag”, typowe w Zagłębiu Ruhry" },
      { region: "ost", word: "Hallo / Tach", note: "w Berlinie często krótko: „Tach!”" },
      { region: "at", word: "Servus / Grüß Gott / Griaß di", note: "" },
      { region: "ch", word: "Grüezi / Hoi", note: "Grüezi – formalnie, Hoi – po koleżeńsku" },
    ],
    tip: "„Moin” na Północy mówisz też o 17:00. Nie poprawiaj nikogo, że już nie jest rano 😉",
  },
  tschuess: {
    id: "tschuess",
    title: "Jak się pożegnać?",
    intro: "Po robocie albo przy wyjeździe z rampy usłyszysz różne pożegnania.",
    variants: [
      { region: "std", word: "Tschüss / Auf Wiedersehen" },
      { region: "nord", word: "Tschüss / Tschüssi" },
      { region: "sued", word: "Servus / Pfiat di", note: "Servus działa też na pożegnanie" },
      { region: "west", word: "Tschö / Tschö mit ö", note: "Kolonia i okolice" },
      { region: "ost", word: "Tschüss / Tschü" },
      { region: "at", word: "Baba / Servus / Pfiat di" },
      { region: "ch", word: "Uf Widerluege / Tschau / Ciao" },
    ],
    tip: "„Schönen Feierabend!” (miłego fajrantu) pasuje wszędzie, gdy kończycie zmianę.",
  },
  broetchen: {
    id: "broetchen",
    title: "Bułka ma pięć nazw",
    intro:
      "Najsłynniejszy przykład niemieckich regionalizmów. W piekarni na trasie poproś o bułkę tak, jak mówią miejscowi – szybciej Cię zrozumieją.",
    variants: [
      { region: "std", word: "das Brötchen" },
      { region: "nord", word: "das Brötchen / das Rundstück", note: "Rundstück – stara nazwa w Hamburgu" },
      { region: "sued", word: "die Semmel / das Weckle", note: "Semmel – Bawaria, Weckle – Szwabia (BW)" },
      { region: "west", word: "das Brötchen" },
      { region: "ost", word: "die Schrippe", note: "Berlin i Brandenburgia" },
      { region: "at", word: "die Semmel / das Weckerl" },
      { region: "ch", word: "das Weggli / das Brötli" },
    ],
    tip: "Uwaga na rodzajnik: das Brötchen, ale die Semmel i die Schrippe.",
  },
  samstag: {
    id: "samstag",
    title: "Sobota: Samstag czy Sonnabend?",
    intro: "W grafiku pracy albo na awizacji możesz zobaczyć dwie nazwy soboty – to ten sam dzień!",
    variants: [
      { region: "std", word: "der Samstag" },
      { region: "nord", word: "der Sonnabend" },
      { region: "sued", word: "der Samstag" },
      { region: "west", word: "der Samstag" },
      { region: "ost", word: "der Sonnabend", note: "Berlin, Saksonia, Brandenburgia" },
      { region: "at", word: "der Samstag" },
      { region: "ch", word: "der Samstag" },
    ],
    tip: "Skrót „Sa” w grafiku = sobota, niezależnie od regionu.",
  },
  uhrzeit: {
    id: "uhrzeit",
    title: "Kwadrans po… czyli pułapka z godzinami",
    intro:
      "„Viertel sieben” na Wschodzie i Południu to 6:15 (kwadrans siódmej), a nie 6:45! W reszcie kraju powiedzą „Viertel nach sechs”.",
    variants: [
      { region: "std", word: "Viertel nach sechs = 6:15", note: "Viertel vor sieben = 6:45" },
      { region: "nord", word: "Viertel nach sechs = 6:15" },
      { region: "sued", word: "viertel sieben = 6:15", note: "dreiviertel sieben = 6:45" },
      { region: "west", word: "Viertel nach sechs = 6:15" },
      { region: "ost", word: "viertel sieben = 6:15", note: "dreiviertel sieben = 6:45 (Saksonia, Berlin)" },
      { region: "at", word: "viertel sieben = 6:15", note: "dreiviertel sieben = 6:45" },
      { region: "ch", word: "Viertel nach sechs = 6:15" },
    ],
    tip: "Gdy nie jesteś pewien, dopytaj cyfrowo: „Also sechs Uhr fünfzehn?” – to rozumie każdy.",
  },
  lkw: {
    id: "lkw",
    title: "Ciężarówka po niemiecku",
    intro: "W papierach zawsze „LKW”, ale na postoju i przez CB-radio usłyszysz też inne słowa.",
    variants: [
      { region: "std", word: "der LKW (Lastkraftwagen)", note: "czytaj: el-ka-we" },
      { region: "nord", word: "der Laster / der Brummi", note: "Brummi – żartobliwie, „burczący”" },
      { region: "sued", word: "der Laster / der Lastwagen" },
      { region: "west", word: "der Laster / der Brummi" },
      { region: "ost", word: "der Laster / der Brummi" },
      { region: "at", word: "der LKW / der Lastwagen" },
      { region: "ch", word: "der Lastwagen / der Camion", note: "Camion – z francuskiego" },
    ],
    tip: "Ciągnik siodłowy z naczepą to der Sattelzug, sama naczepa: der Auflieger.",
  },
  pause: {
    id: "pause",
    title: "Przerwa na jedzenie",
    intro:
      "Druga śniadaniowa przerwa na budowie to święta sprawa. Na Południu nazywa się zupełnie inaczej niż na Północy.",
    variants: [
      { region: "std", word: "die Frühstückspause" },
      { region: "nord", word: "die Frühstückspause / Kaffeepause" },
      { region: "sued", word: "die Brotzeit (Bawaria) / das Vesper (BW)" },
      { region: "west", word: "die Frühstückspause / die Butterbrotpause" },
      { region: "ost", word: "die Frühstückspause" },
      { region: "at", word: "die Jause" },
      { region: "ch", word: "der Znüni", note: "dosłownie: „o dziewiątej”" },
    ],
    tip: "Koniec pracy wszędzie to „Feierabend!”.",
  },
  schraubendreher: {
    id: "schraubendreher",
    title: "Śrubokręt – dwie nazwy",
    intro:
      "Oficjalnie (w katalogu, w Bauhausie) to Schraubendreher. Na budowie, zwłaszcza na Południu, większość mówi Schraubenzieher.",
    variants: [
      { region: "std", word: "der Schraubendreher", note: "nazwa w normach i sklepach" },
      { region: "nord", word: "der Schraubendreher" },
      { region: "sued", word: "der Schraubenzieher" },
      { region: "west", word: "der Schraubenzieher" },
      { region: "ost", word: "der Schraubendreher" },
      { region: "at", word: "der Schraubenzieher" },
      { region: "ch", word: "der Schraubenzieher" },
    ],
    tip: "Krzyżak to Kreuzschlitz, płaski – Schlitz. „Gib mir mal den Kreuzschlitz!”",
  },
  zollstock: {
    id: "zollstock",
    title: "Miarka składana",
    intro: "Drewniana miarka składana ma różne nazwy – wszystkie z rodzajnikiem der.",
    variants: [
      { region: "std", word: "der Zollstock / der Gliedermaßstab", note: "Gliedermaßstab – nazwa techniczna" },
      { region: "nord", word: "der Zollstock" },
      { region: "sued", word: "der Meterstab" },
      { region: "west", word: "der Zollstock" },
      { region: "ost", word: "der Zollstock" },
      { region: "at", word: "der Meterstab" },
      { region: "ch", word: "der Meter / der Doppelmeter" },
    ],
    tip: "Miara zwijana (taśmowa) to wszędzie das Maßband.",
  },
  spachtel: {
    id: "spachtel",
    title: "Der czy die Spachtel?",
    intro: "Rzadki przypadek, gdzie nawet rodzajnik zależy od regionu!",
    variants: [
      { region: "std", word: "der Spachtel" },
      { region: "nord", word: "der Spachtel" },
      { region: "sued", word: "die Spachtel" },
      { region: "west", word: "der Spachtel" },
      { region: "ost", word: "der Spachtel" },
      { region: "at", word: "die Spachtel" },
      { region: "ch", word: "der Spachtel" },
    ],
    tip: "Obie formy są poprawne. W testach przyjmujemy der Spachtel.",
  },
  hubwagen: {
    id: "hubwagen",
    title: "Slang z magazynu",
    intro:
      "Na rampie mało kto mówi pełną nazwą. Te słowa nie są ściśle regionalne, ale usłyszysz je w całych Niemczech.",
    variants: [
      { region: "std", word: "der Handhubwagen → der Hubwagen", note: "paleciak ręczny" },
      { region: "nord", word: "die Ameise", note: "„mrówka” – paleciak elektryczny" },
      { region: "sued", word: "der Hubi / die Ameise" },
      { region: "west", word: "die Ameise" },
      { region: "ost", word: "die Ameise" },
      { region: "at", word: "der Hubstapler / die Ameise" },
      { region: "ch", word: "der Palettrolli" },
    ],
    tip: "Gabelstapler (wózek widłowy) w skrócie to po prostu der Stapler.",
  },
  kaputt: {
    id: "kaputt",
    title: "Coś się zepsuło",
    intro: "„Kaputt” rozumie każdy. Ale przy zgłaszaniu usterki usłyszysz też potoczne odpowiedniki.",
    variants: [
      { region: "std", word: "kaputt / defekt", note: "defekt – bardziej oficjalnie" },
      { region: "nord", word: "kaputt / im Eimer", note: "im Eimer – „w wiadrze”, potocznie" },
      { region: "sued", word: "hin („Der Reifen is hin”)" },
      { region: "west", word: "kaputt / hinüber", note: "hinüber – potocznie „po nim”" },
      { region: "ost", word: "kaputt / im Eimer" },
      { region: "at", word: "hin / hinig", note: "potocznie" },
      { region: "ch", word: "kaputt / futsch" },
    ],
    tip: "Do szefa i w raporcie mów neutralnie: „… ist kaputt” albo „… funktioniert nicht”.",
  },
  krapfen: {
    id: "krapfen",
    title: "Pączek i pułapka „Pfannkuchen”",
    intro:
      "W Berlinie Pfannkuchen to pączek, a w reszcie Niemiec – naleśnik! Zamawiając w piekarni, możesz się zdziwić.",
    variants: [
      { region: "std", word: "der Berliner" },
      { region: "nord", word: "der Berliner" },
      { region: "sued", word: "der Krapfen" },
      { region: "west", word: "der Berliner / der Kreppel (Hesja)" },
      { region: "ost", word: "der Pfannkuchen", note: "Berlin, Saksonia – to pączek!" },
      { region: "at", word: "der Krapfen" },
      { region: "ch", word: "die Berliner / die Krapfen" },
    ],
  },
  frikadelle: {
    id: "frikadelle",
    title: "Kotlet mielony z budki",
    intro: "Klasyk z Imbissu i stacji benzynowej – każdy region ma swoją nazwę (i rodzajnik!).",
    variants: [
      { region: "std", word: "die Frikadelle" },
      { region: "nord", word: "die Frikadelle" },
      { region: "sued", word: "das Fleischpflanzerl (Bawaria) / das Fleischküchle (BW)" },
      { region: "west", word: "die Frikadelle" },
      { region: "ost", word: "die Bulette" },
      { region: "at", word: "das Fleischlaberl" },
      { region: "ch", word: "das Hacktätschli" },
    ],
    tip: "W Bawarii zamiast tego spróbuj Leberkässemmel – bułka z pieczenią, klasyk kierowców.",
  },
  tuete: {
    id: "tuete",
    title: "Reklamówka",
    intro: "Przy kasie padnie pytanie, czy chcesz torbę. Słowo zależy od regionu.",
    variants: [
      { region: "std", word: "die Tüte" },
      { region: "nord", word: "die Tüte" },
      { region: "sued", word: "die Tüte / das Sackerl", note: "Sackerl – blisko Austrii" },
      { region: "west", word: "die Tüte / die Plastiktüte" },
      { region: "ost", word: "der Beutel" },
      { region: "at", word: "das Sackerl" },
      { region: "ch", word: "der Sack / das Säckli" },
    ],
    tip: "Odpowiedź: „Nein danke, ich brauche keine Tüte.”",
  },
  kontrolle: {
    id: "kontrolle",
    title: "Kto Cię kontroluje w DACH?",
    intro:
      "Niemiecki urząd BAG od 2023 r. nazywa się BALM (Bundesamt für Logistik und Mobilität), ale kierowcy dalej mówią „BAG”. W Austrii i Szwajcarii kontrolują inne służby.",
    variants: [
      { region: "std", word: "BALM (dawniej BAG), Polizei, Zoll", note: "Zoll – służba celna, sprawdza też płacę minimalną" },
      { region: "nord", word: "BALM / Polizei / Zoll" },
      { region: "sued", word: "BALM / Polizei / Zoll", note: "w Bawarii częste kontrole przy granicy z AT" },
      { region: "west", word: "BALM / Polizei / Zoll" },
      { region: "ost", word: "BALM / Polizei / Zoll", note: "na A2, A4, A12 przy granicy z PL bardzo często" },
      { region: "at", word: "Polizei / ASFINAG", note: "ASFINAG – myto (GO-Box) i kontrola" },
      { region: "ch", word: "Polizei / Schwerverkehrskontrollzentrum", note: "kontrola LSVA i wagi" },
    ],
    tip: "Niezależnie kto kontroluje: spokojnie, uprzejmie, „Sie”, dokumenty przygotowane.",
  },
};
