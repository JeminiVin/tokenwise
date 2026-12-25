
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { z } from "zod";
import {
    ArrowLeft,
    Plus,
    Trash2,
    Sparkles,
    Calculator,
    Cpu,
    Save,
    RotateCcw,
    Zap,
    CheckCircle2,
    AlertCircle,
    WandSparkles
} from "lucide-react";

type Workload = {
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

const providers = [
    "OpenAI",
    "Anthropic",
    "Google Gemini",
    "Mistral",
    "DeepSeek",
    "Groq",
    "Together AI"
];

const tasks = [
    "Chat",
    "Classification / Extraction",
    "Summarisation",
    "Code Generation",
    "RAG / Q&A",
    "Agentic / Multi-step"
];

const qualityOptions = [
    { value: "frontier", label: "Must stay frontier" },
    { value: "economy", label: "Good enough is fine" },
    { value: "cheapest", label: "Cheapest that works" }
];

const workloadSchema = z.object({
    provider: z.enum([
        "OpenAI",
        "Anthropic",
        "Google Gemini",
        "Mistral",
        "DeepSeek",
        "Groq",
        "Together AI"
    ]).optional(),

    model: z.string().trim().min(1).max(120).optional(),

    requests: z.number().finite().int().min(0).max(1_000_000_000).optional(),

    inputTokens: z.number().finite().int().min(0).max(100_000_000).optional(),

    outputTokens: z.number().finite().int().min(0).max(100_000_000).optional(),

    task: z.enum([
        "Chat",
        "Classification / Extraction",
        "Summarisation",
        "Code Generation",
        "RAG / Q&A",
        "Agentic / Multi-step"
    ]).optional(),

    quality: z.enum([
        "frontier",
        "economy",
        "cheapest"
    ]).optional(),

    caching: z.number().min(0).max(100).optional(),

    batch: z.number().min(0).max(100).optional()
});

type ExtractedWorkload = z.infer<typeof workloadSchema>;

type ExtractionResult = {
    data: ExtractedWorkload;
    inferred: string[];
    detected: string[];
};

const createWorkload = (id: string): Workload => ({
    id,
    provider: "OpenAI",
    model: "",
    requests: 10000,
    inputTokens: 1000,
    outputTokens: 500,
    task: "Chat",
    quality: "economy",
    caching: 30,
    batch: 20
});

function extractNumber(value: string): number {
    const cleaned = value.replace(/,/g, "").trim().toLowerCase();
    const match = cleaned.match(/^(\d+(?:\.\d+)?)\s*(k|m|b)?$/);

    if (!match) return 0;

    const number = Number(match[1]);

    const multiplier =
        match[2] === "k" ? 1000 :
        match[2] === "m" ? 1000000 :
        match[2] === "b" ? 1000000000 : 1;

    return Math.round(number * multiplier);
}

function extractWorkloadDetails(description: string): ExtractionResult | null {
    const text = description.toLowerCase();

    const extracted: Record<string, unknown> = {};
    const inferred: string[] = [];
    const detected: string[] = [];

    // Provider and model detection
    const modelPatterns = [
        /\b(gpt-[\w.-]+)\b/i,
        /\b(claude-[\w.-]+)\b/i,
        /\b(gemini-[\w.-]+)\b/i,
        /\b(deepseek-[\w.-]+)\b/i,
        /\b(mistral-[\w.-]+)\b/i,
        /\b(llama-[\w.-]+)\b/i,
        /\b(qwen-[\w.-]+)\b/i
    ];

    let modelFound = "";

    for (const pattern of modelPatterns) {
        const match = description.match(pattern);

        if (match) {
            modelFound = match[1];
            break;
        }
    }

    if (modelFound) {
        extracted.model = modelFound;
        detected.push("Model");

        const model = modelFound.toLowerCase();

        if (model.startsWith("gpt-")) {
            extracted.provider = "OpenAI";
            inferred.push("Provider (detected from model)");
        } else if (model.startsWith("claude-")) {
            extracted.provider = "Anthropic";
            inferred.push("Provider (detected from model)");
        } else if (model.startsWith("gemini-")) {
            extracted.provider = "Google Gemini";
            inferred.push("Provider (detected from model)");
        } else if (model.startsWith("deepseek-")) {
            extracted.provider = "DeepSeek";
            inferred.push("Provider (detected from model)");
        } else if (model.startsWith("mistral-")) {
            extracted.provider = "Mistral";
            inferred.push("Provider (detected from model)");
        }
    }

    if (!extracted.provider) {
        const providerPatterns: [RegExp, string][] = [
            [/\bopenai\b/i, "OpenAI"],
            [/\banthropic\b|\bclaude\b/i, "Anthropic"],
            [/\bgoogle gemini\b|\bgemini\b/i, "Google Gemini"],
            [/\bdeepseek\b/i, "DeepSeek"],
            [/\bmistral\b/i, "Mistral"],
            [/\bgroq\b/i, "Groq"],
            [/\btogether(?:\.ai| ai)?\b/i, "Together AI"]
        ];

        for (const [pattern, provider] of providerPatterns) {
            if (pattern.test(text)) {
                extracted.provider = provider;
                detected.push("Provider");
                break;
            }
        }
    }

    // Monthly requests
    const requestPatterns = [
        /([\d,.]+\s*[kmb]?)\s*(?:requests|chats|messages|calls)\s*(?:per|a|\/)\s*month/i,
        /(?:monthly|per month)\s*(?:usage|volume)?\s*(?:of)?\s*([\d,.]+\s*[kmb]?)\s*(?:requests|chats|messages|calls)/i,
        /([\d,.]+\s*[kmb]?)\s*(?:monthly requests|monthly calls)/i
    ];

    for (const pattern of requestPatterns) {
        const match = description.match(pattern);

        if (match) {
            extracted.requests = extractNumber(match[1]);
            detected.push("Monthly requests");
            break;
        }
    }

    // Input tokens
    const inputPatterns = [
        /([\d,.]+\s*[kmb]?)\s*(?:input|prompt)\s*tokens?\s*(?:per|\/)\s*(?:request|call|message)/i,
        /([\d,.]+\s*[kmb]?)\s*(?:input|prompt)\s*tokens?/i
    ];

    for (const pattern of inputPatterns) {
        const match = description.match(pattern);

        if (match) {
            extracted.inputTokens = extractNumber(match[1]);
            detected.push("Input tokens");
            break;
        }
    }

    // Output tokens
    const outputPatterns = [
        /([\d,.]+\s*[kmb]?)\s*(?:output|completion)\s*tokens?\s*(?:per|\/)\s*(?:request|call|message)/i,
        /([\d,.]+\s*[kmb]?)\s*(?:output|completion)\s*tokens?/i
    ];

    for (const pattern of outputPatterns) {
        const match = description.match(pattern);

        if (match) {
            extracted.outputTokens = extractNumber(match[1]);
            detected.push("Output tokens");
            break;
        }
    }

    // Task identification
    if (/classification|categorization|extraction|tagging/i.test(text)) {
        extracted.task = "Classification / Extraction";
        detected.push("Task type");
    } else if (/summari[sz]/i.test(text)) {
        extracted.task = "Summarisation";
        detected.push("Task type");
    } else if (/code generation|coding assistant|code assistant/i.test(text)) {
        extracted.task = "Code Generation";
        detected.push("Task type");
    } else if (/\brag\b|question answering|knowledge base/i.test(text)) {
        extracted.task = "RAG / Q&A";
        detected.push("Task type");
    } else if (/agentic|multi.step|autonomous agent/i.test(text)) {
        extracted.task = "Agentic / Multi-step";
        detected.push("Task type");
    } else if (/chat|chatbot|support bot|customer support/i.test(text)) {
        extracted.task = "Chat";
        detected.push("Task type");
    }

    // Quality requirement
    if (/must stay frontier|frontier quality|highest quality/i.test(text)) {
        extracted.quality = "frontier";
        detected.push("Quality preference");
    } else if (/cheapest that works|lowest cost|minimum cost/i.test(text)) {
        extracted.quality = "cheapest";
        detected.push("Quality preference");
    } else if (/good enough|balanced quality|cost effective/i.test(text)) {
        extracted.quality = "economy";
        detected.push("Quality preference");
    }

    // Caching percentage
    const cachingMatch = text.match(
        /(\d+(?:\.\d+)?)\s*%\s*(?:of\s*)?(?:input\s*)?(?:tokens\s*)?(?:are\s*)?(?:repeated|cached|reusable)/i
    );

    if (cachingMatch) {
        extracted.caching = Number(cachingMatch[1]);
        detected.push("Caching percentage");
    }

    // Batch percentage
    const batchMatch = text.match(
        /(\d+(?:\.\d+)?)\s*%\s*(?:of\s*)?(?:requests|traffic)\s*(?:can|are able to|will be|is)\s*(?:be\s*)?(?:processed\s*)?(?:asynchronously|in batch)/i
    );

    if (batchMatch) {
        extracted.batch = Number(batchMatch[1]);
        detected.push("Batch percentage");
    }

    const validation = workloadSchema.safeParse(extracted);

    if (!validation.success || detected.length === 0) {
        return null;
    }

    // If a task is not explicitly mentioned, identify a conservative default.
    if (!validation.data.task) {
        validation.data.task = "Chat";
        inferred.push("Task type (defaulted to Chat)");
    }

    return {
        data: validation.data,
        inferred,
        detected
    };
}

export default function AnalyzePage() {
    const [workloads, setWorkloads] = useState<Workload[]>([
        createWorkload("workload-initial")
    ]);

    const [hydrated, setHydrated] = useState(false);

    const [aiDescription, setAiDescription] = useState("");
    const [saved, setSaved] = useState(false);

    const [intakeMessage, setIntakeMessage] = useState("");
    const [intakeError, setIntakeError] = useState(false);
    const [inferredFields, setInferredFields] = useState<string[]>([]);
    const [detectedFields, setDetectedFields] = useState<string[]>([]);
    const [reviewReady, setReviewReady] = useState(false);

    const router = useRouter();

    useEffect(() => {
        const timeout = window.setTimeout(() => {
            try {
                const stored = localStorage.getItem("tokenwise-workloads");

                if (stored) {
                    const parsed = JSON.parse(stored);

                    if (Array.isArray(parsed) && parsed.length > 0) {
                        setWorkloads(parsed);
                    }
                }
            } catch {
                console.error("Could not restore saved workload.");
            }

            setHydrated(true);
        }, 0);

        return () => window.clearTimeout(timeout);
    }, []);

    useEffect(() => {
        if (!hydrated) return;

        localStorage.setItem(
            "tokenwise-workloads",
            JSON.stringify(workloads)
        );

        const showSavedTimeout = window.setTimeout(() => {
            setSaved(true);
        }, 0);

        const hideSavedTimeout = window.setTimeout(() => {
            setSaved(false);
        }, 1800);

        return () => {
            window.clearTimeout(showSavedTimeout);
            window.clearTimeout(hideSavedTimeout);
        };
    }, [workloads, hydrated]);

    const updateWorkload = (
        id: string,
        field: keyof Workload,
        value: string | number
    ) => {
        setWorkloads((previous) =>
            previous.map((item) =>
                item.id === id ? { ...item, [field]: value } : item
            )
        );
    };

    const handleExtractWorkload = () => {
        setIntakeMessage("");
        setIntakeError(false);
        setInferredFields([]);
        setDetectedFields([]);
        setReviewReady(false);

        if (!aiDescription.trim()) {
            setIntakeError(true);
            setIntakeMessage("Please describe your AI workload first.");
            return;
        }

        if (aiDescription.trim().length < 15) {
            setIntakeError(true);
            setIntakeMessage(
                "Please provide a little more detail about your workload."
            );
            return;
        }

        const extracted = extractWorkloadDetails(aiDescription);

        if (!extracted) {
            setIntakeError(true);
            setIntakeMessage(
                "Could not identify enough workload details. Try mentioning your provider, model, monthly requests or token usage. You can also use the manual form below."
            );
            return;
        }

        setWorkloads((previous) =>
            previous.map((item, index) =>
                index === 0
                    ? { ...item, ...extracted.data }
                    : item
            )
        );

        setDetectedFields(extracted.detected);
        setInferredFields(extracted.inferred);
        setReviewReady(true);

        setIntakeMessage(
            "Workload details extracted. Review the highlighted information in the form below before continuing."
        );
    };

    const addWorkload = () => {
        setWorkloads((previous) => [
            ...previous,
            createWorkload(crypto.randomUUID())
        ]);
    };

    const removeWorkload = (id: string) => {
        if (workloads.length === 1) return;

        setWorkloads((previous) =>
            previous.filter((item) => item.id !== id)
        );
    };

    const resetWorkloads = () => {
        if (!window.confirm("Reset all workload data?")) return;

        setWorkloads([createWorkload(crypto.randomUUID())]);
        setAiDescription("");
        setIntakeMessage("");
        setInferredFields([]);
        setDetectedFields([]);
        setReviewReady(false);
        localStorage.removeItem("tokenwise-workloads");
    };

    const totalRequests = workloads.reduce(
        (sum, item) => sum + Math.max(0, item.requests),
        0
    );

    const totalInputTokens = workloads.reduce(
        (sum, item) =>
            sum + Math.max(0, item.requests) * Math.max(0, item.inputTokens),
        0
    );

    const totalOutputTokens = workloads.reduce(
        (sum, item) =>
            sum + Math.max(0, item.requests) * Math.max(0, item.outputTokens),
        0
    );

    return (
        <main className="analyzer-page">

            {/* Navbar */}
            <nav className="navbar-custom">
                <div className="container d-flex justify-content-between align-items-center">
                    <Link href="/" className="brand">
                        Token<span>Wise.</span>
                    </Link>

                    <div className="d-flex align-items-center gap-3">
                        <span className="save-indicator">
                            <Save size={14} />
                            {saved ? "Saved" : "Auto-save enabled"}
                        </span>

                        <Link href="/" className="back-link">
                            <ArrowLeft size={16} />
                            Home
                        </Link>
                    </div>
                </div>
            </nav>

            <div className="container analyzer-container">

                {/* Heading */}
                <div className="analyzer-heading">
                    <div className="section-label">
                        COST INTELLIGENCE / WORKLOAD
                    </div>

                    <h1>
                        Analyze Your{" "}
                        <span className="gradient-text">
                            AI Workload.
                        </span>
                    </h1>

                    <p>
                        Tell us how your application uses LLM APIs.
                        We&apos;ll help identify opportunities to optimize your spending.
                    </p>
                </div>

                {/* Smart Intake */}
                <section className="intake-box mb-4">

                    <div className="d-flex align-items-center gap-3 mb-3">
                        <div className="ai-icon">
                            <Sparkles size={21} />
                        </div>

                        <div>
                            <h5 className="mb-1">
                                Describe your workload
                            </h5>

                            <small className="muted">
                                Describe your AI infrastructure in plain English.
                            </small>
                        </div>

                        <span className="coming-soon ms-auto">
                            SMART INTAKE
                        </span>
                    </div>

                    <textarea
                        className="form-control custom-input"
                        rows={4}
                        placeholder="Example: We run a customer support chatbot using GPT-4o, handling 40,000 requests per month with 2,000 input tokens and 500 output tokens per request. Around 30% of input tokens are repeated and 20% of traffic can be processed asynchronously."
                        value={aiDescription}
                        onChange={(event) => {
                            setAiDescription(event.target.value);
                            setIntakeMessage("");
                            setReviewReady(false);
                        }}
                        maxLength={4000}
                    />

                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mt-2">
                        <small className="muted">
                            {aiDescription.length}/4000 characters
                        </small>

                        <button
                            type="button"
                            className="ai-action-btn"
                            disabled={!aiDescription.trim()}
                            onClick={handleExtractWorkload}
                        >
                            <WandSparkles size={15} />
                            Extract Workload
                        </button>
                    </div>

                    {intakeMessage && (
                        <div
                            className={`mt-3 ${
                                intakeError
                                    ? "text-danger"
                                    : "text-success"
                            }`}
                            role="status"
                        >
                            <div className="d-flex align-items-start gap-2">
                                {intakeError ? (
                                    <AlertCircle size={17} />
                                ) : (
                                    <CheckCircle2 size={17} />
                                )}
                                <small>{intakeMessage}</small>
                            </div>
                        </div>
                    )}

                    {reviewReady && (
                        <div className="mt-3 p-3 rounded border border-secondary">

                            <h6 className="mb-3">
                                <CheckCircle2
                                    size={17}
                                    className="text-success me-2"
                                />
                                Extraction Review
                            </h6>

                            <p className="muted small mb-2">
                                Detected information:
                            </p>

                            <div className="d-flex flex-wrap gap-2 mb-3">
                                {detectedFields.map((field) => (
                                    <span
                                        key={field}
                                        className="badge bg-success"
                                    >
                                        {field}
                                    </span>
                                ))}
                            </div>

                            {inferredFields.length > 0 ? (
                                <>
                                    <p className="muted small mb-2">
                                        Inferred information — please verify:
                                    </p>

                                    <div className="d-flex flex-wrap gap-2">
                                        {inferredFields.map((field) => (
                                            <span
                                                key={field}
                                                className="badge bg-warning text-dark"
                                            >
                                                {field}
                                            </span>
                                        ))}
                                    </div>
                                </>
                            ) : (
                                <small className="text-success">
                                    No inferred fields were required.
                                </small>
                            )}

                            <p className="muted small mt-3 mb-0">
                                Review and edit the workload fields below.
                                The extracted information is not submitted automatically.
                            </p>
                        </div>
                    )}

                    <small className="muted d-block mt-3">
                        Smart Intake uses local rule-based parsing. No external AI API or API key is required.
                    </small>

                </section>

                {/* Summary Cards */}
                <div className="row g-3 mb-4">

                    <div className="col-md-4">
                        <div className="summary-card">
                            <div className="summary-icon">
                                <Cpu size={19} />
                            </div>
                            <small>Total Workloads</small>
                            <h3>{workloads.length}</h3>
                        </div>
                    </div>

                    <div className="col-md-4">
                        <div className="summary-card">
                            <div className="summary-icon">
                                <Zap size={19} />
                            </div>
                            <small>Monthly Requests</small>
                            <h3>
                                {totalRequests.toLocaleString("en-US")}
                            </h3>
                        </div>
                    </div>

                    <div className="col-md-4">
                        <div className="summary-card">
                            <div className="summary-icon">
                                <Calculator size={19} />
                            </div>
                            <small>Monthly Tokens</small>
                            <h3>
                                {(
                                    (totalInputTokens + totalOutputTokens) /
                                    1000000
                                ).toFixed(2)}M
                            </h3>
                        </div>
                    </div>

                </div>

                {/* Manual Workload Configuration */}
                <section className="workload-section">

                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                        <div>
                            <div className="section-label">
                                YOUR CONFIGURATION
                            </div>

                            <h4 className="mt-2 mb-1">
                                Workload Details
                            </h4>

                            <p className="muted mb-0">
                                Configure each model and its monthly usage.
                            </p>
                        </div>

                        <button
                            type="button"
                            className="add-btn"
                            onClick={addWorkload}
                        >
                            <Plus size={17} />
                            Add Workload
                        </button>
                    </div>

                    {workloads.map((item, index) => (
                        <div
                            className="workload-card mb-4"
                            key={item.id}
                        >

                            <div className="d-flex justify-content-between align-items-center mb-4">

                                <div className="d-flex align-items-center gap-3">
                                    <div className="workload-number">
                                        {String(index + 1).padStart(2, "0")}
                                    </div>

                                    <div>
                                        <h5 className="mb-1">
                                            Workload {index + 1}
                                        </h5>

                                        <small className="muted">
                                            LLM usage configuration
                                        </small>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    className="delete-btn"
                                    title="Remove workload"
                                    disabled={workloads.length === 1}
                                    onClick={() => removeWorkload(item.id)}
                                >
                                    <Trash2 size={17} />
                                </button>

                            </div>

                            <div className="row g-3">

                                {/* Provider */}
                                <div className="col-md-6">
                                    <label className="field-label">
                                        Provider
                                    </label>

                                    <select
                                        className="form-select custom-input"
                                        value={item.provider}
                                        onChange={(event) => {
                                            updateWorkload(
                                                item.id,
                                                "provider",
                                                event.target.value
                                            );

                                            updateWorkload(
                                                item.id,
                                                "model",
                                                ""
                                            );
                                        }}
                                    >
                                        {providers.map((provider) => (
                                            <option key={provider}>
                                                {provider}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Model */}
                                <div className="col-md-6">
                                    <label className="field-label">
                                        Current Model
                                    </label>

                                    <input
                                        className="form-control custom-input"
                                        placeholder="e.g. gpt-4.1-mini"
                                        value={item.model}
                                        onChange={(event) =>
                                            updateWorkload(
                                                item.id,
                                                "model",
                                                event.target.value
                                            )
                                        }
                                    />

                                    <small className="muted">
                                        Enter the exact model ID used by your application.
                                    </small>
                                </div>

                                {/* Requests */}
                                <div className="col-md-4">
                                    <label className="field-label">
                                        Requests / Month
                                    </label>

                                    <input
                                        type="number"
                                        min="0"
                                        className="form-control custom-input"
                                        value={item.requests}
                                        onChange={(event) =>
                                            updateWorkload(
                                                item.id,
                                                "requests",
                                                Math.max(
                                                    0,
                                                    Number(event.target.value)
                                                )
                                            )
                                        }
                                    />
                                </div>

                                {/* Input Tokens */}
                                <div className="col-md-4">
                                    <label className="field-label">
                                        Input Tokens / Request
                                    </label>

                                    <input
                                        type="number"
                                        min="0"
                                        className="form-control custom-input"
                                        value={item.inputTokens}
                                        onChange={(event) =>
                                            updateWorkload(
                                                item.id,
                                                "inputTokens",
                                                Math.max(
                                                    0,
                                                    Number(event.target.value)
                                                )
                                            )
                                        }
                                    />
                                </div>

                                {/* Output Tokens */}
                                <div className="col-md-4">
                                    <label className="field-label">
                                        Output Tokens / Request
                                    </label>

                                    <input
                                        type="number"
                                        min="0"
                                        className="form-control custom-input"
                                        value={item.outputTokens}
                                        onChange={(event) =>
                                            updateWorkload(
                                                item.id,
                                                "outputTokens",
                                                Math.max(
                                                    0,
                                                    Number(event.target.value)
                                                )
                                            )
                                        }
                                    />
                                </div>

                                {/* Task */}
                                <div className="col-md-6">
                                    <label className="field-label">
                                        Task Type
                                    </label>

                                    <select
                                        className="form-select custom-input"
                                        value={item.task}
                                        onChange={(event) =>
                                            updateWorkload(
                                                item.id,
                                                "task",
                                                event.target.value
                                            )
                                        }
                                    >
                                        {tasks.map((task) => (
                                            <option key={task}>
                                                {task}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Quality */}
                                <div className="col-md-6">
                                    <label className="field-label">
                                        Quality Requirement
                                    </label>

                                    <select
                                        className="form-select custom-input"
                                        value={item.quality}
                                        onChange={(event) =>
                                            updateWorkload(
                                                item.id,
                                                "quality",
                                                event.target.value
                                            )
                                        }
                                    >
                                        {qualityOptions.map((option) => (
                                            <option
                                                key={option.value}
                                                value={option.value}
                                            >
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Caching */}
                                <div className="col-md-6">
                                    <div className="range-heading">
                                        <label className="field-label mb-0">
                                            Repeated Prefix / Caching
                                        </label>

                                        <strong>{item.caching}%</strong>
                                    </div>

                                    <input
                                        type="range"
                                        className="form-range custom-range"
                                        min="0"
                                        max="100"
                                        value={item.caching}
                                        onChange={(event) =>
                                            updateWorkload(
                                                item.id,
                                                "caching",
                                                Number(event.target.value)
                                            )
                                        }
                                    />

                                    <small className="muted">
                                        Share of input tokens that repeat across requests.
                                    </small>
                                </div>

                                {/* Batch */}
                                <div className="col-md-6">
                                    <div className="range-heading">
                                        <label className="field-label mb-0">
                                            Batch Eligible Traffic
                                        </label>

                                        <strong>{item.batch}%</strong>
                                    </div>

                                    <input
                                        type="range"
                                        className="form-range custom-range"
                                        min="0"
                                        max="100"
                                        value={item.batch}
                                        onChange={(event) =>
                                            updateWorkload(
                                                item.id,
                                                "batch",
                                                Number(event.target.value)
                                            )
                                        }
                                    />

                                    <small className="muted">
                                        Share of requests that can wait up to 24 hours.
                                    </small>
                                </div>

                            </div>
                        </div>
                    ))}

                    {/* Footer Actions */}
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">

                        <button
                            type="button"
                            className="reset-btn"
                            onClick={resetWorkloads}
                        >
                            <RotateCcw size={15} />
                            Reset Form
                        </button>

                        <button
                            type="button"
                            className="calculate-btn"
                            onClick={() => {
                                if (
                                    workloads.some(
                                        (item) => !item.model.trim()
                                    )
                                ) {
                                    alert(
                                        "Please enter a model name for every workload."
                                    );
                                    return;
                                }

                                localStorage.setItem(
                                    "tokenwise-workloads",
                                    JSON.stringify(workloads)
                                );

                                router.push("/results");
                            }}
                        >
                            Continue to Analysis
                            <ArrowLeft
                                className="rotate-arrow"
                                size={17}
                            />
                        </button>

                    </div>

                </section>
            </div>
        </main>
    );
}
