import type { Metadata } from "next";
import { createClient } from "@supabase/supabase-js";
import { calculateTotals, type WorkloadInput } from "@/lib/cost-engine";

type Props = {
    children: React.ReactNode;
    params: Promise<{ id: string }>;
};

export async function generateMetadata({
    params
}: Props): Promise<Metadata> {
    const { id } = await params;

    const baseUrl =
        process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

    let title = "Shared AI Cost Report | TokenWise";
    let description =
        "Explore an AI workload cost analysis and optimization report created with TokenWise.";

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

                title = `AI Cost Report: $${totals.annualSavings.toFixed(2)} Potential Annual Savings | TokenWise`;

                description =
                    `Explore this AI workload analysis covering ${workloads.length} workload(s), with estimated annual savings of $${totals.annualSavings.toFixed(2)}.`;
            }
        }
    } catch {
        // Keep generic metadata if report lookup fails.
    }

    const imageUrl = `${baseUrl}/report/${id}/opengraph-image`;

    return {
        title,
        description,
        openGraph: {
            title,
            description,
            type: "website",
            url: `${baseUrl}/report/${id}`,
            siteName: "TokenWise",
            images: [
                {
                    url: imageUrl,
                    width: 1200,
                    height: 630,
                    alt: "TokenWise AI Cost Report"
                }
            ]
        },
        twitter: {
            card: "summary_large_image",
            title,
            description,
            images: [imageUrl]
        }
    };
}

export default function ReportLayout({ children }: Props) {
    return children;
}