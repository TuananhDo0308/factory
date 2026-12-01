import { BuildSection } from "@/components/landing/BuildSection";
import { ContextSection } from "@/components/landing/ContextSection";
import { Footer } from "@/components/landing/Footer";
import { Header } from "@/components/landing/Header";
import { HeroSection } from "@/components/landing/HeroSection";
import { InteractiveController } from "@/components/landing/InteractiveController";
import { LoopSection } from "@/components/landing/LoopSection";
import { SetupSection } from "@/components/landing/SetupSection";
import { ShiftSection } from "@/components/landing/ShiftSection";

export default function LandingPage() {
  return (
    <div className="bg-accent">
      <InteractiveController />
      <Header />
      <main>
        <HeroSection />
        <ShiftSection />
        <LoopSection />
        <ContextSection />
        <BuildSection />
        <SetupSection />
      </main>
      <Footer />
    </div>
  );
}
