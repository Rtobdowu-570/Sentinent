import Navigation from '@/components/navigation'
import { SmoothScroll } from '@/components/motion/smooth-scroll'
import { Hero } from '@/components/landing/hero'
import { SourcesScroll } from '@/components/landing/sources-scroll'
import { Timeline } from '@/components/landing/timeline'
import { Audience } from '@/components/landing/audience'
import { Pricing } from '@/components/landing/pricing'
import { Closing } from '@/components/landing/closing'

export default function LandingPage() {
  return (
    <div className="grain min-h-screen">
      <SmoothScroll />
      <Navigation />
      <main>
        <Hero />
        <SourcesScroll />
        <Timeline />
        <Audience />
        <Pricing />
      </main>
      <Closing />
    </div>
  )
}
