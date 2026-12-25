"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Loader2, AlertCircle, ArrowLeft, FileText } from "lucide-react";

interface Workload {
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
}

interface ReportData {
    workloads: Workload[];
}

function SharedReportContent() {
    const params = useParams<{ id: string }>();
    const reportId = params.id;

    const [report, setReport] = useState<ReportData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchReport() {
            try {
                const response = await fetch(`/api/reports/${reportId}`);
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || "Report not found.");
                }

                setReport(data.report.report_data);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to load report."
                );
            } finally {
                setLoading(false);
            }
        }

        if (reportId) fetchReport();
    }, [reportId]);

    if (loading) {
        return (
            <main className="container py-5 text-center">
                <Loader2 size={32} className="spin-animation mb-3" />
                <p>Loading shared report...</p>
            </main>
        );
    }

    if (error || !report) {
        return (
            <main className="container py-5 text-center">
                <AlertCircle size={40} className="text-danger mb-3" />
                <h2>Report unavailable</h2>
                <p className="text-secondary">
                    {error || "This report could not be found."}
                </p>
                <Link href="/" className="btn btn-primary mt-3">
                    Back to TokenWise
                </Link>
            </main>
        );
    }

    return (
        <main className="container py-5">
            <Link href="/" className="btn btn-outline-secondary btn-sm mb-4">
                <ArrowLeft size={16} className="me-2" />
                TokenWise Home
            </Link>

            <div className="mb-4">
                <div className="d-flex align-items-center gap-2 mb-2">
                    <FileText size={22} />
                    <span className="text-secondary">Shared cost analysis</span>
                </div>

                <h1 className="fw-bold">LLM Workload Report</h1>
                <p className="text-secondary">
                    A shared overview of the workloads analyzed with TokenWise.
                </p>
            </div>

            <div className="card border-secondary bg-dark text-white">
                <div className="card-body p-4">
                    <h5 className="mb-3">Workload Details</h5>

                    <div className="table-responsive">
                        <table className="table table-dark table-hover align-middle">
                            <thead>
                                <tr>
                                    <th>Provider</th>
                                    <th>Model</th>
                                    <th>Requests</th>
                                    <th>Input Tokens</th>
                                    <th>Output Tokens</th>
                                    <th>Task</th>
                                </tr>
                            </thead>

                            <tbody>
                                {report.workloads.map((workload) => (
                                    <tr key={workload.id}>
                                        <td>{workload.provider}</td>
                                        <td>{workload.model}</td>
                                        <td>{workload.requests.toLocaleString()}</td>
                                        <td>{workload.inputTokens.toLocaleString()}</td>
                                        <td>{workload.outputTokens.toLocaleString()}</td>
                                        <td>{workload.task}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <p className="text-secondary small mt-3 mb-0">
                        This public report contains workload information only.
                        Personal contact details are not included.
                    </p>
                </div>
            </div>
        </main>
    );
}

export default function SharedReportPage() {
    return (
        <Suspense
            fallback={
                <main className="container py-5 text-center">
                    <Loader2 size={32} className="spin-animation mb-3" />
                    <p>Loading shared report...</p>
                </main>
            }
        >
            <SharedReportContent />
        </Suspense>
    );
}