import { NextRequest, NextResponse } from "next/server";
import { StreamChat } from "stream-chat";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // Use service role key for server
);

export async function POST(req: NextRequest) {
  try {
    // Get the auth token from the request
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return NextResponse.json(
        { error: "No authorization header" },
        { status: 401 }
      );
    }

    const token = authHeader.replace("Bearer ", "");

    // Verify the user with Supabase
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

    // Get user data from database
    const { data: userData, error: userError } = await supabase
      .from("users")
      .select("full_name, avatar_url")
      .eq("id", user.id)
      .single();

    if (userError) {
      return NextResponse.json(
        { error: "Failed to fetch user data" },
        { status: 500 }
      );
    }

    // Initialize Stream server client with API secret (server-side only!)
    const serverClient = StreamChat.getInstance(
      process.env.NEXT_PUBLIC_STREAM_API_KEY!,
      process.env.STREAM_API_SECRET! // This stays on the server
    );

    // Create token server-side
    const streamToken = serverClient.createToken(user.id);

    // Upsert user in Stream
    await serverClient.upsertUser({
      id: user.id,
      name: userData.full_name,
      image: userData.avatar_url || undefined,
    });

    return NextResponse.json({
      token: streamToken,
      userId: user.id,
      userName: userData.full_name,
      userImage: userData.avatar_url || undefined,
    });
  } catch (error) {
    console.error("Error creating Stream token:", error);
    return NextResponse.json(
      { error: "Failed to create Stream token" },
      { status: 500 }
    );
  }
}