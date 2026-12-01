/**
 * Słowniczek branżowy. Każde słówko jest przypięte do lekcji – po jej ukończeniu
 * trafia do zakładki „Słowniczek”.
 */
import type { Gender, RegionalVariant, Sector, VocabEntry } from "./types";

type Opts = { plural?: string; variants?: RegionalVariant[]; note?: string };

const n = (lesson: string, sector: Sector, gender: Gender, de: string, pl: string, o: Opts = {}): VocabEntry => ({
  lesson,
  sector,
  gender,
  de,
  pl,
  ...o,
});

/** wyrażenie / czasownik bez rodzajnika */
const p = (lesson: string, sector: Sector, de: string, pl: string, o: Opts = {}): VocabEntry => ({
  lesson,
  sector,
  de,
  pl,
  ...o,
});

const A: Sector = "allgemein";
const T: Sector = "transport";
const B: Sector = "bau";

export const VOCABULARY: VocabEntry[] = [
  // ---- u1-l1 Powitania
  p("u1-l1", A, "Hallo", "cześć / dzień dobry", {
    variants: [
      { region: "nord", word: "Moin" },
      { region: "sued", word: "Servus / Grüß Gott" },
      { region: "west", word: "Tach" },
      { region: "at", word: "Servus / Griaß di" },
      { region: "ch", word: "Grüezi / Hoi" },
    ],
  }),
  p("u1-l1", A, "Guten Morgen", "dzień dobry (rano)"),
  p("u1-l1", A, "Guten Abend", "dobry wieczór"),
  p("u1-l1", A, "Tschüss", "cześć (na pożegnanie)", {
    variants: [
      { region: "sued", word: "Servus / Pfiat di" },
      { region: "west", word: "Tschö" },
      { region: "at", word: "Baba" },
      { region: "ch", word: "Uf Widerluege" },
    ],
  }),
  p("u1-l1", A, "Auf Wiedersehen", "do widzenia"),
  p("u1-l1", A, "Danke", "dziękuję"),
  p("u1-l1", A, "Bitte", "proszę"),
  p("u1-l1", A, "Wie geht's?", "jak leci?"),
  p("u1-l1", A, "Ich heiße …", "nazywam się …"),
  p("u1-l1", A, "Bis morgen!", "do jutra!"),

  // ---- u1-l2 Kim jesteś
  n("u1-l2", T, "der", "Fahrer", "kierowca", { plural: "die Fahrer" }),
  n("u1-l2", B, "der", "Maurer", "murarz", { plural: "die Maurer" }),
  n("u1-l2", T, "der", "Lagerist", "magazynier", { plural: "die Lageristen" }),
  n("u1-l2", B, "der", "Elektriker", "elektryk", { plural: "die Elektriker" }),
  n("u1-l2", A, "der", "Kollege", "kolega z pracy", { plural: "die Kollegen" }),
  p("u1-l2", A, "Ich komme aus Polen.", "pochodzę z Polski"),
  p("u1-l2", A, "Ich spreche ein bisschen Deutsch.", "mówię trochę po niemiecku"),
  p("u1-l2", A, "Ich verstehe nicht.", "nie rozumiem"),
  p("u1-l2", A, "Können Sie das bitte wiederholen?", "czy może Pan to powtórzyć?"),
  p("u1-l2", A, "wohnen", "mieszkać"),
  p("u1-l2", A, "arbeiten", "pracować"),

  // ---- u1-l3 Liczby, godziny
  n("u1-l3", A, "die", "Uhr", "zegar / godzina (przy podawaniu czasu)"),
  n("u1-l3", A, "die", "Stunde", "godzina (czas trwania)", { plural: "die Stunden" }),
  n("u1-l3", A, "die", "Minute", "minuta", { plural: "die Minuten" }),
  p("u1-l3", A, "halb sieben", "wpół do siódmej (6:30)"),
  p("u1-l3", A, "Viertel nach sechs", "kwadrans po szóstej (6:15)", {
    variants: [
      { region: "sued", word: "viertel sieben" },
      { region: "ost", word: "viertel sieben" },
      { region: "at", word: "viertel sieben" },
    ],
  }),
  n("u1-l3", A, "der", "Montag", "poniedziałek"),
  n("u1-l3", A, "der", "Freitag", "piątek"),
  n("u1-l3", A, "der", "Samstag", "sobota", {
    variants: [
      { region: "nord", word: "der Sonnabend" },
      { region: "ost", word: "der Sonnabend" },
    ],
  }),
  n("u1-l3", A, "der", "Sonntag", "niedziela"),
  p("u1-l3", A, "frei haben", "mieć wolne"),

  // ---- u1-l4 Gdzie jest
  n("u1-l4", A, "das", "Büro", "biuro", { plural: "die Büros" }),
  n("u1-l4", A, "die", "Halle", "hala", { plural: "die Hallen" }),
  n("u1-l4", A, "der", "Pausenraum", "pokój socjalny", { plural: "die Pausenräume" }),
  n("u1-l4", A, "die", "Toilette", "toaleta", { plural: "die Toiletten" }),
  n("u1-l4", A, "die", "Anmeldung", "rejestracja / zgłoszenie"),
  n("u1-l4", A, "der", "Chef", "szef", { plural: "die Chefs" }),
  p("u1-l4", A, "links / rechts", "w lewo / w prawo"),
  p("u1-l4", A, "geradeaus", "prosto"),
  p("u1-l4", A, "hinten / vorne", "z tyłu / z przodu"),
  p("u1-l4", A, "parken", "parkować"),

  // ---- u2-l1 Dokumenty
  n("u2-l1", T, "der", "Lieferschein", "dowód dostawy (WZ)", { plural: "die Lieferscheine" }),
  n("u2-l1", T, "der", "Frachtbrief", "list przewozowy (CMR)", { plural: "die Frachtbriefe" }),
  n("u2-l1", T, "die", "Ladung", "ładunek", { plural: "die Ladungen" }),
  n("u2-l1", T, "die", "Lieferung", "dostawa", { plural: "die Lieferungen" }),
  n("u2-l1", T, "das", "Kennzeichen", "numer rejestracyjny", { plural: "die Kennzeichen" }),
  n("u2-l1", T, "die", "Unterschrift", "podpis"),
  n("u2-l1", T, "der", "Stempel", "pieczątka"),
  n("u2-l1", T, "der", "Pförtner", "portier / wartownik"),
  n("u2-l1", T, "die", "Abholung", "odbiór (załadunek)"),
  n("u2-l1", T, "die", "Anlieferung", "dostawa (rozładunek)"),
  p("u2-l1", T, "abladen / entladen", "rozładować"),
  p("u2-l1", T, "aufladen / beladen", "załadować"),
  p("u2-l1", T, "unterschreiben", "podpisać"),

  // ---- u2-l2 Rampa
  n("u2-l2", T, "die", "Rampe", "rampa", { plural: "die Rampen" }),
  n("u2-l2", T, "das", "Tor", "brama / dok", { plural: "die Tore" }),
  n("u2-l2", T, "die", "Palette", "paleta", { plural: "die Paletten" }),
  n("u2-l2", T, "der", "Gabelstapler", "wózek widłowy", {
    plural: "die Gabelstapler",
    note: "potocznie: der Stapler",
  }),
  n("u2-l2", T, "der", "Hubwagen", "paleciak", {
    variants: [
      { region: "std", word: "der Handhubwagen" },
      { region: "nord", word: "die Ameise (elektr.)" },
      { region: "ch", word: "der Palettrolli" },
    ],
  }),
  n("u2-l2", T, "der", "Spanngurt", "pas transportowy", { plural: "die Spanngurte" }),
  n("u2-l2", T, "die", "Ladungssicherung", "zabezpieczenie ładunku"),
  n("u2-l2", T, "die", "Antirutschmatte", "mata antypoślizgowa", { plural: "die Antirutschmatten" }),
  n("u2-l2", T, "die", "Plane", "plandeka"),
  n("u2-l2", T, "die", "Tür", "drzwi", { plural: "die Türen" }),
  n("u2-l2", T, "der", "LKW", "ciężarówka", {
    plural: "die LKWs",
    variants: [
      { region: "nord", word: "der Brummi / der Laster" },
      { region: "sued", word: "der Laster" },
      { region: "ch", word: "der Lastwagen / der Camion" },
    ],
  }),
  p("u2-l2", T, "aufmachen / zumachen", "otworzyć / zamknąć"),
  p("u2-l2", T, "rückwärts fahren", "cofać, jechać tyłem"),

  // ---- u2-l3 Czas pracy
  n("u2-l3", T, "die", "Lenkzeit", "czas jazdy"),
  n("u2-l3", T, "die", "Ruhezeit", "czas odpoczynku"),
  n("u2-l3", T, "die", "Wochenruhezeit", "odpoczynek tygodniowy"),
  n("u2-l3", T, "die", "Pause", "przerwa", { plural: "die Pausen" }),
  n("u2-l3", T, "die", "Fahrerkarte", "karta kierowcy"),
  n("u2-l3", T, "der", "Fahrtenschreiber", "tachograf", { note: "też: der Tacho / der Tachograf" }),
  n("u2-l3", T, "der", "Disponent", "dyspozytor", { plural: "die Disponenten" }),
  p("u2-l3", T, "Pause machen", "zrobić przerwę"),
  p("u2-l3", T, "losfahren", "wyruszyć"),
  p("u2-l3", T, "Schaffst du es?", "dasz radę? / zdążysz?"),

  // ---- u2-l4 Awaria
  n("u2-l4", T, "die", "Panne", "awaria", { plural: "die Pannen" }),
  n("u2-l4", T, "der", "Reifen", "opona", { plural: "die Reifen" }),
  n("u2-l4", T, "das", "Warndreieck", "trójkąt ostrzegawczy"),
  n("u2-l4", T, "die", "Warnweste", "kamizelka odblaskowa"),
  n("u2-l4", T, "der", "Pannendienst", "pomoc drogowa"),
  n("u2-l4", T, "die", "Autobahn", "autostrada", { plural: "die Autobahnen" }),
  n("u2-l4", T, "der", "Rastplatz", "parking przy autostradzie (MOP)", { plural: "die Rastplätze" }),
  n("u2-l4", T, "die", "Raststätte", "MOP z restauracją i stacją"),
  n("u2-l4", T, "der", "Autohof", "duży parking dla TIR-ów przy zjeździe"),
  n("u2-l4", T, "die", "Richtung", "kierunek", { note: "Fahrtrichtung Berlin = kierunek Berlin" }),
  n("u2-l4", T, "der", "Parkplatz", "parking", { plural: "die Parkplätze" }),
  p("u2-l4", T, "geplatzt", "pęknięty (o oponie)"),

  // ---- u3-l1 Narzędzia ręczne
  n("u3-l1", B, "der", "Hammer", "młotek", { plural: "die Hämmer" }),
  n("u3-l1", B, "die", "Zange", "kombinerki / obcęgi", { plural: "die Zangen" }),
  n("u3-l1", B, "der", "Schraubendreher", "śrubokręt", {
    variants: [
      { region: "sued", word: "der Schraubenzieher" },
      { region: "west", word: "der Schraubenzieher" },
      { region: "at", word: "der Schraubenzieher" },
      { region: "ch", word: "der Schraubenzieher" },
    ],
  }),
  n("u3-l1", B, "die", "Wasserwaage", "poziomica"),
  n("u3-l1", B, "die", "Säge", "piła", { plural: "die Sägen" }),
  n("u3-l1", B, "das", "Messer", "nóż", { plural: "die Messer" }),
  n("u3-l1", B, "das", "Cuttermesser", "nożyk do tapet"),
  n("u3-l1", B, "der", "Spachtel", "szpachla", {
    variants: [
      { region: "sued", word: "die Spachtel" },
      { region: "at", word: "die Spachtel" },
    ],
  }),
  n("u3-l1", B, "die", "Kelle", "kielnia"),
  n("u3-l1", B, "die", "Schraube", "śruba / wkręt", { plural: "die Schrauben" }),
  n("u3-l1", B, "der", "Nagel", "gwóźdź", { plural: "die Nägel" }),
  p("u3-l1", B, "Gib mir mal …", "daj no …"),
  p("u3-l1", B, "brauchen", "potrzebować"),

  // ---- u3-l2 Elektronarzędzia i BHP
  n("u3-l2", B, "die", "Bohrmaschine", "wiertarka"),
  n("u3-l2", B, "der", "Akkuschrauber", "wkrętarka akumulatorowa"),
  n("u3-l2", B, "der", "Akku", "akumulator", { plural: "die Akkus" }),
  n("u3-l2", B, "die", "Flex", "szlifierka kątowa", { note: "oficjalnie: der Winkelschleifer" }),
  n("u3-l2", B, "die", "Kreissäge", "pilarka tarczowa"),
  n("u3-l2", B, "die", "Kabeltrommel", "przedłużacz bębnowy"),
  n("u3-l2", B, "der", "Helm", "kask", { plural: "die Helme" }),
  n("u3-l2", B, "die", "Schutzbrille", "okulary ochronne"),
  n("u3-l2", B, "der", "Gehörschutz", "ochronniki słuchu"),
  n("u3-l2", B, "der", "Handschuh", "rękawica", { plural: "die Handschuhe" }),
  n("u3-l2", B, "der", "Sicherheitsschuh", "but roboczy (S3)", { plural: "die Sicherheitsschuhe" }),
  n("u3-l2", B, "das", "Gerüst", "rusztowanie", { plural: "die Gerüste" }),
  n("u3-l2", B, "die", "Last", "ładunek (na dźwigu)", { note: "schwebende Last = ładunek wiszący" }),
  p("u3-l2", B, "verboten", "zabronione"),
  p("u3-l2", B, "Achtung! / Vorsicht!", "uwaga!"),

  // ---- u3-l3 Polecenia majstra
  n("u3-l3", B, "der", "Polier", "majster, brygadzista"),
  n("u3-l3", B, "der", "Bauleiter", "kierownik budowy"),
  n("u3-l3", B, "die", "Baustelle", "budowa", { plural: "die Baustellen" }),
  n("u3-l3", A, "der", "Feierabend", "fajrant, koniec pracy"),
  n("u3-l3", B, "die", "Frühstückspause", "przerwa śniadaniowa", {
    variants: [
      { region: "sued", word: "die Brotzeit / das Vesper" },
      { region: "at", word: "die Jause" },
      { region: "ch", word: "der Znüni" },
    ],
  }),
  n("u3-l3", B, "das", "Werkzeug", "narzędzia"),
  n("u3-l3", B, "der", "Zement", "cement"),
  n("u3-l3", B, "der", "Beton", "beton"),
  n("u3-l3", B, "der", "Sand", "piasek"),
  n("u3-l3", B, "der", "Kies", "żwir"),
  n("u3-l3", B, "der", "Ziegel", "cegła", { plural: "die Ziegel" }),
  n("u3-l3", B, "die", "Fliese", "płytka", { plural: "die Fliesen" }),
  n("u3-l3", B, "der", "Mörtel", "zaprawa"),
  n("u3-l3", B, "die", "Schalung", "szalunek"),
  n("u3-l3", B, "der", "Estrich", "wylewka / jastrych"),
  n("u3-l3", B, "die", "Gipskartonplatte", "płyta g-k", { note: "potocznie: Rigips" }),
  p("u3-l3", B, "anfangen", "zaczynać"),
  p("u3-l3", B, "aufräumen", "sprzątać"),
  p("u3-l3", B, "mitbringen", "przynieść ze sobą"),
  p("u3-l3", B, "fertig machen", "skończyć, dokończyć"),

  // ---- u3-l4 Wymiary
  n("u3-l4", B, "der", "Zollstock", "miarka składana", {
    variants: [
      { region: "sued", word: "der Meterstab" },
      { region: "at", word: "der Meterstab" },
      { region: "ch", word: "der Meter" },
    ],
  }),
  n("u3-l4", B, "das", "Maßband", "miara zwijana"),
  n("u3-l4", B, "der", "Meter", "metr"),
  n("u3-l4", B, "der", "Quadratmeter", "metr kwadratowy (m²)"),
  n("u3-l4", B, "der", "Kubikmeter", "metr sześcienny (m³)"),
  n("u3-l4", B, "der", "Sack", "worek", { plural: "die Säcke" }),
  n("u3-l4", B, "die", "Länge", "długość"),
  n("u3-l4", B, "die", "Breite", "szerokość"),
  n("u3-l4", B, "die", "Höhe", "wysokość"),
  n("u3-l4", B, "die", "Tiefe", "głębokość"),
  n("u3-l4", B, "das", "Gewicht", "waga, ciężar"),
  n("u3-l4", B, "die", "Wand", "ściana", { plural: "die Wände" }),
  p("u3-l4", B, "messen (miss!)", "mierzyć (zmierz!)"),
  p("u3-l4", B, "wiegen", "ważyć"),

  // ---- u4-l1 Modalne
  p("u4-l1", A, "können", "móc, umieć"),
  p("u4-l1", A, "müssen", "musieć"),
  p("u4-l1", A, "dürfen", "mieć pozwolenie"),
  p("u4-l1", A, "sollen", "mieć polecone"),
  p("u4-l1", A, "wollen / möchten", "chcieć / chciałbym"),
  p("u4-l1", A, "helfen", "pomagać"),
  p("u4-l1", A, "anrufen", "zadzwonić"),
  p("u4-l1", A, "prüfen", "sprawdzać"),

  // ---- u4-l2 Kontrola
  n("u4-l2", T, "die", "Verkehrskontrolle", "kontrola drogowa"),
  n("u4-l2", T, "der", "Führerschein", "prawo jazdy"),
  n("u4-l2", T, "der", "Fahrzeugschein", "dowód rejestracyjny"),
  n("u4-l2", T, "die", "Frachtpapiere", "dokumenty przewozowe", { note: "liczba mnoga" }),
  n("u4-l2", A, "der", "Ausweis", "dowód osobisty"),
  n("u4-l2", A, "der", "Dolmetscher", "tłumacz (ustny)"),
  n("u4-l2", T, "die", "Sicherheitsleistung", "zabezpieczenie grzywny (kaucja)"),
  n("u4-l2", T, "das", "Bußgeld", "grzywna, mandat"),
  n("u4-l2", T, "die", "Polizei", "policja"),
  n("u4-l2", T, "der", "Zoll", "służba celna"),
  p("u4-l2", T, "aussteigen", "wysiąść"),
  p("u4-l2", T, "überschreiten", "przekroczyć"),

  // ---- u4-l3 Usterka
  n("u4-l3", A, "der", "Schaden", "szkoda", { plural: "die Schäden" }),
  n("u4-l3", A, "die", "Bremse", "hamulec", { plural: "die Bremsen" }),
  n("u4-l3", A, "die", "Heizung", "ogrzewanie"),
  n("u4-l3", A, "der", "Pfosten", "słupek"),
  n("u4-l3", B, "die", "Hebebühne", "podnośnik koszowy / podest"),
  n("u4-l3", A, "der", "Notruf", "numer alarmowy (112)"),
  p("u4-l3", A, "kaputt", "zepsuty", {
    variants: [
      { region: "sued", word: "hin" },
      { region: "nord", word: "im Eimer" },
      { region: "at", word: "hin" },
    ],
  }),
  p("u4-l3", A, "funktionieren", "działać (o maszynie)"),
  p("u4-l3", A, "reparieren", "naprawiać"),
  p("u4-l3", A, "Was ist passiert?", "co się stało?"),

  // ---- u4-l4 Zakupy
  n("u4-l4", A, "das", "Brötchen", "bułka", {
    plural: "die Brötchen",
    variants: [
      { region: "sued", word: "die Semmel / das Weckle" },
      { region: "ost", word: "die Schrippe" },
      { region: "at", word: "die Semmel" },
      { region: "ch", word: "das Weggli" },
    ],
  }),
  n("u4-l4", A, "der", "Berliner", "pączek", {
    variants: [
      { region: "sued", word: "der Krapfen" },
      { region: "ost", word: "der Pfannkuchen" },
      { region: "at", word: "der Krapfen" },
    ],
  }),
  n("u4-l4", A, "die", "Frikadelle", "kotlet mielony", {
    variants: [
      { region: "ost", word: "die Bulette" },
      { region: "sued", word: "das Fleischpflanzerl" },
      { region: "at", word: "das Fleischlaberl" },
    ],
  }),
  n("u4-l4", A, "die", "Tüte", "reklamówka", {
    variants: [
      { region: "ost", word: "der Beutel" },
      { region: "at", word: "das Sackerl" },
    ],
  }),
  n("u4-l4", A, "der", "Kaffee", "kawa"),
  n("u4-l4", A, "das", "Wasser", "woda"),
  n("u4-l4", A, "die", "Currywurst", "kiełbasa curry"),
  n("u4-l4", A, "die", "Pommes", "frytki", { note: "liczba mnoga" }),
  n("u4-l4", A, "der", "Käse", "ser"),
  n("u4-l4", A, "die", "Tankstelle", "stacja benzynowa"),
  n("u4-l4", A, "die", "Säule", "dystrybutor (na stacji)"),
  p("u4-l4", A, "Ich hätte gern …", "poproszę …"),
  p("u4-l4", A, "zum Mitnehmen", "na wynos"),
  p("u4-l4", A, "bar / mit Karte", "gotówką / kartą"),
  p("u4-l4", A, "Was kostet das?", "ile to kosztuje?"),
];
