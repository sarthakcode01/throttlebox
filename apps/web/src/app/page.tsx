'use client';

import '@/components/landing/landing.css';
import { LandingNav } from '@/components/landing/LandingNav';
import { HeroWorkbench } from '@/components/landing/HeroWorkbench';
import { StackStrip } from '@/components/landing/StackStrip';
import { SandboxComparison } from '@/components/landing/SandboxComparison';
import { PipelineFlow } from '@/components/landing/PipelineFlow';
import { ArchitectureGrid } from '@/components/landing/ArchitectureGrid';
import { TemplateExplorer } from '@/components/landing/TemplateExplorer';
import { PricingTiers } from '@/components/landing/PricingTiers';
import { FaqAccordion } from '@/components/landing/FaqAccordion';
import { LandingFooter } from '@/components/landing/LandingFooter';

export default function HomePage() {
  return (
    <main className="tb-landing">
      <LandingNav />
      <HeroWorkbench />
      <StackStrip />
      <SandboxComparison />
      <PipelineFlow />
      <ArchitectureGrid />
      <TemplateExplorer />
      <PricingTiers />
      <FaqAccordion />
      <LandingFooter />
    </main>
  );
}
