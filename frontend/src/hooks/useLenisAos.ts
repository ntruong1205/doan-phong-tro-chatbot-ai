import { useEffect, useRef } from 'react'
import AOS from 'aos'
import Lenis from 'lenis'
import { useLocation } from 'react-router-dom'

export function useLenisAos() {
  const { pathname, hash } = useLocation()
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    AOS.init({
      duration: 600,
      easing: 'ease-out-cubic',
      once: true,
      offset: 48,
      disable: prefersReducedMotion,
    })

    if (prefersReducedMotion) {
      return undefined
    }

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      anchors: true,
    })
    lenisRef.current = lenis

    let rafId = 0
    const onFrame = (time: number) => {
      lenis.raf(time)
      rafId = window.requestAnimationFrame(onFrame)
    }
    rafId = window.requestAnimationFrame(onFrame)

    return () => {
      window.cancelAnimationFrame(rafId)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  useEffect(() => {
    if (hash) return

    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true, force: true })
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })

    const frameId = window.requestAnimationFrame(() => {
      AOS.refresh()
    })
    return () => window.cancelAnimationFrame(frameId)
  }, [pathname, hash])
}
