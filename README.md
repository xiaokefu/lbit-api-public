# Language Analysis Tool

Version: `0.9.0`

Language Analysis Tool is an API for breaking a sentence into very fine-grained language knowledge points.

Given one sentence or a short text, the API can return:

- the language knowledge directly contained in the text;
- the knowledge points grouped by observation scale;
- optional prerequisite knowledge, when the caller provides their own LLM configuration;
- human-readable cards that explain what each knowledge point is.

The tool is designed for language-learning products, curriculum tools, learning analytics, content authoring, and diagnostic workflows.

This public repository contains:

- API documentation;
- OpenAPI schema;
- TypeScript client;
- Node.js examples.

It does not contain the private parser implementation, scoring logic, prompt templates, registry data, dependency generation logic, deployment files, or internal definitions.

## What It Does

The API analyzes language at three observation scales:

| Public count type | What it observes | Example |
| --- | --- | --- |
| `w_L-bit` | word-scale knowledge | `how` as a degree marker; `the` as a definite article |
| `ph_L-bit` | phrase-scale knowledge | `how good`; `the goal`; `is good` |
| `s_L-bit` | sentence-scale knowledge | `How good the goal is!` as an exclamative sentence pattern |

These three types are not merged into one score. They are counted separately because their learning weight is different.

## Example

Input:

```text
How good the goal is!
```

Example output summary:

| Object in the sentence | Type | Example knowledge point |
| --- | --- | --- |
| `How` | `w_L-bit` | `how` is used to mark degree in an exclamation |
| `good` | `w_L-bit` | adjective meaning a positive quality |
| `the` | `w_L-bit` | definite article marking a specific object |
| `the goal` | `ph_L-bit` | noun phrase used as the subject |
| `How good` | `ph_L-bit` | fronted degree phrase |
| `How good the goal is!` | `s_L-bit` | exclamative sentence pattern |

Example count shape:

```json
{
  "direct": { "w": 20, "ph": 8, "s": 3 },
  "prerequisite": { "w": 18, "ph": 10, "s": 5 },
  "cumulative": { "w": 38, "ph": 18, "s": 8 }
}
```

`cumulative.w = direct.w + prerequisite.w`, and the same rule applies separately to `ph` and `s`.

## Authentication

All `/api/v1/*` endpoints require an API key.

API keys are issued to invited users only. This repository documents API usage; it is not a public self-service account portal.

```http
Authorization: Bearer YOUR_LANGUAGE_ANALYSIS_API_KEY
```

You can also use:

```http
X-Lbit-Api-Key: YOUR_LANGUAGE_ANALYSIS_API_KEY
```

## Quick Start

```bash
curl -X POST https://lbit.bczabcd.cn/api/v1/analyze \
  -H "Authorization: Bearer YOUR_LANGUAGE_ANALYSIS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "text": "How good the goal is!",
    "language": "en",
    "return_lbits": true,
    "return_parse": true
  }'
```

## JavaScript

```ts
import { LanguageAnalysisClient } from "@bczabcd/language-analysis-tool";

const client = new LanguageAnalysisClient({
  apiKey: process.env.LANGUAGE_ANALYSIS_API_KEY!
});

const result = await client.analyze({
  text: "How good the goal is!",
  language: "en",
  return_lbits: true,
  return_parse: true
});

console.log(result.lbit_count_by_type);
```

## Optional Prerequisite Generation

Direct analysis does not require an LLM key from the caller. It returns the knowledge points directly observed in the input text.

Prerequisite generation may call an LLM. Public API users must provide their own model configuration. The service does not use the service owner's LLM key for public API calls.

### Option A: Direct-only analysis

Use only `client.analyze(...)`.

This is faster and cheaper. It does not return the generated prerequisite knowledge list.

### Option B: Full prerequisite analysis

Use `client.createPrerequisiteJob(...)` and provide `llm`.

```ts
const job = await client.createPrerequisiteJob({
  text: "How good the goal is!",
  language: "en",
  return_lbits: true,
  return_parse: true,
  llm: {
    provider: "openai_compatible",
    base_url: "https://ark.cn-beijing.volces.com/api/v3",
    model: process.env.CALLER_LLM_MODEL!,
    api_key: process.env.CALLER_LLM_API_KEY!
  }
});

const completed = await client.waitForPrerequisiteJob(job.job_id);
console.log(completed.prerequisite_summary);
```

If `llm.api_key` or `llm.model` is missing, the prerequisite job endpoint returns `LLM_CONFIG_REQUIRED`.

Caller-owned LLM keys should be sent from your backend server, not from browser-side code.

## Supported Languages

Current API language values:

```text
en, ja, es
```

## API Reference

See [docs/API.md](docs/API.md) and [openapi.yaml](openapi.yaml).
