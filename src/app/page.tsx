import { connection } from "next/server";
import { Game } from "@/components/Game";
import { quizDay } from "@/quiz/daily";

export default async function Home() {
  await connection();
  return <Game day={quizDay()} />;
}
