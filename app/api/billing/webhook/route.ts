import { NextRequest } from "next/server";
import { POST as paddlePost } from "../../webhooks/paddle/route";

export async function POST(req: NextRequest) {
  // Alias endpoint routing to official Paddle webhook handler
  return paddlePost(req);
}
