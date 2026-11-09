'use client'

import React, { useEffect, useState } from 'react'
import { getMe, type User } from '@/lib/api'
import { Navbar } from './navbar'
import { Hero } from './hero'
import { DashboardPreview } from './dashboard-preview'
import { Features } from './features'
import { FeatureHighlights } from './feature-highlights'
import { HowItWorks } from './how-it-works'
import { StatusPageShowcase } from './status-page-showcase'
import { PricingSection } from './pricing-section'
import { FAQSection } from './faq-section'
import { FinalCTA } from './final-cta'
import { ContactSection } from './contact-section'
import { Footer } from './footer'

export default function LandingPage() {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    // Non-blocking session check to dynamically adapt CTA buttons for logged-in users
    getMe()
      .then((currentUser) => {
        setUser(currentUser)
      })
      .catch(() => {
        // User not logged in, keep as null
        setUser(null)
      })
  }, [])

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col selection:bg-[var(--cyan)] selection:text-[var(--bg)]">
      {/* 1. Navbar */}
      <Navbar user={user} />

      {/* Main Page Flow */}
      <main className="flex-1">
        {/* 2. Hero */}
        <Hero user={user} />

        {/* 3. Product Dashboard Preview */}
        <DashboardPreview />

        {/* 4. Features */}
        <Features />

        {/* 5. Feature Highlights (Two Showcase Blocks) */}
        <FeatureHighlights />

        {/* 6. How It Works */}
        <HowItWorks />

        {/* 7. Public Status Page Showcase */}
        <StatusPageShowcase />

        {/* 8. Pricing */}
        <PricingSection user={user} />

        {/* 9. FAQ */}
        <FAQSection />

        {/* 10. Final CTA */}
        <FinalCTA user={user} />

        {/* 11. Contact Information & Operations (Immediately above footer) */}
        <ContactSection />
      </main>

      {/* 12. Footer */}
      <Footer user={user} />
    </div>
  )
}
