import { fetchMutation } from "convex/nextjs";
import { api } from "../../../../convex/_generated/api";

// Handle CORS headers for browser extensions
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: corsHeaders,
  });
}

export async function POST(request: Request) {
  const body = await request.json();
  const { message, postID } = body as { message: string; postID: string };

  const x_id = await fetchMutation(api.x.createX, { text: message, x_id: postID });

  return Response.json({ success: true });
}