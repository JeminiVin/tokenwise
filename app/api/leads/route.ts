
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

const leadSchema = z.object({
    email: z.string().trim().email().max(254),
    full_name: z.string().trim().max(100).optional(),
    company: z.string().trim().max(150).optional(),
    role: z.string().trim().max(100).optional(),
    reportUrl: z.string().url().max(2048)
});

function escapeHtml(value: string) {
    return value.replace(/[&<>"']/g, (character) => {
        const entities: Record<string, string> = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}

export async function POST(request: Request) {
    try {
        // Limit incoming request body size to 10 KB.
        const contentLength = Number(
            request.headers.get("content-length") || 0
        );

        if (contentLength > 10 * 1024) {
            return NextResponse.json(
                { error: "Request body is too large." },
                { status: 413 }
            );
        }

        const body = await request.json();
        const parsed = leadSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                { error: "Please provide valid details and a report link." },
                { status: 400 }
            );
        }

        const {
            reportUrl,
            ...leadDetails
        } = parsed.data;

        const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const secretKey = process.env.SUPABASE_SECRET_KEY;
        const resendKey = process.env.RESEND_API_KEY;

        const fromEmail =
            process.env.RESEND_FROM_EMAIL ||
            "TokenWise <onboarding@resend.dev>";

        if (!siteUrl || !supabaseUrl || !secretKey) {
            return NextResponse.json(
                { error: "Server configuration error." },
                { status: 500 }
            );
        }

        // Validate the report URL.
        const report = new URL(reportUrl);
        const allowedOrigin = new URL(siteUrl).origin;

        if (
            report.origin !== allowedOrigin ||
            !/^\/report\/[0-9a-f-]+$/i.test(report.pathname)
        ) {
            return NextResponse.json(
                { error: "Invalid report link." },
                { status: 400 }
            );
        }

        const supabase = createClient(
            supabaseUrl,
            secretKey
        );

        // Identify the client IP.
        const forwardedFor = request.headers.get("x-forwarded-for");
        const realIp = request.headers.get("x-real-ip");

        const clientIp =
            forwardedFor?.split(",")[0]?.trim() ||
            realIp?.trim() ||
            "unknown";

        // Hash the IP before storing it in the rate-limit table.
        const encoder = new TextEncoder();
        const ipBuffer = await crypto.subtle.digest(
            "SHA-256",
            encoder.encode(clientIp)
        );

        const ipHash = Array.from(
            new Uint8Array(ipBuffer)
        )
            .map((byte) => byte.toString(16).padStart(2, "0"))
            .join("");

        // Check the per-IP rate limit.
        const { data: allowed, error: rateLimitError } =
            await supabase.rpc("check_lead_rate_limit", {
                p_key: ipHash,
                p_limit: 5
            });

        if (rateLimitError) {
            console.error(
                "Rate limit check failed:",
                rateLimitError.message
            );

            return NextResponse.json(
                { error: "Unable to process your request. Please try again." },
                { status: 503 }
            );
        }

        if (allowed !== true) {
            return NextResponse.json(
                {
                    error: "Too many submissions. Please try again in a minute."
                },
                {
                    status: 429,
                    headers: {
                        "Retry-After": "60"
                    }
                }
            );
        }

        // Save the lead.
        const { data, error } = await supabase
            .from("leads")
            .insert(leadDetails)
            .select("id, email, created_at")
            .single();

        if (error) {
            console.error("Lead storage error:", error.message);

            return NextResponse.json(
                { error: "Unable to save your details." },
                { status: 500 }
            );
        }

        // Send the report email.
        let emailSent = false;

        if (resendKey) {
            try {
                const safeName = escapeHtml(
                    leadDetails.full_name || "there"
                );

                const emailResponse = await fetch(
                    "https://api.resend.com/emails",
                    {
                        method: "POST",
                        headers: {
                            Authorization: `Bearer ${resendKey}`,
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            from: fromEmail,
                            to: [leadDetails.email],
                            subject: "Your TokenWise AI Cost Report",
                            html: `
                                <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#172033;line-height:1.6">
                                    <h1 style="color:#2563eb">TokenWise.</h1>
                                    <h2>Your AI cost report is ready!</h2>
                                    <p>Hello ${safeName},</p>
                                    <p>Thank you for using TokenWise. Your shared AI workload report is available below.</p>
                                    <p style="margin:28px 0">
                                        <a href="${reportUrl}" style="background:#635bff;color:#ffffff;padding:13px 22px;text-decoration:none;border-radius:8px;font-weight:bold">
                                            View Your Report
                                        </a>
                                    </p>
                                    <p style="color:#64748b;font-size:13px">This report contains workload information only.</p>
                                </div>
                            `
                        })
                    }
                );

                if (!emailResponse.ok) {
                    console.error(
                        "Resend error:",
                        await emailResponse.text()
                    );
                } else {
                    emailSent = true;
                }
            } catch (emailError) {
                console.error("Email delivery error:", emailError);
            }
        }

        return NextResponse.json(
            {
                message: emailSent
                    ? "Your details were saved and the report email was sent."
                    : "Your details were saved, but the email could not be sent.",
                emailSent,
                lead: data
            },
            { status: 201 }
        );

    } catch (error) {
        console.error("Lead API error:", error);

        return NextResponse.json(
            { error: "Invalid request." },
            { status: 400 }
        );
    }
}
