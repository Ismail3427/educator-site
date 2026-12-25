import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { BookOpenIcon } from "@heroicons/react/24/outline";
import { Badge } from "@/components/ui/badge";
import type { StudyGuide } from "../lib/chat-types";

export function StudyGuideContent({ guide }: { guide: StudyGuide }) {
  return (
    <section className="border-t border-border/70 p-4">
      <header className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
          <BookOpenIcon className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 pt-0.5">
          <Badge variant="secondary" className="mb-1.5 rounded-full px-2 py-1 text-[9px] font-bold tracking-[1px] text-primary">
            STUDY GUIDE
          </Badge>
          <h3 className="m-0 text-base font-semibold leading-snug text-card-foreground">
            {guide.topic}
          </h3>
          {guide.description ? (
            <p className="mb-0 mt-1 text-sm leading-relaxed text-muted-foreground">
              {guide.description}
            </p>
          ) : null}
        </div>
      </header>
      <div className="mt-4 text-[13px] leading-7 text-card-foreground [&>:first-child]:mt-0 [&>:last-child]:mb-0 [&_h1]:mb-3 [&_h1]:mt-6 [&_h1]:text-xl [&_h1]:font-semibold [&_h2]:mb-2 [&_h2]:mt-5 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:mb-2 [&_h3]:mt-4 [&_h3]:text-base [&_h3]:font-semibold [&_p]:my-3 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-1 [&_blockquote]:my-3 [&_blockquote]:border-l-2 [&_blockquote]:border-primary/30 [&_blockquote]:pl-4 [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[.9em] [&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-muted [&_pre]:p-3 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{guide.guide}</ReactMarkdown>
      </div>
    </section>
  );
}

export default function StudyGuideView({ guide }: { guide: StudyGuide }) {
  return <StudyGuideContent guide={guide} />;
}
