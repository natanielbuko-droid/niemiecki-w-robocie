/**
 * Podpowiedzi słówek w zdaniach (po kliknięciu / najechaniu na słowo).
 * Łączy ręczny glosariusz słów funkcyjnych z rzeczownikami ze słowniczka.
 */
import { VOCABULARY } from "./vocabulary";

const BASE: Record<string, string> = {
  ich: "ja", du: "ty", er: "on", sie: "ona / oni", es: "ono", wir: "my", man: "się (ogólnie)",
  mir: "mi / mnie", mich: "mnie", dir: "ci / tobie", ihre: "Pana / Pani (dokumenty)", mein: "mój", meine: "moja / moje",
  bin: "jestem", bist: "jesteś", ist: "jest", sind: "są / jesteście / Pan jest",
  habe: "mam", hast: "masz", hat: "ma", haben: "mają / mamy / Pan ma",
  der: "rodzajnik m. (der)", die: "rodzajnik ż. / l.mn. (die)", das: "rodzajnik nij. (das) / to",
  den: "rodzajnik m. w bierniku", dem: "rodzajnik m./nij. w celowniku",
  ein: "jeden / jakiś", eine: "jedna / jakaś", einen: "jednego / jakiegoś",
  und: "i", oder: "czy / albo", aber: "ale", nicht: "nie", kein: "żaden", keine: "żadna",
  ja: "tak", nein: "nie", bitte: "proszę", danke: "dziękuję",
  hier: "tu", da: "tam / tu", dann: "potem", jetzt: "teraz", heute: "dziś", morgen: "jutro", gestern: "wczoraj",
  gleich: "zaraz", noch: "jeszcze", schon: "już", kurz: "krótko / na chwilę", mal: "no (luźno w poleceniu)",
  genau: "dokładnie", ganz: "całkiem", bisschen: "trochę", langsam: "wolno", langsamer: "wolniej",
  aus: "z (skądś)", nach: "do (miasta) / po", in: "w", im: "w (in dem)", an: "przy / na", am: "przy (an dem) / w (dzień)",
  auf: "na", um: "o (godzinie)", bis: "do (czasu)", mit: "z (czymś)", ohne: "bez", für: "dla / do",
  vom: "z (von dem)", von: "od / z", gegen: "w (uderzyć) / przeciw", zum: "do (zu dem)",
  wo: "gdzie", wer: "kto", was: "co", wann: "kiedy", wie: "jak", wohin: "dokąd", woher: "skąd", viel: "dużo / ile", viele: "wiele / ile (sztuk)",
  komme: "pochodzę / przychodzę", kommst: "pochodzisz", kommt: "przychodzi", kommen: "przychodzić / pochodzić",
  heiße: "nazywam się", heißt: "nazywasz się", heißen: "nazywać się",
  arbeite: "pracuję", arbeiten: "pracujemy / pracować", wohne: "mieszkam", spreche: "mówię", verstehe: "rozumiem",
  fahre: "jadę", fahren: "jechać / jedźcie", fährt: "jedzie", fahrt: "jedziecie", gefahren: "pojechał (Perfekt)",
  muss: "muszę / musi", musst: "musisz", müssen: "musimy / musieć",
  kann: "mogę / może", kannst: "możesz", können: "możemy / móc",
  darf: "wolno mi / jemu", darfst: "wolno ci", dürfen: "wolno nam / mieć pozwolenie",
  soll: "mam (polecono mi)", möchte: "chciałbym", hätte: "miałbym (hätte gern = poproszę)", gern: "chętnie",
  machen: "robić", mach: "zrób", mache: "robię", gemacht: "zrobiony (Perfekt)",
  gib: "daj", bring: "przynieś", hol: "przynieś / weź", räum: "posprzątaj", setz: "załóż / usiądź",
  warten: "czekać / proszę czekać", wartet: "czeka", stehe: "stoję", stehen: "stoją / stać",
  brauche: "potrzebuję", brauchen: "potrzebujemy / potrzebować", benutzen: "używać",
  unterschreiben: "podpisać", steigen: "wsiadać / wysiadać (aus)", zeigen: "pokazać",
  geladen: "załadowany (Perfekt)", gesichert: "zabezpieczony", werden: "zostać", funktioniert: "działa / zadziałał",
  repariert: "naprawiony", fotografiert: "sfotografowany", gefallen: "spadł (Perfekt)", passiert: "stało się",
  geplatzt: "pękł", überschritten: "przekroczony", wiegt: "waży", kostet: "kosztuje", zahlen: "płacić",
  rauchen: "palić", parken: "parkować", telefonieren: "telefonować", anrufen: "zadzwonić", prüfen: "sprawdzić",
  helfen: "pomóc", bleiben: "zostać", länger: "dłużej", fertig: "gotowy / skończony", frei: "wolny",
  kaputt: "zepsuty", leer: "pusty / rozładowany", hoch: "wysoki", lang: "długi", richtig: "prawidłowo",
  vorbei: "minął / koniec",
  links: "w lewo / po lewej", rechts: "w prawo / po prawej", geradeaus: "prosto", hinten: "z tyłu", vorne: "z przodu",
  rückwärts: "tyłem", zwei: "dwa", drei: "trzy", vier: "cztery", sechs: "sześć", sieben: "siedem", acht: "osiem",
  neun: "dziewięć", zwölf: "dwanaście", zwanzig: "dwadzieścia", vierzig: "czterdzieści", halb: "wpół do",
  viertel: "kwadrans", uhr: "godzina (o … godzinie)", stunde: "godzina", minuten: "minuty",
  guten: "dobry", tag: "dzień", abend: "wieczór", nacht: "noc",
  hallo: "cześć", moin: "cześć (Północ)", servus: "cześć (Bawaria/AT)", tach: "dzień dobry (potocznie)",
  tschüss: "cześć (pożegnanie)", tschö: "cześć (pożegnanie, NRW)",
  polen: "Polska", deutsch: "niemiecki (język)", richtung: "kierunek", kilometer: "kilometr",
  käse: "ser", kohlensäure: "gaz (w napoju)", mitnehmen: "zabrać (na wynos)", essen: "jeść",
  karte: "karta", bar: "gotówką", meter: "metr(y)", kilo: "kilo", säcke: "worki", zement: "cement",
  chef: "szef", problem: "problem", herr: "pan", leipzig: "Lipsk", hamburg: "Hamburg",
  semmeln: "bułki (Bawaria)", schrippen: "bułki (Berlin)", brötchen: "bułka / bułki",
  sonnabend: "sobota (Pn./Wsch.)", samstag: "sobota", brotzeit: "przerwa na jedzenie (Bawaria)",
  frühstückspause: "przerwa śniadaniowa", schraubenzieher: "śrubokręt (potocznie)", meterstab: "miarka (Płd.)",
  papiere: "dokumenty", allgemeine: "ogólna / rutynowa", getränke: "napoje", paletten: "palety", türen: "drzwi (l.mn.)",
  sicherheitsschuhe: "buty robocze", wiederholen: "powtórzyć", nummer: "numer", achtundvierzig: "48",
  vierundzwanzig: "24", schwebende: "wiszący", last: "ładunek", zutritt: "wstęp", verboten: "zabronione",
};

function normalize(word: string): string {
  return word
    .toLowerCase()
    .replace(/[.,!?;:„”"()–]/g, "")
    .trim();
}

const fromVocab: Record<string, string> = {};
for (const v of VOCABULARY) {
  // tylko pojedyncze słowa (rzeczowniki z rodzajnikiem lub pojedyncze czasowniki)
  if (!v.de.includes(" ")) fromVocab[normalize(v.de)] = v.gender ? `${v.gender} ${v.de} – ${v.pl}` : v.pl;
}

export function lookupHint(word: string): string | undefined {
  const w = normalize(word);
  if (!w) return undefined;
  return fromVocab[w] ?? BASE[w];
}
