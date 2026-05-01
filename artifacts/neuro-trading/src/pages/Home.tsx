import React from 'react';
import { WebGLErrorBoundary } from '@/components/WebGLErrorBoundary';
import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { LiveStatsBar } from '@/components/LiveStats';
import { AIBrainVisualization } from '@/components/AIBrainVisualization';
import { OrderFlowHeatmap } from '@/components/OrderFlowHeatmap';
import { AITradingGlobe } from '@/components/AITradingGlobe';
import { LiveMonitors } from '@/components/LiveMonitors';
import { AIDecisionLog } from '@/components/AIDecisionLog';
import { HolographicPortfolioCard } from '@/components/HolographicPortfolioCard';
import { MarketSentimentWheel } from '@/components/MarketSentimentWheel';
import { RiskRadar } from '@/components/RiskRadar';
import { PortfolioSimulation } from '@/components/PortfolioSimulation';
import { BacktestTimeMachine } from '@/components/BacktestTimeMachine';
import { HowItWorks } from '@/components/HowItWorks';
import { Certifications } from '@/components/Certifications';
import { AwardCarousel } from '@/components/AwardCarousel';
import { CompareTool } from '@/components/CompareTool';
import { FoundersTradeWall } from '@/components/FoundersTradeWall';
import { CountryFlagsFeed } from '@/components/CountryFlagsFeed';
import { LiveFeed } from '@/components/LiveFeed';
import { FoundersLetter } from '@/components/FoundersLetter';
import { Reviews } from '@/components/Reviews';
import { Pricing } from '@/components/Pricing';
import { PricingCalculator } from '@/components/PricingCalculator';
import { FAQ } from '@/components/FAQ';
import { Footer } from '@/components/Footer';
import { Chatbot } from '@/components/Chatbot';
import { LiveCounterBar } from '@/components/LiveCounterBar';
import { LimitedTimeOffer } from '@/components/LimitedTimeOffer';
import { WebSocketStatus } from '@/components/WebSocketStatus';

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-gold/30 selection:text-gold dark">
      {/* TIER 3: Live Counter Bar — sticky top social proof */}
      <LiveCounterBar />

      <Navbar />

      <main>
        {/* Hero section (includes MarketTicker live ticker + NeuralNetworkBackground) */}
        <Hero />

        <LiveStatsBar />

        {/* TIER 1: AI Brain Visualization — 3D neural network */}
        <WebGLErrorBoundary>
          <AIBrainVisualization />
        </WebGLErrorBoundary>

        {/* TIER 1: Order Flow Heatmap — smart money visualization */}
        <OrderFlowHeatmap />

        {/* Globe + Live Trading monitors */}
        <WebGLErrorBoundary>
          <AITradingGlobe />
        </WebGLErrorBoundary>
        <LiveMonitors />

        {/* TIER 2: Live AI Decision Log — real-time AI reasoning stream */}
        <AIDecisionLog />

        {/* TIER 1: Holographic Portfolio Card */}
        <HolographicPortfolioCard />

        {/* TIER 1: Market Sentiment Wheel */}
        <MarketSentimentWheel />

        {/* TIER 2: Risk Radar — cockpit-style 5-axis chart */}
        <RiskRadar />

        {/* Portfolio simulation + Backtest Time Machine */}
        <PortfolioSimulation />
        <BacktestTimeMachine />

        {/* How it works + Certifications */}
        <HowItWorks />
        <Certifications />

        {/* TIER 4: Award Showcase Carousel */}
        <AwardCarousel />

        {/* TIER 5: Compare Tool — Neuro vs competitors */}
        <CompareTool />

        {/* TIER 2: Founders Trade Wall */}
        <FoundersTradeWall />

        {/* TIER 3: Country Flags Live Feed */}
        <CountryFlagsFeed />

        {/* Live Feed of recent activity */}
        <LiveFeed />

        {/* TIER 5: Founder's Letter with animated signature */}
        <FoundersLetter />

        <Reviews />

        {/* Pricing + interactive calculator */}
        <Pricing />
        <PricingCalculator />

        <FAQ />
      </main>

      {/* TIER 5: Limited Time Offer — FOMO banner */}
      <LimitedTimeOffer />

      <Footer />

      {/* TIER 2: Neuro Concierge Chatbot */}
      <Chatbot />

      {/* TIER 4: WebSocket Status Badge — floating bottom-left */}
      <div className="fixed bottom-6 left-6 z-40 hidden lg:block">
        <WebSocketStatus />
      </div>
    </div>
  );
}
