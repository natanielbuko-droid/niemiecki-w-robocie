/**
 * Zbiera WSZYSTKIE niemieckie teksty, które aplikacja może przeczytać na głos,
 * dla każdego regionu (tokeny {{…}} dają różne słowa), i zapisuje je do .tts/phrases.json.
 * Następnie scripts/generate-audio.py nagrywa brakujące pliki do public/audio/.
 *
 * Uruchomienie: npm run audio
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { UNITS } from "../src/data/curriculum";
import { REGIONAL_LEXICON, REGIONAL_TIPS, resolveDeep, resolveRegional } from "../src/data/regions";
import type { Region } from "../src/data/types";
import { isExercise } from "../src/data/types";
import { VOCABULARY } from "../src/data/vocabulary";
import { germanAfterAnswer, germanOnShow } from "../src/lib/exerciseLogic";
import { audioKey, speechText, tipSpeakText, vocabSpeakText, VOICE_TEST } from "../src/lib/spoken";
import { tokenize } from "../src/lib/utils";

const REGIONS: Region[] = ["nord", "sued", "west", "ost", "alle"];
const phrases = new Map<string, string>();

function add(text: string | null | undefined) {
  if (!text) return;
  const t = speechText(text);
  if (!t) return;
  phrases.set(audioKey(t), t);
}

for (const region of REGIONS) {
  for (const unit of resolveDeep(UNITS, region)) {
    for (const lesson of unit.lessons) {
      lesson.grammar?.examples?.forEach((e) => add(e.de));
      for (const step of lesson.steps) {
        if (!isExercise(step)) continue;
        add(germanOnShow(step));
        add(germanAfterAnswer(step));
        if (step.type === "choice" && step.sentence) add(step.sentence);
        if (step.type === "listen") add(step.audio);
        if (step.type === "wordbank") [...tokenize(step.answer), ...step.distractors].forEach(add);
        if (step.type === "match") step.pairs.forEach(([de]) => add(de));
      }
    }
  }
  add(resolveRegional(VOICE_TEST, region));
  add(REGIONAL_LEXICON.gruss[region]);
}

for (const tip of Object.values(REGIONAL_TIPS)) tip.variants.forEach((v) => add(tipSpeakText(v.word)));
for (const v of VOCABULARY) add(vocabSpeakText(v));

mkdirSync(".tts", { recursive: true });
const list = [...phrases.entries()].map(([key, text]) => ({ key, text })).sort((a, b) => a.key.localeCompare(b.key));
writeFileSync(".tts/phrases.json", JSON.stringify(list, null, 1));
console.log(`Zebrano ${list.length} fraz do nagrania → .tts/phrases.json`);
