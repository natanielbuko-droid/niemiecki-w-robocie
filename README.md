# 🦺 Niemiecki w robocie

Aplikacja webowa do nauki niemieckiego (w stylu Duolingo) dla Polaków pracujących w **transporcie** (kierowcy C+E, spedycja, magazyn) i na **budowie**. Od zera do poziomu A1–A2+, na prawdziwych sytuacjach z rampy, trasy, kontroli BAG i placu budowy – z uwzględnieniem **regionalizmów** (Moin / Servus / Tach, Brötchen / Semmel / Schrippe…).

## 📱 Na telefonie (iPhone i Android)

**[▶ Otwórz aplikację](https://natanielbuko-droid.github.io/niemiecki-w-robocie/)** albo zeskanuj kod aparatem telefonu:

<img src=".github/qr-telefon.png" alt="Kod QR do aplikacji" width="180">

Żeby mieć ikonę na ekranie i lekcje bez internetu:

| iPhone (Safari) | Android (Chrome) |
| --- | --- |
| 1. Otwórz link w **Safari** | 1. Otwórz link w **Chrome** |
| 2. Stuknij **Udostępnij** (kwadrat ze strzałką) | 2. Stuknij **Zainstaluj** w podpowiedzi w aplikacji albo **⋮ → Dodaj do ekranu głównego** |
| 3. Wybierz **„Do ekranu początkowego”** → **Dodaj** | |

Przy pierwszym otwarciu aplikacja pobiera do pamięci telefonu ok. 5 MB (razem z nagraniami lektora) – potem działa bez zasięgu. Postępy zapisują się na telefonie; aplikacja z ekranu początkowego ma osobne postępy niż strona otwarta w Safari.

## Szybki start

```bash
npm install
npm run dev
```

Otwórz <http://localhost:3000>. Nie trzeba żadnych kluczy API ani bazy danych – postępy zapisują się w `localStorage`, a lektor korzysta z wbudowanego w przeglądarkę Web Speech API.

## Wersja na Windows (.exe)

Gotowe pliki są w zakładce [Releases](https://github.com/natanielbuko-droid/niemiecki-w-robocie/releases):

- `NiemieckiWRobocie-…-portable.exe` – jeden plik, uruchamiasz bez instalacji,
- `NiemieckiWRobocie-…-instalator.exe` – instalator ze skrótem na pulpicie.

Pliki nie są podpisane certyfikatem, więc Windows SmartScreen może pokazać ostrzeżenie: **Więcej informacji → Uruchom mimo to**.

Samodzielne zbudowanie .exe:

```bash
npm run dist:win     # statyczny eksport Next.js + electron-builder → dist-desktop/
npm run desktop      # podgląd wersji desktopowej bez pakowania
```

## Wersja na telefon – jak to działa

Strona to statyczny eksport Next.js na GitHub Pages, budowany automatycznie przy każdym pushu do `main` (`.github/workflows/pages.yml`) i wypychany na gałąź `gh-pages`. Ręcznie: zakładka **Actions → Wersja na telefon → Run workflow**.

- `npm run build:pages` – eksport z `BASE_PATH=/niemiecki-w-robocie` + generowanie `out/sw.js` (`scripts/build-sw.mjs`),
- `public/manifest.webmanifest` + ikony w `public/icons/` (generator: `python scripts/make-pwa-icons.py`),
- service worker zapisuje całą aplikację i nagrania w pamięci telefonu; strony pobiera najpierw z sieci (świeża wersja), a bez zasięgu z pamięci,
- na iPhonie aplikacja działa na pełnym ekranie pod paskiem stanu (`black-translucent`), odstępy pod notchem dają klasy `min-h-app`, `top-safe`, `safe-bottom`.

GitHub Pages serwuje gałąź `gh-pages` (**Settings → Pages → Source: Deploy from a branch → gh-pages / root**).

## Co jest w środku

- **Ciemny i jasny motyw** – domyślnie ciemny; przełącznik w menu bocznym i w Profilu. Kolory obu motywów są w `src/app/globals.css`.
- **Układ na komputer i telefon** – na szerokim ekranie menu boczne i panel postępów, na telefonie pasek na dole.
- **Onboarding** – wybór ścieżki (Transport / Budowlanka / Mix), regionu pracy (Północ, Bawaria, NRW, Wschód, całe Niemcy) i dziennego celu XP.
- **Mapa lekcji** – 4 jednostki × 4 lekcje (16 lekcji, ponad 170 zadań). Kolejność jednostek zależy od wybranej branży; jednostka z „obcej” branży jest oznaczona jako dodatkowa.
  1. Pierwszy dzień na robocie – powitania, przedstawianie się, liczby, godziny, pytanie o drogę
  2. Na rampie i w trasie – CMR, załadunek, czas pracy kierowcy, awaria na autostradzie
  3. Plac budowy i narzędzia – narzędzia, BHP, polecenia majstra, materiały, wymiary
  4. Gramatyka w praktyce i sytuacje kryzysowe – czasowniki modalne, kontrola BAG/Polizei, zgłaszanie usterek (Perfekt), zakupy na przerwie
- **6 typów zadań** – wybór/tłumaczenie z podpowiedziami słówek, słuchanie (TTS), układanie zdań z kafelków, dopasowywanie par, rodzajniki der/die/das, uzupełnianie luk.
- **Karty „Uwaga na region!”** – 16 kart z wariantami dla Północy, Bawarii, NRW, Wschodu, Austrii i Szwajcarii; wariant z regionu użytkownika jest wyróżniony, a słowa w zadaniach (np. `{{gruss}}`) dopasowują się do regionu.
- **Mini-ściągi gramatyczne** przed lekcją i w jej trakcie (ikona żarówki) – po polsku, bez żargonu.
- **Grywalizacja** – 5 serc (−1 za błąd, +1 co 30 min, pełne odnowienie przez powtórkę „Napraw błędy”), XP, cel dzienny, passa dni.
- **Słowniczek branżowy** – ~200 słówek z podziałem na branże, kolorami rodzajników (niebieski = der, czerwony = die, zielony = das), liczbą mnogą i wariantami regionalnymi + atlas regionalizmów.
- **Lektor** – ponad 500 wbudowanych nagrań naturalnym niemieckim głosem neuronowym (Piper, głos „Thorsten”), działa offline i bez instalowania głosów w systemie; przycisk 🐢 „żółw” = tempo 0.8x. Dla fraz bez nagrania zapasowo używany jest głos `de-DE` z Web Speech API.

## Struktura

```
src/
  app/                    # trasy: / (mapa), /start, /lekcja/[id], /slowniczek, /profil
  components/             # UI: mapa, odtwarzacz lekcji, zadania, karty, słowniczek
  data/
    curriculum.ts         # baza lekcji (4 jednostki, 16 lekcji)
    vocabulary.ts         # słowniczek branżowy
    regions.ts            # regiony, słowa regionalne {{token}}, karty „Uwaga na region!”
    glossary.ts           # podpowiedzi słówek w zdaniach
    types.ts
  lib/
    store.ts              # Zustand + persist (serca, XP, passa, postępy, błędy)
    storage.ts            # warstwa zapisu – tu podmieniasz localStorage na bazę danych
    speech.ts             # Web Speech API (de-DE, 0.8x)
    path.ts               # kolejność jednostek i odblokowywanie lekcji
```

### Dodawanie treści

Lekcje to zwykłe obiekty w `src/data/curriculum.ts` budowane pomocnikami `mc`, `tr`, `listen`, `wb`, `match`, `art`, `fill` i `region`. Słowo zależne od regionu zapisz jako `{{klucz}}` i dodaj warianty do `REGIONAL_LEXICON` w `regions.ts`.

### Nagrania lektora

Nagrania leżą w `public/audio/` (nazwa pliku = hash tekstu, lista w `src/data/audio-manifest.json`). Po dodaniu lub zmianie zdań w kursie wygeneruj brakujące nagrania:

```bash
# jednorazowo: środowisko z Piper TTS i głos (CC0, ~110 MB)
python -m venv .tts/venv
.tts/venv/Scripts/python -m pip install piper-tts          # Linux/macOS: .tts/venv/bin/python
curl -L -o .tts/voices/de_DE-thorsten-high.onnx      --create-dirs https://huggingface.co/rhasspy/piper-voices/resolve/main/de/de_DE/thorsten/high/de_DE-thorsten-high.onnx
curl -L -o .tts/voices/de_DE-thorsten-high.onnx.json https://huggingface.co/rhasspy/piper-voices/resolve/main/de/de_DE/thorsten/high/de_DE-thorsten-high.onnx.json

npm run audio   # zbiera frazy z kursu i nagrywa tylko brakujące (wymaga ffmpeg)
```

### Podpięcie bazy danych

`src/lib/storage.ts` eksportuje obiekt `StateStorage` używany przez Zustand. Podmień go na implementację, która czyta/zapisuje przez API (Supabase, Firebase, własny backend) – reszta aplikacji się nie zmienia.

## Stack

Next.js 16 (App Router, Turbopack) · TypeScript · Tailwind CSS 4 · Framer Motion · Lucide React · Zustand · Electron (wersja .exe) · PWA na GitHub Pages (wersja na telefon) · Piper TTS (nagrania lektora)

## Skrypty

| Komenda          | Opis                       |
| ---------------- | -------------------------- |
| `npm run dev`    | serwer deweloperski        |
| `npm run build`  | build produkcyjny          |
| `npm run build:pages` | wersja na telefon (PWA) do `out/` pod GitHub Pages |
| `npm run start`  | uruchomienie buildu        |
| `npm run lint`   | ESLint                     |
| `npm run desktop`| wersja desktopowa (Electron) |
| `npm run dist:win` | budowa plików .exe (portable + instalator) |
| `npm run audio`  | generowanie brakujących nagrań lektora |

## Licencje

Głos lektora: [Thorsten](https://www.thorsten-voice.de/) (Thorsten Müller, CC0), model [Piper](https://github.com/rhasspy/piper-voices).
