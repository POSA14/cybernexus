import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createSecurityEvent, eventSchema } from "@/lib/events";
import { isUsableSecret } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 16 * 1024;

class BodyTooLargeError extends Error {}

async function readJsonBody(request: NextRequest): Promise<unknown> {
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    throw new BodyTooLargeError();
  }

  const reader = request.body?.getReader();
  if (!reader) throw new SyntaxError("Request body is required.");

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > MAX_BODY_BYTES) {
      await reader.cancel();
      throw new BodyTooLargeError();
    }
    chunks.push(value);
  }

  const body = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return JSON.parse(new TextDecoder().decode(body));
}

function hasValidApiKey(request: NextRequest): boolean {
  const expected = process.env.SENTINELX_INGESTION_API_KEY;
  const authorization = request.headers.get("authorization");
  if (!isUsableSecret(expected) || !authorization?.startsWith("Bearer ")) return false;

  const supplied = Buffer.from(authorization.slice(7));
  const configured = Buffer.from(expected);
  return supplied.length === configured.length && timingSafeEqual(supplied, configured);
}

export async function POST(request: NextRequest) {
  if (!isUsableSecret(process.env.SENTINELX_INGESTION_API_KEY)) {
    return NextResponse.json({ error: "Event ingestion is not configured." }, { status: 503 });
  }
  if (!hasValidApiKey(request)) {
    return NextResponse.json({ error: "A valid bearer token is required." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await readJsonBody(request);
  } catch (error) {
    if (error instanceof BodyTooLargeError) {
      return NextResponse.json({ error: "Request body exceeds 16 KB." }, { status: 413 });
    }
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
    }
    throw error;
  }

  const parsedEvent = eventSchema.safeParse(body);
  if (!parsedEvent.success) {
    return NextResponse.json(
      { error: "Event validation failed.", issues: parsedEvent.error.issues.map(({ path, message }) => ({ path, message })) },
      { status: 400 },
    );
  }

  const organisationId = process.env.SENTINELX_ORGANISATION_ID;
  if (!organisationId) {
    return NextResponse.json({ error: "Event ingestion is not configured." }, { status: 503 });
  }

  const id = await createSecurityEvent(organisationId, "api-ingestion", parsedEvent.data);
  return NextResponse.json({ id, accepted: true }, { status: 201 });
}
