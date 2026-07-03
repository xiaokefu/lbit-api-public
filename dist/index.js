export class SentenceKnowledgeApiError extends Error {
    status;
    body;
    constructor(status, body) {
        super(`Sentence Knowledge Parser API request failed with status ${status}`);
        this.name = "SentenceKnowledgeApiError";
        this.status = status;
        this.body = body;
    }
}
export class SentenceKnowledgeClient {
    apiKey;
    baseUrl;
    fetchImpl;
    constructor(options) {
        this.apiKey = options.apiKey;
        this.baseUrl = options.baseUrl?.replace(/\/$/u, "") ?? "https://lbit.bczabcd.cn";
        this.fetchImpl = options.fetchImpl ?? fetch;
    }
    analyze(input) {
        return this.request("/api/v1/analyze", {
            method: "POST",
            body: JSON.stringify(input)
        });
    }
    explain(input) {
        return this.request("/api/v1/explain", {
            method: "POST",
            body: JSON.stringify(input)
        });
    }
    createPrerequisiteJob(input) {
        return this.request("/api/v1/prerequisite-lbits/jobs", {
            method: "POST",
            body: JSON.stringify(input)
        });
    }
    getPrerequisiteJob(jobId) {
        return this.request(`/api/v1/prerequisite-lbits/jobs/${encodeURIComponent(jobId)}`, {
            method: "GET"
        });
    }
    async waitForPrerequisiteJob(jobId, options = {}) {
        const intervalMs = options.intervalMs ?? 1000;
        const timeoutMs = options.timeoutMs ?? 60_000;
        const startedAt = Date.now();
        while (true) {
            const job = await this.getPrerequisiteJob(jobId);
            if (job.status === "completed" || job.status === "failed")
                return job;
            if (Date.now() - startedAt > timeoutMs) {
                throw new Error(`Timed out waiting for prerequisite job ${jobId}`);
            }
            await new Promise((resolve) => setTimeout(resolve, intervalMs));
        }
    }
    async request(path, init) {
        const response = await this.fetchImpl(`${this.baseUrl}${path}`, {
            ...init,
            headers: {
                Authorization: `Bearer ${this.apiKey}`,
                "Content-Type": "application/json",
                ...(init.headers ?? {})
            }
        });
        const text = await response.text();
        const body = text ? JSON.parse(text) : null;
        if (!response.ok)
            throw new SentenceKnowledgeApiError(response.status, body);
        return body;
    }
}
export const LanguageAnalysisClient = SentenceKnowledgeClient;
export const LanguageAnalysisApiError = SentenceKnowledgeApiError;
export const LbitClient = SentenceKnowledgeClient;
export const LbitApiError = SentenceKnowledgeApiError;
