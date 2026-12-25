import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { BookOpenIcon } from "@heroicons/react/24/outline";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { StudyGuide } from "../lib/chat-types";

export function StudyGuideContent({ guide }: { guide: StudyGuide }) {
  return (
    <>
      <CardHeader className="flex flex-row items-start gap-3 border-b border-border/70">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
          <BookOpenIcon className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <Badge variant="secondary" className="mb-2 rounded-full px-2 py-1 text-[9px] font-bold tracking-[1px] text-primary">
            STUDY GUIDE
          </Badge>
          <CardTitle className="text-base">{guide.topic}</CardTitle>
          {guide.description ? (
            <CardDescription className="mt-1 leading-relaxed">
              {guide.description}
            </CardDescription>
          ) : null}
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="text-[13px] leading-7 text-card-foreground [&>:first-child]:mt-0 [&>:last-child]:mb-0 [&_h1]:mb-3 [&_h1]:mt-6 [&_h1]:text-xl [&_h1]:font-semibold [&_h2]:mb-2 [&_h2]:mt-5 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:mb-2 [&_h3]:mt-4 [&_h3]:text-base [&_h3]:font-semibold [&_p]:my-3 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-1 [&_blockquote]:my-3 [&_blockquote]:border-l-2 [&_blockquote]:border-primary/30 [&_blockquote]:pl-4 [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[.9em] [&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-muted [&_pre]:p-3 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{guide.guide}</ReactMarkdown>
        </div>
      </CardContent>
    </>
  );
}

export default function StudyGuideView({ guide }: { guide: StudyGuide }) {
  return (
    <Card className="mt-4 gap-0 overflow-hidden rounded-xl border-border/70 bg-card/95 py-0 shadow-sm">
      <StudyGuideContent guide={guide} />
    </Card>
  );
}
