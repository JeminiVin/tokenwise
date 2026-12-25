
export type QualityTier = "economy" | "balanced" | "premium";

export type ModelPrice = {
    id: string;
    provider: string;
    input: number;
    output: number;
    cachedInput?: number;
    cacheWrite?: number;
    batchDiscount: number;
    qualityTier: QualityTier;
    source: string;
};

export const MODEL_PRICES: ModelPrice[] = [
    // OpenAI — USD per million tokens
    {
        id: "gpt-4o",
        provider: "OpenAI",
        input: 2.50,
        output: 10.00,
        cachedInput: 1.25,
        batchDiscount: 0.50,
        qualityTier: "premium",
        source: "https://developers.openai.com/api/docs/models/gpt-4o"
    },
    {
        id: "gpt-6-luna",
        provider: "OpenAI",
        input: 0.10,
        output: 0.50,
        cachedInput: 0.01,
        cacheWrite: 0.125,
        batchDiscount: 0.50,
        qualityTier: "economy",
        source: "https://developers.openai.com/api/docs/pricing"
    },
    {
        id: "gpt-6.1-terra",
        provider: "OpenAI",
        input: 1,
        output: 5,
        cachedInput: 0.05,
        cacheWrite: 1.25,
        batchDiscount: 0.50,
        qualityTier: "balanced",
        source: "https://developers.openai.com/api/docs/pricing"
    },
    {
        id: "gpt-6.2-sol",
        provider: "OpenAI",
        input: 2,
        output: 10,
        cachedInput: 0.10,
        cacheWrite: 2.50,
        batchDiscount: 0.50,
        qualityTier: "premium",
        source: "https://developers.openai.com/api/docs/pricing"
    },

    // Anthropic
    {
        id: "claude-fable-5-2",
        provider: "Anthropic",
        input: 8,
        output: 40,
        cachedInput: 0.20,
        cacheWrite: 10,
        batchDiscount: 0.50,
        qualityTier: "premium",
        source: "https://platform.claude.com/docs/en/about-claude/pricing"
    },
    {
        id: "claude-opus-5-6",
        provider: "Anthropic",
        input: 4,
        output: 20,
        cachedInput: 0.20,
        cacheWrite: 5,
        batchDiscount: 0.50,
        qualityTier: "balanced",
        source: "https://platform.claude.com/docs/en/about-claude/pricing"
    },
    {
        id: "claude-haiku-5-5",
        provider: "Anthropic",
        input: 0.10,
        output: 0.50,
        cachedInput: 0.01,
        cacheWrite: 0.125,
        batchDiscount: 0.50,
        qualityTier: "economy",
        source: "https://platform.claude.com/docs/en/about-claude/pricing"
    },

    // Google Gemini
    {
        id: "gemini-3.1-pro-preview",
        provider: "Google Gemini",
        input: 3.60,
        output: 21.60,
        cachedInput: 0.36,
        batchDiscount: 0.50,
        qualityTier: "premium",
        source: "https://ai.google.dev/gemini-api/docs/pricing"
    },
    {
        id: "gemini-3-flash-preview",
        provider: "Google Gemini",
        input: 0.90,
        output: 5.40,
        batchDiscount: 0.50,
        qualityTier: "balanced",
        source: "https://ai.google.dev/gemini-api/docs/pricing"
    },
    {
        id: "gemini-3.1-flash-lite",
        provider: "Google Gemini",
        input: 0.45,
        output: 2.70,
        cachedInput: 0.045,
        batchDiscount: 0.50,
        qualityTier: "economy",
        source: "https://ai.google.dev/gemini-api/docs/pricing"
    },

    // Mistral
    {
        id: "mistral-large-4",
        provider: "Mistral",
        input: 0.70,
        output: 2.10,
        cachedInput: 0.07,
        batchDiscount: 0,
        qualityTier: "premium",
        source: "https://docs.mistral.ai/inference/pricing"
    },
    {
        id: "mistral-small-4",
        provider: "Mistral",
        input: 0.15,
        output: 0.60,
        batchDiscount: 0,
        qualityTier: "balanced",
        source: "https://docs.mistral.ai/inference/pricing"
    },
    {
        id: "ministral-3-3b",
        provider: "Mistral",
        input: 0.10,
        output: 0.10,
        batchDiscount: 0,
        qualityTier: "economy",
        source: "https://docs.mistral.ai/inference/pricing"
    },

    // DeepSeek
    {
        id: "deepseek-flash",
        provider: "DeepSeek",
        input: 0.15,
        output: 0.60,
        cachedInput: 0.003,
        batchDiscount: 0,
        qualityTier: "economy",
        source: "https://api-docs.deepseek.com/quick_start/pricing/"
    },
    {
        id: "deepseek-v4-pro",
        provider: "DeepSeek",
        input: 0.66,
        output: 1.98,
        cachedInput: 0.022,
        batchDiscount: 0,
        qualityTier: "premium",
        source: "https://api-docs.deepseek.com/quick_start/pricing/"
    },

    // Groq
    {
        id: "openai/gpt-oss-120b",
        provider: "Groq",
        input: 0.33,
        output: 0.71,
        cachedInput: 0.17,
        batchDiscount: 0,
        qualityTier: "balanced",
        source: "https://console.groq.com/docs/models"
    },
    {
        id: "llama-3.2-3b-preview",
        provider: "Groq",
        input: 0.06,
        output: 0.06,
        batchDiscount: 0,
        qualityTier: "economy",
        source: "https://console.groq.com/docs/model/llama-3.2-3b-preview"
    }
];

