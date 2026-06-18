// app/page.tsx
"use client";

import { useState } from "react";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { C } from "@/lib/tokens";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import TrustBar from "@/components/TrustBar";
import Stats from "@/components/Stats";
import Features from "@/components/Features";
import Panels from "@/components/Panels";
import HowItWorks from "@/components/HowItWorks";
import NotifDemo from "@/components/NotifDemo";
import Pricing from "@/components/Pricing";
import Testimonials from "@/components/Testimonials";
import FAQ from "@/components/FAQ";
import CTA from "@/components/CTA";
import Footer from "@/components/Footer";
import LoginModal from "@/components/LoginModal";

function HomeContent() {
  const [loginOpen, setLoginOpen] = useState(false);

  return (
    <div className="min-h-screen" style={{ background: C.cream, fontFamily: "'Trebuchet MS', 'Gill Sans', 'Optima', sans-serif" }}>
      <Navbar onLoginClick={() => setLoginOpen(true)} />
      <Hero onLoginClick={() => setLoginOpen(true)} />
      <TrustBar />
      <Stats />
      <Features />
      <Panels />
      <HowItWorks />
      <NotifDemo />
      <Pricing />
      <Testimonials />
      <FAQ />
      <CTA />
      <Footer />
      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
    </div>
  );
}

export default function Home() {
  return (
    <LanguageProvider>
      <HomeContent />
    </LanguageProvider>
  );
}