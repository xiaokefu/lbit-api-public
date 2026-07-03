export type LbitLanguage = "en" | "ja" | "es" | "auto";
export type CountMode = "direct" | "cumulative" | "direct_and_cumulative";

export interface AnalyzeRequest {
  text: string;
  language?: LbitLanguage;
  return_lbits?: boolean;
  return_parse?: boolean;
  count_mode?: CountMode;
}

export interface CallerLlmConfig {
  api_key: string;
  model: string;
  base_url?: string;
  provider?: "openai_compatible" | "ark" | "volcengine";
  timeout_ms?: number;
}

export interface PrerequisiteJobRequest extends AnalyzeRequest {
  /**
   * Required for public prerequisite generation.
   * The L-bit service does not use the service owner's LLM key for public API calls.
   */
  llm: CallerLlmConfig;
}

export interface ExplainRequest extends AnalyzeRequest {
  /**
   * Optional. If omitted, /api/v1/explain returns deterministic fallback text.
   */
  llm?: CallerLlmConfig;
}

export interface LbitTypeCounts {
  w: number;
  ph: number;
  s: number;
}

export interface LbitCountByType {
  direct: LbitTypeCounts;
  prerequisite: LbitTypeCounts;
  cumulative: LbitTypeCounts;
}

export interface AnalyzeResponse {
  text: string;
  language: string;
  analysis_status: string;
  cache_status?: "hit" | "miss";
  history_id?: string;
  lbit_count_by_type: LbitCountByType;
  human_lbit_summary?: unknown;
  lbits?: unknown[];
  parse?: unknown;
  [key: string]: unknown;
}

export interface PrerequisiteJob {
  job_id: string;
  status: string;
  progress: number;
  stage_label_zh?: string;
  prerequisite_summary?: unknown;
  [key: string]: unknown;
}

export interface Explanation {
  source: "llm" | "fallback";
  headline: string;
  direct_knowledge: string[];
  prerequisites: string[];
  difficulty_notes: string[];
  note?: string;
}

export interface SentenceKnowledgeClientOptions {
  apiKey: string;
  baseUrl?: string;
  fetchImpl?: typeof fetch;
}

export class SentenceKnowledgeApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(status: number, body: unknown) {
    super(`Sentence Knowledge Parser API request failed with status ${status}`);
    this.name = "SentenceKnowledgeApiError";
    this.status = status;
    this.body = body;
  }
}

export class SentenceKnowledgeClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly fetchImpl: typeof fetch;

  constructor(options: SentenceKnowledgeClientOptions) {
    this.apiKey = options.apiKey;
    this.baseUrl = options.baseUrl?.replace(/\/$/u, "") ?? "https://lbit.bczabcd.cn";
    this.fetchImpl = options.fetchImpl ?? fetch;
  }

  analyze(input: AnalyzeRequest): Promise<AnalyzeResponse> {
    return this.request<AnalyzeResponse>("/api/v1/analyze", {
      method: "POST",
      body: JSON.stringify(input)
    });
  }

  explain(input: ExplainRequest): Promise<Explanation> {
    return this.request<Explanation>("/api/v1/explain", {
      method: "POST",
      body: JSON.stringify(input)
    });
  }

  createPrerequisiteJob(input: PrerequisiteJobRequest): Promise<PrerequisiteJob> {
    return this.request<PrerequisiteJob>("/api/v1/prerequisite-lbits/jobs", {
      method: "POST",
      body: JSON.stringify(input)
    });
  }

  getPrerequisiteJob(jobId: string): Promise<PrerequisiteJob> {
    return this.request<PrerequisiteJob>(`/api/v1/prerequisite-lbits/jobs/${encodeURIComponent(jobId)}`, {
      method: "GET"
    });
  }

  async waitForPrerequisiteJob(jobId: string, options: { intervalMs?: number; timeoutMs?: number } = {}): Promise<PrerequisiteJob> {
    const intervalMs = options.intervalMs ?? 1000;
    const timeoutMs = options.timeoutMs ?? 60_000;
    const startedAt = Date.now();
    while (true) {
      const job = await this.getPrerequisiteJob(jobId);
      if (job.status === "completed" || job.status === "failed") return job;
      if (Date.now() - startedAt > timeoutMs) {
        throw new Error(`Timed out waiting for prerequisite job ${jobId}`);
      }
      await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }
  }

  private async request<T>(path: string, init: RequestInit): Promise<T> {
    const response = await this.fetchImpl(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
        ...(init.headers ?? {})
      }
    });
    const text = await response.text();
    const body = text ? JSON.parse(text) as unknown : null;
    if (!response.ok) throw new SentenceKnowledgeApiError(response.status, body);
    return body as T;
  }
}

export const LanguageAnalysisClient = SentenceKnowledgeClient;
export const LanguageAnalysisApiError = SentenceKnowledgeApiError;
export const LbitClient = SentenceKnowledgeClient;
export const LbitApiError = SentenceKnowledgeApiError;
export type LanguageAnalysisClientOptions = SentenceKnowledgeClientOptions;
export type LbitClientOptions = SentenceKnowledgeClientOptions;
