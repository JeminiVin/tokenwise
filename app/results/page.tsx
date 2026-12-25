
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    ArrowRight,
    TrendingDown,
    Wallet,
    Zap,
    Share2,
    Copy,
    ExternalLink,
    Sparkles,
    Trophy
} from "lucide-react";

import {
    calculateTotals,
    type WorkloadInput
} from "@/lib/cost-engine";

export default function ResultsPage() {
    const [workloads, setWorkloads] = useState<WorkloadInput[]>([]);
    const [loaded, setLoaded] = useState(false);

    const [lead, setLead] = useState({
        email: "",
        full_name: "",
        company: "",
        role: ""
    });

    const [leadLoading, setLeadLoading] = useState(false);
    const [leadMessage, setLeadMessage] = useState("");
    const [leadSuccess, setLeadSuccess] = useState(false);

    const [shareLoading, setShareLoading] = useState(false);
    const [shareUrl, setShareUrl] = useState("");
    const [shareMessage, setShareMessage] = useState("");

    // Load saved workloads
    useEffect(() => {
        const timeout = window.setTimeout(() => {
            try {
                const data = localStorage.getItem("tokenwise-workloads");

                if (data) {
                    const parsed: unknown = JSON.parse(data);

                    if (Array.isArray(parsed)) {
                        setWorkloads(parsed as WorkloadInput[]);
                    }
                }
            } catch {
                console.error("Unable to load workloads");
            }

            setLoaded(true);
        }, 0);

        return () => window.clearTimeout(timeout);
    }, []);

    // Generate public report
    const handleShareReport = async (): Promise<string> => {
        setShareLoading(true);
        setShareMessage("");

        try {
            const response = await fetch("/api/reports", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ workloads })
            });

            const data: {
                error?: string;
                shareUrl?: string;
            } = await response.json();

            if (!response.ok || !data.shareUrl) {
                throw new Error(
                    data.error || "Unable to generate share link."
                );
            }

            setShareUrl(data.shareUrl);
            setShareMessage("Your shareable report is ready!");

            return data.shareUrl;

        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Unable to generate report.";

            setShareMessage(message);
            throw error;

        } finally {
            setShareLoading(false);
        }
    };

    // Submit lead and send report through Resend
    const handleLeadSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        setLeadLoading(true);
        setLeadMessage("");
        setLeadSuccess(false);

        try {
            const reportLink =
                shareUrl || await handleShareReport();

            const response = await fetch("/api/leads", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    ...lead,
                    reportUrl: reportLink
                })
            });

            const data: {
                error?: string;
                message?: string;
                emailSent?: boolean;
            } = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || "Unable to submit your details."
                );
            }

            setLeadSuccess(true);

            setLeadMessage(
                data.message ||
                "Your details have been submitted successfully."
            );

            setLead({
                email: "",
                full_name: "",
                company: "",
                role: ""
            });

        } catch (error) {
            setLeadSuccess(false);

            setLeadMessage(
                error instanceof Error
                    ? error.message
                    : "Something went wrong. Please try again."
            );

        } finally {
            setLeadLoading(false);
        }
    };

    // Copy public report link
    const handleCopyShareLink = async () => {
        try {
            await navigator.clipboard.writeText(shareUrl);

            setShareMessage("Report link copied successfully!");

        } catch {
            setShareMessage(
                "Unable to copy link. Please copy it manually."
            );
        }
    };

    if (!loaded) {
        return (
            <main className="analyzer-page p-5">
                Loading analysis...
            </main>
        );
    }

    if (!workloads.length) {
        return (
            <main className="analyzer-page p-5 text-center">
                <h2>No workload found</h2>

                <Link href="/analyze" className="primary-btn mt-3">
                    Add Workload
                </Link>
            </main>
        );
    }

    const totals = calculateTotals(workloads);

    const money = (value: number) =>
        "$" +
        value.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

    const bars = [
        {
            label: "Prompt Caching",
            value: totals.cacheSavings
        },
        {
            label: "Batch Processing",
            value: totals.batchSavings
        },
        {
            label: "Committed Capacity",
            value: totals.committedSavings
        }
    ];

    const maxBar = Math.max(
        ...bars.map((bar) => bar.value),
        1
    );

    const recommendationResults = totals.results.filter(
        (result) =>
            result.priced &&
            result.recommendations.length > 0
    );

    return (
        <main className="analyzer-page min-vh-100">

            {/* Navbar */}
            <nav className="navbar-custom">
                <div className="container d-flex justify-content-between align-items-center">

                    <Link href="/" className="brand">
                        Token<span>Wise.</span>
                    </Link>

                    <Link href="/analyze" className="back-link">
                        <ArrowLeft size={16} />
                        Edit Workload
                    </Link>

                </div>
            </nav>

            <div className="container analyzer-container">

                {/* Page Heading */}
                <div className="analyzer-heading">

                    <div className="section-label">
                        COST INTELLIGENCE / REPORT
                    </div>

                    <h1>
                        Your AI Cost{" "}
                        <span className="gradient-text">
                            Analysis.
                        </span>
                    </h1>

                    <p>
                        A deterministic breakdown based on your workload
                        and the available published pricing data.
                    </p>

                </div>

                {/* Unpriced Warning */}
                {totals.unpricedCount > 0 && (
                    <div className="alert alert-warning">
                        {totals.unpricedCount} workload(s) have no matching
                        verified pricing entry. They are excluded from totals.
                        Check exact provider and model IDs.
                    </div>
                )}

                {totals.pricedCount === 0 ? (

                    <div className="workload-section text-center">

                        <h4>No matching pricing data</h4>

                        <p className="muted">
                            Enter a supported exact model ID in the analyzer.
                        </p>

                        <Link href="/analyze" className="primary-btn">
                            Edit Workloads
                        </Link>

                    </div>

                ) : (

                    <>

                        {/* Summary Cards */}
                        <div className="row g-3 mb-4 summary-grid">

                            <div className="col-md-4">
                                <div className="result-stat">

                                    <Wallet size={21} />

                                    <small>Current Monthly Spend</small>

                                    <h3>
                                        {money(totals.currentSpend)}
                                    </h3>

                                </div>
                            </div>

                            <div className="col-md-4">
                                <div className="result-stat">

                                    <TrendingDown size={21} />

                                    <small>Optimized Monthly Spend</small>

                                    <h3>
                                        {money(totals.optimizedSpend)}
                                    </h3>

                                </div>
                            </div>

                            <div className="col-md-4">
                                <div className="result-stat savings-stat">

                                    <Zap size={21} />

                                    <small>Potential Annual Savings</small>

                                    <h3>
                                        {money(totals.annualSavings)}
                                    </h3>

                                </div>
                            </div>

                        </div>

                        {/* Optimization Breakdown */}
                        <section className="workload-section mb-4">

                            <div className="section-label">
                                OPTIMIZATION BREAKDOWN
                            </div>

                            <h4 className="mt-2 mb-4">
                                Where can you save?
                            </h4>

                            {bars.map((bar) => (
                                <div className="mb-4" key={bar.label}>

                                    <div className="d-flex justify-content-between mb-2">

                                        <span>{bar.label}</span>

                                        <strong className="text-success">
                                            {money(bar.value)}
                                        </strong>

                                    </div>

                                    <div className="result-track">

                                        <div
                                            className="result-progress"
                                            style={{
                                                width: `${(bar.value / maxBar) * 100}%`
                                            }}
                                        />

                                    </div>

                                </div>
                            ))}

                            <div className="result-total mt-4">

                                <div>

                                    <small>
                                        Optimized with current provider pricing
                                    </small>

                                    <h5 className="mb-0 mt-1">
                                        {money(totals.optimizedSpend)} / month
                                    </h5>

                                </div>

                                <div className="text-end">

                                    <small>
                                        Additional Meterline discount
                                    </small>

                                    <h5 className="text-success mb-0 mt-1">
                                        {money(totals.committedSavings)}
                                    </h5>

                                </div>

                            </div>

                            <p className="muted mt-3 mb-0">
                                Meterline estimate assumes a flat 20%
                                committed-capacity discount. This is an
                                assignment assumption, not a quoted offer.
                            </p>

                        </section>

                        {/* Workload Analysis */}
                        <section className="workload-section mb-4">

                            <div className="section-label">
                                LINE-BY-LINE ANALYSIS
                            </div>

                            <h4 className="mt-2 mb-4">
                                Your Workloads
                            </h4>

                            {totals.results.map((result, index) => (

                                <div
                                    className="result-line mb-3"
                                    key={result.id}
                                >

                                    <div className="d-flex justify-content-between flex-wrap gap-2">

                                        <div>

                                            <small className="muted">
                                                WORKLOAD {index + 1}
                                            </small>

                                            <h5 className="mt-1 mb-1">
                                                {result.model}
                                            </h5>

                                            <small className="muted">
                                                {result.provider}
                                            </small>

                                        </div>

                                        <div className="text-end">

                                            {result.priced ? (

                                                <>
                                                    <small className="muted">
                                                        Current cost / month
                                                    </small>

                                                    <h5>
                                                        {money(result.currentCost)}
                                                    </h5>
                                                </>

                                            ) : (

                                                <span className="badge bg-warning text-dark">
                                                    Pricing unavailable
                                                </span>

                                            )}

                                        </div>

                                    </div>

                                    {result.priced && (

                                        <>

                                            <div className="row g-3 mt-2">

                                                <div className="col-md-4">

                                                    <small className="muted">
                                                        Caching savings
                                                    </small>

                                                    <h6 className="text-success">
                                                        {money(result.cacheSavings)}
                                                    </h6>

                                                </div>

                                                <div className="col-md-4">

                                                    <small className="muted">
                                                        Batch savings
                                                    </small>

                                                    <h6 className="text-success">
                                                        {money(result.batchSavings)}
                                                    </h6>

                                                </div>

                                                <div className="col-md-4">

                                                    <small className="muted">
                                                        Optimized cost
                                                    </small>

                                                    <h6>
                                                        {money(result.optimizedCost)}
                                                    </h6>

                                                </div>

                                            </div>

                                            {result.source && (

                                                <a
                                                    href={result.source}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="source-link"
                                                >
                                                    Verify published pricing
                                                    <ExternalLink size={13} />
                                                </a>

                                            )}

                                        </>

                                    )}

                                </div>

                            ))}

                        </section>

                        {/* Smart Model Recommendations */}
                        <section className="workload-section mb-4 recommendation-section">

                            <div className="d-flex align-items-center gap-2 mb-2">

                                <Sparkles size={20} className="text-info" />

                                <div className="section-label mb-0">
                                    SMART MODEL RECOMMENDATIONS
                                </div>

                            </div>

                            <h4 className="mt-2 mb-2">
                                Explore lower-cost alternatives
                            </h4>

                            <p className="muted mb-4">
                                Compare alternative models using estimated monthly costs
                                and savings. Validate quality and compatibility before switching.
                            </p>

                            {recommendationResults.length > 0 ? (

                                recommendationResults.map((result) => (

                                    <div
                                        key={result.id}
                                        className="recommendation-group mb-4"
                                    >

                                        <div className="recommendation-current mb-3">

                                            <div>

                                                <small className="muted">
                                                    CURRENT MODEL
                                                </small>

                                                <h6 className="mb-0 mt-1">
                                                    {result.model}
                                                </h6>

                                            </div>

                                            <span className="badge bg-secondary">
                                                {result.provider}
                                            </span>

                                        </div>

                                        <div className="row g-3">

                                            {result.recommendations.map(
                                                (recommendation, index) => {

                                                    const totalEstimatedCost =
                                                        recommendation.estimatedCost +
                                                        recommendation.estimatedSavings;

                                                    const savingsPercentage =
                                                        totalEstimatedCost > 0
                                                            ? Math.max(
                                                                0,
                                                                (recommendation.estimatedSavings /
                                                                    totalEstimatedCost) * 100
                                                            )
                                                            : 0;

                                                    return (

                                                        <div
                                                            className="col-md-6 col-xl-4"
                                                            key={
                                                                recommendation.provider +
                                                                recommendation.model
                                                            }
                                                        >

                                                            <div className="result-line recommendation-card h-100">

                                                                <div className="d-flex justify-content-between align-items-center">

                                                                    <span className="badge bg-secondary">
                                                                        {recommendation.qualityTier.toUpperCase()}
                                                                    </span>

                                                                    {index === 0 && (

                                                                        <span className="recommendation-top-pick">
                                                                            <Trophy size={14} />
                                                                            Top pick
                                                                        </span>

                                                                    )}

                                                                </div>

                                                                <h6 className="mt-3 mb-1">
                                                                    {recommendation.model}
                                                                </h6>

                                                                <small className="muted">
                                                                    {recommendation.provider}
                                                                </small>

                                                                <div className="recommendation-price mt-3">

                                                                    <small className="muted">
                                                                        Estimated monthly cost
                                                                    </small>

                                                                    <h4 className="mb-0 mt-1">
                                                                        {money(recommendation.estimatedCost)}
                                                                    </h4>

                                                                </div>

                                                                <div className="recommendation-savings mt-3">

                                                                    <div className="d-flex justify-content-between align-items-center">

                                                                        <small className="muted">
                                                                            Estimated monthly savings
                                                                        </small>

                                                                        <strong className="text-success">
                                                                            {money(recommendation.estimatedSavings)}
                                                                        </strong>

                                                                    </div>

                                                                    <div className="recommendation-progress mt-2">

                                                                        <div
                                                                            className="recommendation-progress-fill"
                                                                            style={{
                                                                                width: `${Math.min(100, savingsPercentage)}%`
                                                                            }}
                                                                        />

                                                                    </div>

                                                                    <small className="muted mt-2 d-block">
                                                                        {savingsPercentage.toFixed(1)}% estimated cost reduction
                                                                    </small>

                                                                </div>

                                                                <a
                                                                    href={recommendation.source}
                                                                    target="_blank"
                                                                    rel="noreferrer"
                                                                    className="source-link mt-3"
                                                                >
                                                                    Verify pricing
                                                                    <ExternalLink size={13} />
                                                                </a>

                                                            </div>

                                                        </div>

                                                    );

                                                }
                                            )}

                                        </div>

                                    </div>

                                ))

                            ) : (

                                <div className="text-center py-4">

                                    <Sparkles
                                        size={28}
                                        className="text-secondary mb-2"
                                    />

                                    <p className="muted mb-0">
                                        No lower-cost alternatives found for the current workload.
                                    </p>

                                </div>

                            )}

                            <p className="muted small mb-0 mt-3">
                                Recommendations are based on published pricing and heuristic
                                quality tiers. They do not guarantee equivalent model performance.
                            </p>

                        </section>

                        {/* Annual Projection */}
                        <section className="workload-section mb-4">

                            <div className="section-label">
                                ANNUAL PROJECTION
                            </div>

                            <h3 className="mt-2">
                                {money(totals.annualSavings)}
                            </h3>

                            <p className="muted mb-0">
                                Estimated annual savings from caching and
                                batch processing, assuming the same workload
                                every month. Excludes model downgrade and
                                routing savings.
                            </p>

                        </section>

                    </>

                )}

                {/* Lead Capture */}
                <section className="workload-section mb-4">

                    <div className="section-label">
                        STAY CONNECTED
                    </div>

                    <h4 className="mt-2">
                        Get your AI cost insights
                    </h4>

                    <p className="muted mb-4">
                        Submit your details to receive your AI cost report
                        directly in your inbox.
                    </p>

                    <form onSubmit={handleLeadSubmit}>

                        <div className="row g-3">

                            <div className="col-md-6">

                                <label
                                    htmlFor="lead-email"
                                    className="field-label"
                                >
                                    Email Address *
                                </label>

                                <input
                                    id="lead-email"
                                    type="email"
                                    className="form-control custom-input"
                                    placeholder="you@company.com"
                                    required
                                    maxLength={254}
                                    autoComplete="email"
                                    value={lead.email}
                                    onChange={(event) =>
                                        setLead((previous) => ({
                                            ...previous,
                                            email: event.target.value
                                        }))
                                    }
                                />

                            </div>

                            <div className="col-md-6">

                                <label
                                    htmlFor="lead-name"
                                    className="field-label"
                                >
                                    Full Name
                                </label>

                                <input
                                    id="lead-name"
                                    type="text"
                                    className="form-control custom-input"
                                    placeholder="Your name"
                                    maxLength={100}
                                    autoComplete="name"
                                    value={lead.full_name}
                                    onChange={(event) =>
                                        setLead((previous) => ({
                                            ...previous,
                                            full_name: event.target.value
                                        }))
                                    }
                                />

                            </div>

                            <div className="col-md-6">

                                <label
                                    htmlFor="lead-company"
                                    className="field-label"
                                >
                                    Company
                                </label>

                                <input
                                    id="lead-company"
                                    type="text"
                                    className="form-control custom-input"
                                    placeholder="Company name"
                                    maxLength={150}
                                    autoComplete="organization"
                                    value={lead.company}
                                    onChange={(event) =>
                                        setLead((previous) => ({
                                            ...previous,
                                            company: event.target.value
                                        }))
                                    }
                                />

                            </div>

                            <div className="col-md-6">

                                <label
                                    htmlFor="lead-role"
                                    className="field-label"
                                >
                                    Role
                                </label>

                                <input
                                    id="lead-role"
                                    type="text"
                                    className="form-control custom-input"
                                    placeholder="e.g. Developer"
                                    maxLength={100}
                                    value={lead.role}
                                    onChange={(event) =>
                                        setLead((previous) => ({
                                            ...previous,
                                            role: event.target.value
                                        }))
                                    }
                                />

                            </div>

                        </div>

                        <button
                            type="submit"
                            className="calculate-btn mt-4"
                            disabled={leadLoading || shareLoading}
                        >
                            {leadLoading
                                ? "Submitting..."
                                : "Submit Details"}
                        </button>

                        {leadMessage && (

                            <p
                                className={`mt-3 mb-0 ${
                                    leadSuccess
                                        ? "text-success"
                                        : "text-danger"
                                }`}
                                role="status"
                            >
                                {leadMessage}
                            </p>

                        )}

                    </form>

                </section>

                {/* Footer Actions */}
                <div className="d-flex justify-content-between flex-wrap gap-3">

                    <Link href="/analyze" className="reset-btn">

                        <ArrowLeft size={16} />
                        Edit Workload

                    </Link>

                    <div className="d-flex flex-wrap gap-2">

                        <button
                            type="button"
                            className="calculate-btn"
                            onClick={handleShareReport}
                            disabled={shareLoading}
                        >

                            <Share2 size={16} />

                            {shareLoading
                                ? "Generating..."
                                : "Share Report"}

                        </button>

                        <button
                            type="button"
                            className="calculate-btn"
                            onClick={() => window.print()}
                        >

                            Print / Save Report

                            <ArrowRight size={17} />

                        </button>

                    </div>

                </div>

                {/* Shareable Report Link */}
                {shareUrl && (

                    <div className="workload-section mt-3">

                        <p className="text-success mb-2">
                            {shareMessage}
                        </p>

                        <div className="d-flex flex-wrap align-items-center gap-3">

                            <a
                                href={shareUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="source-link"
                            >
                                Open Shared Report
                                <ExternalLink size={14} />
                            </a>

                            <button
                                type="button"
                                className="reset-btn"
                                onClick={handleCopyShareLink}
                            >
                                <Copy size={15} />
                                Copy Link
                            </button>

                        </div>

                    </div>

                )}

            </div>

        </main>
    );
}