export type WorkloadInput = {
    id: string;
    provider: string;
    model: string;
    requests: number;
    inputTokens: number;
    outputTokens: number;
    task: string;
    quality: string;
    caching: number;
    batch: number;
};

export type ModelRecommendation = {
    model: string;
    provider: string;
    estimatedCost: number;
    estimatedSavings: number;
    qualityTier: QualityTier;
    source: string;
};

export type WorkloadResult = {
    id: string;
    model: string;
    provider: string;
    currentCost: number;
    cacheSavings: number;
    batchSavings: number;
    optimizedCost: number;
    committedSavings: number;
    meterlineCost: number;
    priced: boolean;
    source?: string;
    recommendations: ModelRecommendation[];
};

const clamp = (value: number, min = 0, max = 100) =>
    Math.min(max, Math.max(min, Number(value) || 0));

function getRequiredTier(quality: string): QualityTier {
    const value = quality.toLowerCase();

    if (/frontier|premium|best|highest|maximum/.test(value)) {
        return "premium";
    }

    if (/good enough|basic|economy|cheapest|low cost/.test(value)) {
        return "economy";
    }

    return "balanced";
}

function getCostBreakdown(
    workload: WorkloadInput,
    price: ModelPrice
) {
    const requests = Math.max(0, Number(workload.requests) || 0);
    const inputTokens = Math.max(0, Number(workload.inputTokens) || 0);
    const outputTokens = Math.max(0, Number(workload.outputTokens) || 0);

    const inputTotal = requests * inputTokens;
    const outputTotal = requests * outputTokens;

    const currentInputCost =
        (inputTotal * price.input) / 1_000_000;

    const currentOutputCost =
        (outputTotal * price.output) / 1_000_000;

    const currentCost = currentInputCost + currentOutputCost;

    const repeatedShare = clamp(workload.caching) / 100;
    const batchShare = clamp(workload.batch) / 100;

    const repeatedTokens = inputTotal * repeatedShare;

    // GPT-4o prompt caching requires at least
    // 1,024 repeated prefix tokens per request.
    const minimumCachePrefixTokens =
        price.provider === "OpenAI" &&
        price.id.toLowerCase() === "gpt-4o"
            ? 1024
            : 0;

    const eligibleForCaching =
        inputTokens * repeatedShare >= minimumCachePrefixTokens;

    const eligibleRepeatedTokens =
        eligibleForCaching ? repeatedTokens : 0;

    // Assumption: one initial cache write for a shared prefix.
    // Remaining repeated tokens are treated as cache hits.
    const writeTokens =
        requests > 0
            ? Math.min(
                eligibleRepeatedTokens,
                inputTokens * repeatedShare
            )
            : 0;

    const hitTokens = Math.max(
        0,
        eligibleRepeatedTokens - writeTokens
    );

    const cacheSavings =
        price.cachedInput !== undefined
            ? Math.max(
                0,
                (
                    eligibleRepeatedTokens * price.input -
                    writeTokens * (price.cacheWrite ?? price.input) -
                    hitTokens * price.cachedInput
                ) / 1_000_000
            )
            : 0;

    const afterCache = Math.max(
        0,
        currentCost - cacheSavings
    );

    const batchSavings =
        afterCache * price.batchDiscount * batchShare;

    const optimizedCost = Math.max(
        0,
        afterCache - batchSavings
    );

    return {
        currentCost,
        cacheSavings,
        batchSavings,
        optimizedCost
    };
}

