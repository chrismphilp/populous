import type { D1Database } from "@cloudflare/workers-types";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { z } from "zod";
import { previousDay, quizDay, type QuizDay } from "@/quiz/daily";
import { scoreLimit } from "@/quiz/distribution";
import { compareScores } from "@/quiz/server/scoreRepository";

declare global {
  interface CloudflareEnv {
    DAILY_SCORES: D1Database;
  }
}

const score = z.strictObject({
  day: z.iso.date(),
  points: z.int().min(0).max(scoreLimit),
});
const submission = score.extend({ entry: z.uuidv4() });

async function compare(input: z.infer<typeof score>, entry?: string) {
  const today = quizDay();
  const yesterday = previousDay(today);
  // Finish a game across midnight without moving its score into the new quiz.
  if (input.day !== today && input.day !== yesterday) return new Response(null, { status: 400 });

  try {
    const { env } = await getCloudflareContext({ async: true });
    const result = await compareScores(
      env.DAILY_SCORES, { day: input.day as QuizDay, points: input.points }, yesterday, entry,
    );
    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return new Response(null, { status: 503 });
  }
}

// Returning to an open results tab refreshes the comparison without another write.
export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const points = params.get("points");
  if (!points || !/^\d{1,4}$/.test(points)) return new Response(null, { status: 400 });
  const parsed = score.safeParse({ day: params.get("day"), points: Number(points) });
  if (!parsed.success) return new Response(null, { status: 400 });
  return compare(parsed.data);
}

export async function POST(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return new Response(null, { status: 415 });
  }
  const parsed = submission.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  return compare(parsed.data, parsed.data.entry);
}
