import { NextRequest, NextResponse } from "next/server";
import { StreamChat } from "stream-chat";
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

    const channelId = `match_${Math.abs(hash).toString(36)}`;

    const serverClient = StreamChat.getInstance(
      process.env.NEXT_PUBLIC_STREAM_API_KEY!,
      process.env.STREAM_API_SECRET!
    );

    const { data: otherUserData, error: otherUserError } = await supabase
      .from("users")
      .select("full_name, avatar_url")
      .eq("id", otherUserId)
      .single();

    if (otherUserError) {
      return NextResponse.json(
        { error: "Failed to fetch other user data" },
        { status: 500 }
      );
    }

    await serverClient.upsertUser({
      id: otherUserId,
      name: otherUserData.full_name,
      image: otherUserData.avatar_url || undefined,
    });

    const channel = serverClient.channel("messaging", channelId, {
      members: [user.id, otherUserId],
      created_by_id: user.id,
    });

    try {
      await channel.create();
    } catch (error) {
      if (error instanceof Error && !error.message.includes("already exists")) {
        throw error;
      }
    }

    return NextResponse.json({
      channelType: "messaging",
      channelId,
    });
  } catch (error) {
    console.error("Error creating channel:", error);
    return NextResponse.json(
      { error: "Failed to create channel" },
      { status: 500 }
    );
  }
}
