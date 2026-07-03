import { SentenceKnowledgeClient } from "../dist/index.js";

const client = new SentenceKnowledgeClient({
  apiKey: process.env.SENTENCE_KNOWLEDGE_API_KEY || process.env.LANGUAGE_ANALYSIS_API_KEY || process.env.LBIT_API_KEY
});

const job = await client.createPrerequisiteJob({
  text: "How good the goal is!",
  language: "en",
  return_lbits: true,
  return_parse: true,
  llm: {
    provider: "openai_compatible",
    base_url: process.env.LBIT_CALLER_LLM_BASE_URL || "https://ark.cn-beijing.volces.com/api/v3",
    model: process.env.LBIT_CALLER_LLM_MODEL,
    api_key: process.env.LBIT_CALLER_LLM_API_KEY
  }
});

const completed = await client.waitForPrerequisiteJob(job.job_id, {
  timeoutMs: 90_000
});

console.log(JSON.stringify(completed.prerequisite_summary, null, 2));
