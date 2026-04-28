const STRUCTURAL_STARTERS =
  /^(The hexagram|This hexagram|Hexagram|In the I Ching|The image|The judgment|According to|This reading|The I Ching|I Ching)/i;

// Extract a short, evocative "hook" sentence from a full AI interpretation.
// Used for share cards — mysterious enough to provoke curiosity, personal enough to resonate.
export function extractHookSentence(interpretation: string): string {
  if (!interpretation.trim()) {
    return 'The oracle sees what words cannot yet hold.';
  }

  const raw = interpretation.replace(/\n+/g, ' ');
  const sentences = raw
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 25);

  const scored = sentences.map((s) => {
    const words = s.split(/\s+/).length;
    if (words < 7 || words > 22) return { s, score: -1 };

    let score = 0;
    if (/\byou\b|\byour\b/i.test(s)) score += 3;
    if (!STRUCTURAL_STARTERS.test(s)) score += 2;
    if (
      /threshold|door|path|moment|beneath|beyond|within|shadow|light|move|still|hold|release|reveal|hidden|truth|becoming|crossing|edge|turn|shift|open|close|wait/i.test(
        s
      )
    )
      score += 1;

    return { s, score };
  });

  const best = scored
    .filter((x) => x.score >= 0)
    .sort((a, b) => b.score - a.score)[0];

  return best?.s ?? sentences[0] ?? 'The oracle speaks in the space between questions.';
}