function getRecommendations(
    workload: WorkloadInput,
    currentPrice: ModelPrice
): ModelRecommendation[] {
    const requiredTier = getRequiredTier(workload.quality);

    const tierRank: Record<QualityTier, number> = {
        economy: 1,
        balanced: 2,
        premium: 3
    };

    const currentEstimate = getCostBreakdown(
        workload,
        currentPrice
    );

    return MODEL_PRICES
        .filter((price) => {
            const isCurrentModel =
                price.id.toLowerCase() ===
                    workload.model.trim().toLowerCase() &&
                price.provider === workload.provider;

            const meetsQuality =
                tierRank[price.qualityTier] >=
                tierRank[requiredTier];

            return !isCurrentModel && meetsQuality;
        })
        .map((price) => {
            const estimate = getCostBreakdown(workload, price);

            const estimatedSavings =
                currentEstimate.optimizedCost -
                estimate.optimizedCost;

            return {
                model: price.id,
                provider: price.provider,
                estimatedCost: estimate.optimizedCost,
                estimatedSavings: Math.max(0, estimatedSavings),
                qualityTier: price.qualityTier,
                source: price.source
            };
        })
        .filter((item) => item.estimatedSavings > 0.000001)
        .sort((a, b) => a.estimatedCost - b.estimatedCost)
        .slice(0, 3);
}

export function calculateWorkload(
    workload: WorkloadInput
): WorkloadResult {
    const price = MODEL_PRICES.find(
        (item) =>
            item.provider === workload.provider &&
            item.id.toLowerCase() ===
                workload.model.trim().toLowerCase()
    );

    const emptyResult: WorkloadResult = {
        id: workload.id,
        model: workload.model,
        provider: workload.provider,
        currentCost: 0,
        cacheSavings: 0,
        batchSavings: 0,
        optimizedCost: 0,
        committedSavings: 0,
        meterlineCost: 0,
        priced: false,
        recommendations: []
    };

    if (!price) return emptyResult;

    const breakdown = getCostBreakdown(workload, price);

    // Separate illustrative committed-capacity scenario.
    // This is not included in standard optimization savings.
    const committedSavings = breakdown.optimizedCost * 0.20;

    const meterlineCost =
        breakdown.optimizedCost - committedSavings;

    return {
        id: workload.id,
        model: workload.model,
        provider: workload.provider,
        ...breakdown,
        committedSavings,
        meterlineCost,
        priced: true,
        source: price.source,
        recommendations: getRecommendations(workload, price)
    };
}

export function calculateTotals(workloads: WorkloadInput[]) {
    const results = workloads.map(calculateWorkload);

    const priced = results.filter(
        (result) => result.priced
    );

    const sum = (
        key:
            | "currentCost"
            | "cacheSavings"
            | "batchSavings"
            | "optimizedCost"
            | "committedSavings"
            | "meterlineCost"
    ) =>
        priced.reduce(
            (total, result) => total + result[key],
            0
        );

    const currentSpend = sum("currentCost");
    const optimizedSpend = sum("optimizedCost");
    const meterlineSpend = sum("meterlineCost");

    const totalSavings = currentSpend - optimizedSpend;

    return {
        results,
        currentSpend,
        optimizedSpend,
        meterlineSpend,
        cacheSavings: sum("cacheSavings"),
        batchSavings: sum("batchSavings"),
        committedSavings: sum("committedSavings"),
        totalSavings,
        annualSavings: totalSavings * 12,
        pricedCount: priced.length,
        unpricedCount: results.length - priced.length
    };
}
