import { NextRequest, NextResponse } from "next/server";
import { checkHealth } from "@/lib/health";

export async function GET(req: NextRequest) {
  const deep = new URL(req.url).searchParams.get("deep") === "true";
  const result = await checkHealth(deep);
  return NextResponse.json(result);
}
