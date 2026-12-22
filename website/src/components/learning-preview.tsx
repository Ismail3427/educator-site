function SparkleIcon() {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="m16 3 3.6 9.4L29 16l-9.4 3.6L16 29l-3.6-9.4L3 16l9.4-3.6L16 3Z"
        fill="currentColor"
      />
      <circle cx="26.5" cy="5.5" r="2" fill="currentColor" />
    </svg>
  );
}

export default function LearningPreview() {
  return (
    <div
      className="relative isolate grid min-h-[455px] place-items-center max-[900px]:mx-auto max-[900px]:mt-0 max-[900px]:w-full max-[900px]:max-w-[490px] max-[900px]:min-h-[420px] max-sm:min-h-[370px]"
      role="group"
      aria-label="A preview of an Educator study session"
    >
      <div className="absolute -z-20 aspect-square w-[min(94%,410px)] rounded-full bg-[radial-gradient(circle_at_37%_34%,rgb(255_255_255_/_95%),transparent_35%),linear-gradient(145deg,rgb(211_235_229_/_80%),rgb(228_235_225_/_40%))] blur-px" aria-hidden="true" />
      <div className="absolute -z-10 aspect-square w-full max-w-[460px] rounded-full border border-accent/10" aria-hidden="true" />
      <div className="absolute -z-10 aspect-square w-[min(82%,380px)] rotate-[-18deg] rounded-full border border-dashed border-accent/10" aria-hidden="true" />
      <div className="absolute right-[8%] top-[8%] size-[27px] text-accent [&_svg]:size-full" aria-hidden="true">
        <SparkleIcon />
      </div>
      <div className="absolute bottom-[11%] left-[2%] size-[18px] text-[#91a96e] [&_svg]:size-full" aria-hidden="true">
        <SparkleIcon />
      </div>

      <article className="w-full max-w-[392px] rotate-[1.1deg] rounded-[22px] border border-emerald-950/10 bg-white/95 p-5 shadow-[0_24px_64px_rgb(32_69_75_/_14%),0_4px_14px_rgb(32_69_75_/_5%),inset_0_1px_0_rgb(255_255_255_/_96%)] backdrop-blur-xl max-sm:rounded-[18px] max-sm:p-4">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-[15px]">
          <span className="grid size-[34px] shrink-0 place-items-center rounded-[11px] border border-accent/15 bg-[#e8f3f0] text-accent [&_svg]:size-[23px]" aria-hidden="true">
            <SparkleIcon />
          </span>
          <div>
            <p className="m-0 text-[9px] font-bold tracking-[0.9px] text-[#2c4e4d]">A QUICK STUDY SESSION</p>
            <p className="mt-[3px] text-[10px] text-slate-400">Curiosity in, clarity out</p>
          </div>
          <span className="ml-auto size-2 rounded-full bg-[#62aa86] shadow-[0_0_0_4px_rgb(98_170_134_/_13%)]" aria-label="Ready to help" />
        </div>

        <div className="my-4 mb-[11px] ml-10 rounded-[13px] rounded-br-[5px] border border-slate-200/80 bg-[#f6f9f8] px-[13px] py-3">
          <span className="text-[8px] font-bold tracking-[1px] text-slate-500">YOU ASKED</span>
          <p className="mt-1.5 text-xs font-semibold leading-relaxed text-[#364c50]">Why do leaves change color in autumn?</p>
        </div>

        <div className="flex items-start gap-2.5 px-0 py-[9px] pb-3.5">
          <span className="grid size-[27px] shrink-0 place-items-center rounded-[9px] bg-[#eff5e8] text-[#628d65] [&_svg]:size-[18px]" aria-hidden="true">
            <SparkleIcon />
          </span>
          <div>
            <span className="text-[8px] font-bold tracking-[1px] text-slate-500">EDUCATOR EXPLAINS</span>
            <p className="mt-[5px] text-[11px] leading-relaxed text-[#5d7074]">
              As days get shorter, trees make less chlorophyll—the pigment that
              keeps leaves green. Other colors that were there all along begin
              to shine through.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-[9px] rounded-xl border border-accent/10 bg-gradient-to-r from-[#f5f8ee] to-[#f4f8f6] px-3 py-[11px] text-[10px] font-semibold text-[#516e63]">
          <span className="grid size-[26px] place-items-center rounded-lg bg-[#e9efe0] text-[#768a5b] [&_svg]:size-[17px]" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <rect
                x="6"
                y="5"
                width="13"
                height="15"
                rx="2.5"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <path
                d="M9 9h7M9 12h5M4 8v11a2 2 0 0 0 2 2h10"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span>Ready when you are</span>
          <span className="ml-auto text-sm text-[#8a9c91]" aria-hidden="true">
            ↗
          </span>
        </div>
      </article>

      <div className="absolute bottom-[2%] right-[5%] inline-flex items-center gap-[7px] text-[9px] tracking-[0.15px] text-slate-400">
        <span className="size-[5px] rounded-full bg-[#75a786]" aria-hidden="true" />
        Every question is a place to start
      </div>
    </div>
  );
}
