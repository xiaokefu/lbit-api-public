import { SentenceKnowledgeClient } from "../dist/index.js";

const apiKey = process.env.SENTENCE_KNOWLEDGE_API_KEY || process.env.LANGUAGE_ANALYSIS_API_KEY || process.env.LBIT_API_KEY;
if (!apiKey) {
  console.error("Set SENTENCE_KNOWLEDGE_API_KEY first.");
  process.exit(1);
}

const client = new SentenceKnowledgeClient({ apiKey });

const result = await client.analyze({
  text: "How good the goal is!",
  language: "en",
  return_lbits: true,
  return_parse: true
});

console.log(JSON.stringify({
  status: result.analysis_status,
  counts: result.lbit_count_by_type,
  cache: result.cache_status
}, null, 2));
