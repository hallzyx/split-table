import { Entrance } from "@/components/brand/entrance";
import { Scenes } from "@/components/brand/scenes";
import { FinalCall, Questions, Vision } from "@/components/landing/closing";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Privacy } from "@/components/landing/privacy";
import { RulePicker } from "@/components/landing/rule-picker";
import { Story } from "@/components/landing/story";
import { Trust } from "@/components/landing/trust";
import { ButtonLink } from "@/components/ui/button";
import { SiteFooter, SiteHeader } from "@/components/ui/page-shell";

export default function Home() {
  return (
    <>
      <Entrance />
      <Scenes />
      <SiteHeader className="bg-rose">
        <nav aria-label="Main" className="flex items-center gap-7 font-semibold">
          <a href="#how" className="hidden rounded-sm py-2 hover:underline md:block">
            How it works
          </a>
          <a href="#private" className="hidden rounded-sm py-2 hover:underline md:block">
            What stays private
          </a>
          <a href="#questions" className="hidden rounded-sm py-2 hover:underline md:block">
            Questions
          </a>
          <ButtonLink href="/try" size="md" variant="secondary" className="max-sm:hidden">
            Try it yourself
          </ButtonLink>
        </nav>
      </SiteHeader>
      <main>
        <Hero />
        <Story />
        <HowItWorks />
        <RulePicker />
        <Privacy />
        <Trust />
        <Vision />
        <Questions />
        <FinalCall />
      </main>
      <SiteFooter />
    </>
  );
}
