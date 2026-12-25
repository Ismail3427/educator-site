import { ChatBubbleLeftRightIcon, RectangleStackIcon, SparklesIcon } from "@heroicons/react/24/outline";
import { Card } from "@/components/ui/card";

const learningFeatures = [
  {
    icon: ChatBubbleLeftRightIcon,
    title: "Explore any question",
    description:
      "Get clear explanations and follow the thread with more questions.",
    iconClass: "bg-accent/10 text-accent",
  },
  {
    icon: RectangleStackIcon,
    title: "Make learning stick",
    description: "Turn useful ideas into flashcards you can review anytime.",
    iconClass: "bg-[#f3f0e5] text-[#867342]",
  },
  {
    icon: SparklesIcon,
    title: "Check your understanding",
    description:
      "Practice what you learned with quick, interactive mini-quizzes.",
    iconClass: "bg-[#f3edf4] text-[#765982]",
  },
];

export default function LandingFeatures() {
  return (
    <section className="mt-[clamp(20px,3vw,38px)] border-t border-slate-700/10 pt-[27px] max-sm:mt-[22px] max-sm:pt-5" aria-label="Ways to learn with Educator">
      <div className="mb-[17px]">
        <p className="mb-[7px] text-[8px] font-bold tracking-[1.25px] text-slate-400">MADE FOR HOW YOU LEARN</p>
        <h2 className="m-0 text-[17px] font-medium tracking-[-0.45px] text-[#2d4449] max-sm:text-base">More than answers. A little momentum.</h2>
      </div>
      <div className="grid grid-cols-3 gap-3 max-sm:grid-cols-1 max-sm:gap-2">
        {learningFeatures.map(
          ({ icon: Icon, title, description, iconClass }) => (
          <Card className="min-h-[115px] gap-0 rounded-[15px] border-border/70 bg-card/70 p-[15px] shadow-sm max-sm:grid max-sm:min-h-0 max-sm:grid-cols-[32px_1fr] max-sm:gap-x-2.5 max-sm:p-3" key={title}>
            <span className={`mb-2.5 grid size-[30px] place-items-center rounded-[10px] [&_svg]:size-[17px] max-sm:row-span-2 max-sm:mb-0 ${iconClass}`}>
              <Icon aria-hidden="true" />
            </span>
            <h3 className="m-0 text-[11px] font-semibold text-[#344a4f]">{title}</h3>
            <p className="mt-[5px] max-w-[280px] text-[10px] leading-relaxed text-slate-500 max-sm:mt-[3px]">{description}</p>
          </Card>
          ),
        )}
      </div>
    </section>
  );
}
