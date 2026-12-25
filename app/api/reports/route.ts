
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

const reportSchema = z.object({
    workloads: z.array(
        z.object({
            id: z.string().min(1).max(100),
            provider: z.string().min(1).max(100),
            model: z.string().min(1).max(150),
            requests: z.number().finite().nonnegative().max(1_000_000_000),
            inputTokens: z.number().finite().nonnegative().max(1_000_000_000),
            outputTokens: z.number().finite().nonnegative().max(1_000_000_000),
            task: z.string().min(1).max(150),
            quality: z.string().min(1).max(50),
            caching: z.number().finite().min(0).max(100),
            batch: z.number().finite().min(0).max(100)
        }).strict()
    ).min(1).max(50)
}).strict();

export async function POST(request: Request) {
    try {
        // Restrict incoming request size.
        const contentLength = Number(
            request.headers.get("content-length") || 0
        );

        if (contentLength > 100 * 1024) {
            return NextResponse.json(
                { error: "Report data is too large." },
                { status: 413 }
            );
        }

        const body = await request.json();
        const parsed = reportSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                { error: "Invalid report data." },
                { status: 400 }
            );
        }

        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const secretKey = process.env.SUPABASE_SECRET_KEY;
        const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

        if (!supabaseUrl || !secretKey || !siteUrl) {
            return NextResponse.json(
                { error: "Server configuration error." },
                { status: 500 }
            );
        }

        const supabase = createClient(
            supabaseUrl,
            secretKey
        );

        // Identify client IP.
        const forwardedFor = request.headers.get("x-forwarded-for");
        const realIp = request.headers.get("x-real-ip");

        const clientIp =
            forwardedFor?.split(",")[0]?.trim() ||
            realIp?.trim() ||
            "unknown";

        // Hash IP for privacy.
        const ipBuffer = await crypto.subtle.digest(
            "SHA-256",
            new TextEncoder().encode(clientIp)
        );

        const ipHash = Array.from(
            new Uint8Array(ipBuffer)
        )
            .map((byte) => byte.toString(16).padStart(2, "0"))
            .join("");

        // Allow up to 10 report creations per IP per minute.
        const { data: allowed, error: rateLimitError } =
            await supabase.rpc("check_lead_rate_limit", {
                p_key: `report:${ipHash}`,
                p_limit: 10
            });

        if (rateLimitError) {
            console.error(
                "Report rate limit error:",
                rateLimitError.message
            );

            return NextResponse.json(
                { error: "Unable to process request. Please try again." },
                { status: 503 }
            );
        }

        if (allowed !== true) {
            return NextResponse.json(
                {
                    error: "Too many reports created. Please try again in a minute."
                },
                {
                    status: 429,
                    headers: {
                        "Retry-After": "60"
                    }
                }
            );
        }

        // Store workload data only.
        const { data, error } = await supabase
            .from("shareable_reports")
            .insert({
                report_data: {
                    workloads: parsed.data.workloads
                }
            })
            .select("id, created_at")
            .single();

        if (error) {
            console.error(
                "Report storage error:",
                error.message
            );

            return NextResponse.json(
                { error: "Unable to create shareable report." },
                { status: 500 }
            );
        }

        // Use configured application URL, not the request Host header.
        const origin = new URL(siteUrl).origin;

        return NextResponse.json(
            {
                message: "Report created successfully.",
                reportId: data.id,
                shareUrl: `${origin}/report/${data.id}`,
                createdAt: data.created_at
            },
            { status: 201 }
        );

    } catch (error) {
        console.error("Report API error:", error);

        return NextResponse.json(
            { error: "Invalid request." },
            { status: 400 }
        );
    }
}
