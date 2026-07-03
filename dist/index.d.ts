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
export declare class SentenceKnowledgeApiError extends Error {
    readonly status: number;
    readonly body: unknown;
    constructor(status: number, body: unknown);
}
export declare class SentenceKnowledgeClient {
    private readonly apiKey;
    private readonly baseUrl;
    private readonly fetchImpl;
    constructor(options: SentenceKnowledgeClientOptions);
    analyze(input: AnalyzeRequest): Promise<AnalyzeResponse>;
    explain(input: ExplainRequest): Promise<Explanation>;
    createPrerequisiteJob(input: PrerequisiteJobRequest): Promise<PrerequisiteJob>;
    getPrerequisiteJob(jobId: string): Promise<PrerequisiteJob>;
    waitForPrerequisiteJob(jobId: string, options?: {
        intervalMs?: number;
        timeoutMs?: number;
    }): Promise<PrerequisiteJob>;
    private request;
}
export declare const LanguageAnalysisClient: typeof SentenceKnowledgeClient;
export declare const LanguageAnalysisApiError: typeof SentenceKnowledgeApiError;
export declare const LbitClient: typeof SentenceKnowledgeClient;
export declare const LbitApiError: typeof SentenceKnowledgeApiError;
export type LanguageAnalysisClientOptions = SentenceKnowledgeClientOptions;
export type LbitClientOptions = SentenceKnowledgeClientOptions;
