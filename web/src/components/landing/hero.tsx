import { SplitTableHero } from "@/components/brand/split-table";
import { ButtonLink } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="overflow-hidden bg-rose">
      <div className="wrap grid items-center gap-x-6 gap-y-10 pt-6 pb-14 lg:grid-cols-[1fr_1.08fr] lg:pt-4 lg:pb-20">
        <div>
          <h1 className="text-hero">Agree the split before you win.</h1>
          <p className="mt-6 max-w-lg text-lead">
            You met your hackathon team last week. SplitTable holds the prize so nobody can run off
            with it, and lets each of you vote in secret on who did what.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/demo">Watch it live</ButtonLink>
            <ButtonLink href="/try" variant="secondary">
              Try it yourself
            </ButtonLink>
          </div>
        </div>
        <SplitTableHero className="mx-auto h-auto w-full max-w-xl lg:max-w-none" />
      </div>
    </section>
  );
}
