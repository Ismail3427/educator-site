import Link from "next/link";
import LearningPreview from "./learning-preview";

function ArrowRightIcon() {
  return (
    <svg className="size-[18px]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M4 10h12m-5-5 5 5-5 5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function LandingHero() {
  return (
    <section className="grid grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)] items-center gap-[clamp(28px,5vw,76px)] max-[900px]:grid-cols-1 max-[900px]:gap-0">
      <div className="relative z-[1] max-w-[590px] py-[22px] max-[900px]:mx-auto max-[900px]:max-w-[650px] max-[900px]:text-center max-sm:py-2">
        <p className="mb-[19px] inline-flex items-center gap-[9px] text-[10px] font-bold tracking-[1.45px] text-accent-strong max-[900px]:justify-center max-sm:mb-[14px] max-sm:text-[8px] max-sm:tracking-[1.15px]">
          <span className="size-2 rounded-full bg-[#4e9a89] shadow-[0_0_0_4px_rgb(78_154_137_/_13%)]" aria-hidden="true" />
          YOUR PERSONAL STUDY COMPANION
        </p>
        <h1 className="m-0 max-w-[610px] text-[clamp(43px,6.2vw,72px)] font-semibold leading-[1.01] tracking-[-4.4px] text-[#1d343c] [text-wrap:balance] max-[900px]:mx-auto max-sm:text-[clamp(39px,11vw,56px)] max-sm:tracking-[-2.7px]">
          Make room for your next <span className="text-accent">big idea.</span>
        </h1>
        <p className="mt-[22px] max-w-[470px] text-[15px] leading-[1.75] text-[#667981] [text-wrap:pretty] max-[900px]:mx-auto max-sm:mt-[15px] max-sm:text-[13px]">
          Get unstuck, explore what you&apos;re curious about, and turn new ideas
          into knowledge that sticks.
        </p>
        <div className="mt-[29px] flex flex-wrap items-center gap-x-[19px] gap-y-3 max-[900px]:justify-center max-sm:mt-[22px] max-sm:flex-col max-sm:gap-[15px]">
          <Link className="inline-flex min-h-[50px] items-center justify-center gap-[13px] rounded-[14px] border border-[#2f7469] bg-gradient-to-br from-[#438b7d] to-[#2e7269] px-[19px] text-xs font-semibold text-white no-underline shadow-[0_9px_20px_rgb(52_123_114_/_18%)] transition hover:-translate-y-0.5 hover:saturate-110 hover:shadow-[0_13px_24px_rgb(52_123_114_/_23%)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-accent/30 max-sm:w-full max-sm:max-w-[310px]" href="/signup">
            Start learning for free
            <ArrowRightIcon />
          </Link>
          <Link className="text-xs font-semibold text-[#52686f] underline decoration-[#52686f]/35 underline-offset-4 hover:text-accent-strong hover:decoration-current focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-accent/30" href="/signin">
            I already have an account
          </Link>
        </div>
        <p className="mt-[21px] text-[10px] text-slate-400 max-sm:mt-0">
          <span className="mr-[5px] text-accent" aria-hidden="true">✳</span> Start with a question. Go wherever
          curiosity takes you.
        </p>
      </div>
      <LearningPreview />
    </section>
  );
}
