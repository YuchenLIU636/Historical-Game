export const ADVICE_PUNCTUATION = /[，。！？；：、…]/u;

export function typeAdviceLine(scene, text, onCharacter, onComplete, startDelay = 0) {
  const characters = Array.from(text);
  let cursor = 0;
  let prefix = '';
  let timer;
  function reveal() {
    // Precomputed line breaks affect layout but never add a beat to speech.
    while (characters[cursor] === '\n') prefix += characters[cursor++];
    const character = characters[cursor++];
    if (character) {
      prefix += character;
      onCharacter(prefix);
    }
    if (cursor >= characters.length) {
      onComplete?.();
      return;
    }
    const ms = ADVICE_PUNCTUATION.test(character) ? 230 : 120;
    timer = scene.time.delayedCall(ms, reveal);
  }
  if (startDelay) timer = scene.time.delayedCall(startDelay, reveal);
  else reveal();

  // Return true only for a press that completed an unfinished line.
  return function finishTyping() {
    if (cursor >= characters.length) return false;
    timer?.remove(false);
    cursor = characters.length;
    onCharacter(text);
    onComplete?.();
    return true;
  };
}
