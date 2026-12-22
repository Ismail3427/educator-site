import LandingFeatures from "./landing-features";
import LandingHero from "./landing-hero";

export default function LandingPage() {
  return (
    <main className="mx-auto flex w-full max-w-[1160px] flex-1 flex-col justify-center py-[clamp(42px,6vw,76px)] pb-8 max-sm:py-[37px] max-sm:pb-6">
      <LandingHero />
      <LandingFeatures />
      <footer className="mt-[23px] text-center text-[9px] text-slate-400 max-sm:mt-[17px]">
        A good question can take you somewhere new.
      </footer>
    </main>
  );
}
