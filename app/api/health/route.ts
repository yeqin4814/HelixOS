import { NextRequest, NextResponse } from "next/server";
import { checkHealth } from "@/lib/health";

export async function GET(req: NextRequest) {
  const params = new URL(req.url).searchParams;
  const deep = params.get("deep") === "true";
  const slo = params.get("slo") === "true";
  const result = await checkHealth({ deep: deep || slo, slo });
  return NextResponse.json(result);
}
