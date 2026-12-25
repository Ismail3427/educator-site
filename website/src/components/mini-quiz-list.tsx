import type { Quiz } from "../lib/chat-types";
import MiniQuiz from "./mini-quiz";
import {
  ChevronDownIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";
import { Card } from "@/components/ui/card";

export default function MiniQuizList({ quizzes }: { quizzes: Quiz[] }) {
  return (
    <section aria-label="Your mini quizzes">
      <p className="mb-2.5 ml-0.5 text-[11px] font-medium text-slate-500">
        {quizzes.length} {quizzes.length === 1 ? "quiz" : "quizzes"}
      </p>
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
        {quizzes.map((quiz) => (
          <li key={quiz.id}>
            <Card className="overflow-hidden rounded-2xl border-border/70 bg-card/80 p-0 shadow-sm">
              <details className="group/details">
              <summary className="flex min-h-[78px] cursor-pointer list-none items-center gap-[13px] px-4 py-3 focus-visible:outline-3 focus-visible:outline-offset-[-3px] focus-visible:outline-accent/30 [&::-webkit-details-marker]:hidden max-sm:gap-[9px] max-sm:p-[11px]">
                <span
                  className="grid size-[42px] shrink-0 place-items-center rounded-[13px] bg-accent/10 text-accent [&_svg]:size-[22px]"
                  aria-hidden="true"
                >
                  <SparklesIcon className="size-[22px]" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="overflow-hidden text-ellipsis whitespace-nowrap text-[13px] font-semibold text-[#2f3d33]">
                    {quiz.topic.trim() || "Untitled mini-quiz"}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Select an answer for each question
                  </span>
                </span>
                <span className="whitespace-nowrap rounded-full border border-amber-900/10 bg-[#f8f6ef] px-[9px] py-1.5 text-[10px] font-semibold text-[#756742] max-sm:px-[7px] max-sm:py-[5px] max-sm:text-[9px]">
                  {quiz.questions.length}{" "}
                  {quiz.questions.length === 1 ? "question" : "questions"}
                </span>
                <span className="grid size-7 shrink-0 place-items-center rounded-[9px] text-slate-500 transition group-open/details:rotate-180 group-open/details:bg-emerald-50 [&_svg]:size-[17px]">
                  <ChevronDownIcon className="size-[17px]" />
                </span>
              </summary>
              <div className="px-4 pb-4 max-sm:px-[11px] max-sm:pb-[11px]">
                <MiniQuiz quiz={quiz} />
              </div>
              </details>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
