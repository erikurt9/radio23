import { Faq, Features, FinalCta, GenreTicker, Hero, Pricing, ScheduleSection, Steps } from '../components/landing/sections';

export default function Landing() {
  return (
    <>
      <Hero />
      <GenreTicker />
      <Features />
      <ScheduleSection />
      <Steps />
      <Pricing />
      <Faq />
      <FinalCta />
    </>
  );
}
