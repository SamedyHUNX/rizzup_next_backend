import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return NextResponse.json(
        { error: "No authorization header" },
        { status: 401 }
      );
    }

    const token = authHeader.replace("Bearer ", "");
    const { otherUserId } = await req.json();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return NextResponse.json(
        { error: "Invalid authentication" },
        { status: 401 }
      );
    }

    const { data: matches, error: matchError } = await supabase
      .from("matches")
      .select("*")
      .or(
        `and(user1_id.eq.${user.id},user2_id.eq.${otherUserId}),and(user1_id.eq.${otherUserId},user2_id.eq.${user.id})`
      )
      .eq("is_active", true)
      .single();

    if (matchError || !matches) {
      return NextResponse.json(
        { error: "Users are not matched" },
        { status: 403 }
      );
    }

    const sortedIds = [user.id, otherUserId].sort();
    const combinedIds = sortedIds.join("_");

    let hash = 0;
    for (let i = 0; i < combinedIds.length; i++) {
      const char = combinedIds.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash;
    }

    const callId = `call_${Math.abs(hash).toString(36)}`;

    return NextResponse.json({
      callId,
      callType: "default",
    });
  } catch (error) {
    console.error("Error creating video call:", error);
    return NextResponse.json(
      { error: "Failed to create video call" },
      { status: 500 }
    );
  }
}
