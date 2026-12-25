
import { ImageResponse } from "next/og";
import { createClient } from "@supabase/supabase-js";
import { calculateTotals, type WorkloadInput } from "@/lib/cost-engine";

export const alt = "TokenWise AI Cost Optimization Report";

export const size = {
    width: 1200,
    height: 630
};

export const contentType = "image/png";

export default async function OpenGraphImage({
    params
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;

    let annualSavings = 0;
    let workloadCount = 0;

    try {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const secretKey = process.env.SUPABASE_SECRET_KEY;

        if (supabaseUrl && secretKey) {
            const supabase = createClient(supabaseUrl, secretKey);

            const { data } = await supabase
                .from("shareable_reports")
                .select("report_data")
                .eq("id", id)
                .single();

            const workloads = data?.report_data?.workloads;

            if (Array.isArray(workloads) && workloads.length > 0) {
                const totals = calculateTotals(
                    workloads as WorkloadInput[]
                );

                annualSavings = totals.annualSavings;
                workloadCount = workloads.length;
            }
        }
    } catch {
        // Keep branded fallback image if report lookup fails.
    }

    const money = (value: number) =>
        "$" + value.toLocaleString("en-US", {
            maximumFractionDigits: 0
        });

    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    padding: "65px 75px",
                    background: "#080d19",
                    color: "#ffffff",
                    fontFamily: "Arial"
                }}
            >
                {/* Header */}
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center"
                    }}
                >
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            fontSize: 38,
                            fontWeight: 800
                        }}
                    >
                        <span>Token</span>
                        <span style={{ color: "#38bdf8" }}>Wise.</span>
                    </div>

                    <div
                        style={{
                            display: "flex",
                            fontSize: 18,
                            color: "#94a3b8",
                            border: "1px solid #334155",
                            borderRadius: 30,
                            padding: "12px 20px"
                        }}
                    >
                        AI COST INTELLIGENCE
                    </div>
                </div>

                {/* Main Content */}
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column"
                    }}
                >
                    <div
                        style={{
                            display: "flex",
                            fontSize: 25,
                            color: "#94a3b8",
                            marginBottom: 18
                        }}
                    >
                        YOUR AI WORKLOAD ANALYSIS
                    </div>

                    <div
                        style={{
                            display: "flex",
                            fontSize: 65,
                            fontWeight: 800,
                            letterSpacing: -2
                        }}
                    >
                        Optimize AI Costs.
                    </div>

                    <div
                        style={{
                            display: "flex",
                            fontSize: 65,
                            fontWeight: 800,
                            color: "#38bdf8",
                            letterSpacing: -2
                        }}
                    >
                        Spend Smarter.
                    </div>

                    <div
                        style={{
                            display: "flex",
                            marginTop: 35,
                            gap: 15,
                            alignItems: "center"
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                fontSize: 22,
                                color: "#94a3b8"
                            }}
                        >
                            Potential annual savings
                        </div>

                        <div
                            style={{
                                display: "flex",
                                fontSize: 35,
                                fontWeight: 800,
                                color: "#4ade80"
                            }}
                        >
                            {money(annualSavings)}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        color: "#64748b",
                        fontSize: 18
                    }}
                >
                    <div style={{ display: "flex" }}>
                        {workloadCount} workload(s) analyzed
                    </div>

                    <div style={{ display: "flex" }}>
                        tokenwise.ai
                    </div>
                </div>
            </div>
        ),
        size
    );
}
