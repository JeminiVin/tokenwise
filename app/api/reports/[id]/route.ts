import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

const uuidSchema = z.string().uuid();

export async function GET(
    _request: Request,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await context.params;

        if (!uuidSchema.safeParse(id).success) {
            return NextResponse.json(
                { error: "Invalid report ID." },
                { status: 400 }
            );
        }

        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const secretKey = process.env.SUPABASE_SECRET_KEY;

        if (!supabaseUrl || !secretKey) {
            return NextResponse.json(
                { error: "Server configuration error." },
                { status: 500 }
            );
        }

        const supabase = createClient(supabaseUrl, secretKey);

        const { data, error } = await supabase
            .from("shareable_reports")
            .select("id, report_data, created_at")
            .eq("id", id)
            .single();

        if (error || !data) {
            return NextResponse.json(
                { error: "Report not found." },
                { status: 404 }
            );
        }

        return NextResponse.json({
            report: data
        });

    } catch {
        return NextResponse.json(
            { error: "Unable to retrieve report." },
            { status: 500 }
        );
    }
}