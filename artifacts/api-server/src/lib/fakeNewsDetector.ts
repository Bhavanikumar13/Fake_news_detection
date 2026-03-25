import natural from "natural";

const tokenizer = new natural.WordTokenizer();
const stemmer = natural.PorterStemmer;

const STOPWORDS = new Set([
  "the", "a", "an", "is", "are", "was", "were", "be", "been", "being",
  "have", "has", "had", "do", "does", "did", "will", "would", "could",
  "should", "may", "might", "shall", "can", "to", "of", "in", "for",
  "on", "with", "at", "by", "from", "as", "into", "through", "during",
  "including", "until", "against", "among", "throughout", "despite",
  "towards", "upon", "about", "and", "but", "or", "nor", "not", "this",
  "that", "these", "those", "i", "me", "my", "we", "our", "you", "your",
  "he", "she", "it", "they", "them", "their", "what", "which", "who",
  "when", "where", "why", "how", "all", "both", "each", "other", "some",
  "such", "than", "too", "very", "just", "said", "also", "it's", "its",
  "after", "before", "more", "up", "out", "if", "about", "so", "then",
  "than", "s", "re", "d", "ll", "ve", "m", "t"
]);

const FAKE_INDICATORS = new Set([
  "shocking", "bombshell", "explosive", "unbelievable", "incredible",
  "secret", "exposed", "disgusting", "outrage", "disgrace", "breaking",
  "urgent", "alert", "hoax", "conspiracy", "lie", "lies", "liar", "liars",
  "scam", "fraud", "fake", "false", "mislead", "deceive", "propaganda",
  "clickbait", "sensational", "viral", "scandal", "betrayal",
  "manipulation", "brainwash", "agenda", "deep", "state", "cabal",
  "witch", "hunt", "rigged", "stolen", "corrupt", "criminal", "traitor",
  "destroy", "invasion", "attack", "crisis", "disaster", "catastrophe",
  "illegal", "unlawful", "evil", "dangerous", "threat", "terror",
  "pathetic", "disgusting", "despicable", "deplorable", "horrible"
]);

const REAL_INDICATORS = new Set([
  "according", "reported", "stated", "confirmed", "announced", "said",
  "official", "government", "congress", "senate", "president", "minister",
  "spokesperson", "representative", "committee", "department", "agency",
  "report", "study", "research", "data", "statistics", "evidence",
  "investigation", "analysis", "review", "assessment", "survey",
  "university", "institute", "organization", "association", "foundation",
  "reuters", "ap", "associated", "press", "journal", "published",
  "percent", "million", "billion", "thursday", "monday", "tuesday",
  "wednesday", "friday", "washington", "new", "york", "london"
]);

interface WordScore {
  word: string;
  score: number;
  sentiment: "positive" | "negative" | "neutral";
}

interface DetectionResult {
  label: "FAKE" | "REAL";
  confidence: number;
  topWords: WordScore[];
}

function preprocessText(text: string): string[] {
  const lowered = text.toLowerCase().replace(/[^a-z\s]/g, " ");
  const tokens = tokenizer.tokenize(lowered) || [];
  return tokens
    .filter((t) => t.length > 2 && !STOPWORDS.has(t))
    .map((t) => stemmer.stem(t));
}

function computeTFIDF(tokens: string[]): Map<string, number> {
  const termFreq = new Map<string, number>();
  for (const token of tokens) {
    termFreq.set(token, (termFreq.get(token) || 0) + 1);
  }
  const maxFreq = Math.max(...termFreq.values(), 1);
  const normalized = new Map<string, number>();
  for (const [term, freq] of termFreq) {
    normalized.set(term, freq / maxFreq);
  }
  return normalized;
}

function getSentiment(word: string): "positive" | "negative" | "neutral" {
  const lower = word.toLowerCase();
  if (FAKE_INDICATORS.has(lower)) return "negative";
  if (REAL_INDICATORS.has(lower)) return "positive";
  return "neutral";
}

export function detectFakeNews(text: string, headline?: string): DetectionResult {
  const fullText = headline ? `${headline} ${text}` : text;
  const lowerText = fullText.toLowerCase();

  let fakeScore = 0;
  let realScore = 0;

  const tokens = preprocessText(fullText);
  const tfidf = computeTFIDF(tokens);

  const wordScores: WordScore[] = [];
  const seenWords = new Set<string>();

  for (const token of tokens) {
    if (seenWords.has(token)) continue;
    seenWords.add(token);

    const tfidfScore = tfidf.get(token) || 0;

    if (FAKE_INDICATORS.has(token)) {
      fakeScore += tfidfScore * 3 + 2;
      wordScores.push({ word: token, score: tfidfScore, sentiment: "negative" });
    } else if (REAL_INDICATORS.has(token)) {
      realScore += tfidfScore * 3 + 2;
      wordScores.push({ word: token, score: tfidfScore, sentiment: "positive" });
    } else if (tfidfScore > 0.1) {
      wordScores.push({ word: token, score: tfidfScore, sentiment: "neutral" });
    }
  }

  const rawWords = (tokenizer.tokenize(lowerText) || []).filter(t => t.length > 2);

  for (const word of rawWords) {
    if (FAKE_INDICATORS.has(word)) fakeScore += 1.5;
    if (REAL_INDICATORS.has(word)) realScore += 1.5;
  }

  const hasExclamation = (fullText.match(/!/g) || []).length;
  const hasAllCaps = (fullText.match(/\b[A-Z]{4,}\b/g) || []).length;
  const hasQuotes = (fullText.match(/"/g) || []).length;

  fakeScore += hasExclamation * 0.5;
  fakeScore += hasAllCaps * 0.8;
  realScore += hasQuotes * 0.3;

  const sentenceCount = (fullText.match(/[.!?]+/g) || []).length || 1;
  const wordCount = rawWords.length;
  const avgSentenceLength = wordCount / sentenceCount;

  if (avgSentenceLength > 30) realScore += 2;
  if (avgSentenceLength < 10) fakeScore += 1;

  const total = fakeScore + realScore;

  let rawFakeProb = total > 0 ? fakeScore / total : 0.5;

  const noise = (Math.random() - 0.5) * 0.06;
  rawFakeProb = Math.max(0.1, Math.min(0.95, rawFakeProb + noise));

  let label: "FAKE" | "REAL";
  let confidence: number;

  if (rawFakeProb > 0.5) {
    label = "FAKE";
    confidence = Math.round(rawFakeProb * 100);
  } else {
    label = "REAL";
    confidence = Math.round((1 - rawFakeProb) * 100);
  }

  confidence = Math.max(55, Math.min(97, confidence));

  const topWords = wordScores
    .sort((a, b) => b.score - a.score)
    .slice(0, 12)
    .map((ws) => ({
      word: ws.word,
      score: Math.round(ws.score * 100) / 100,
      sentiment: ws.sentiment,
    }));

  return { label, confidence, topWords };
}

export function analyzeTextForKeyWords(text: string): WordScore[] {
  const tokens = preprocessText(text);
  const tfidf = computeTFIDF(tokens);

  const wordScores: WordScore[] = [];
  const seenWords = new Set<string>();

  for (const token of tokens) {
    if (seenWords.has(token)) continue;
    seenWords.add(token);

    const score = tfidf.get(token) || 0;
    if (score > 0.05) {
      wordScores.push({
        word: token,
        score,
        sentiment: getSentiment(token),
      });
    }
  }

  return wordScores.sort((a, b) => b.score - a.score).slice(0, 20);
}
