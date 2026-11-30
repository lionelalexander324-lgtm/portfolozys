import { motion } from 'framer-motion'
import { useCallback, useEffect, useRef } from 'react'
import { ArrowDown, ArrowRight } from 'lucide-react'
import { PORTFOLIO_NAVIGATION_EVENT, requestPageTransition } from './PageTransition'
import { shouldSkipIntro } from './IntroLoader'

export function Hero() {
  const skipIntro = shouldSkipIntro()
  const videoRef = useRef<HTMLVideoElement>(null)
  const playbackRequest = useRef<Promise<void> | null>(null)
  const playbackEnabled = useRef(skipIntro)
  const introDelay = skipIntro ? 0 : .72

  const requestPlayback = useCallback(() => {
    const video = videoRef.current
    if (!video || document.visibilityState === 'hidden' || !video.paused || playbackRequest.current) return
    video.defaultMuted = true
    video.muted = true
    video.playsInline = true
    const request = video.play()
    playbackRequest.current = request
    request.catch(() => undefined).finally(() => {
      if (playbackRequest.current === request) playbackRequest.current = null
    })
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    video.defaultMuted = true
    video.muted = true
    video.playsInline = true
    video.preload = 'metadata'
    if (video.networkState === HTMLMediaElement.NETWORK_EMPTY) video.load()

    const isNearViewport = () => {
      const rect = video.getBoundingClientRect()
      return rect.bottom >= -120 && rect.top <= window.innerHeight + 120
    }
    const resumeIfEnabled = () => {
      if (playbackEnabled.current && document.visibilityState === 'visible' && isNearViewport()) requestPlayback()
    }
    const enablePlayback = () => {
      playbackEnabled.current = true
      resumeIfEnabled()
    }
    const onNavigation = (event: Event) => {
      const href = (event as CustomEvent<{ href?: string }>).detail?.href
      if (href === '#top') enablePlayback()
    }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) resumeIfEnabled()
    }, { rootMargin: '160px 0px', threshold: .01 })
    const initialTimer = skipIntro ? window.setTimeout(enablePlayback, 180) : 0

    observer.observe(video)
    video.addEventListener('loadeddata', resumeIfEnabled)
    video.addEventListener('canplay', resumeIfEnabled)
    document.addEventListener('visibilitychange', enablePlayback)
    document.addEventListener('pointerdown', enablePlayback, true)
    document.addEventListener('touchstart', enablePlayback, { capture: true, passive: true })
    document.addEventListener('keydown', enablePlayback, true)
    window.addEventListener('pageshow', resumeIfEnabled)
    window.addEventListener('focus', resumeIfEnabled)
    window.addEventListener('portfolio:intro-complete', enablePlayback)
    window.addEventListener(PORTFOLIO_NAVIGATION_EVENT, onNavigation)

    return () => {
      window.clearTimeout(initialTimer)
      observer.disconnect()
      video.removeEventListener('loadeddata', resumeIfEnabled)
      video.removeEventListener('canplay', resumeIfEnabled)
      document.removeEventListener('visibilitychange', enablePlayback)
      document.removeEventListener('pointerdown', enablePlayback, true)
      document.removeEventListener('touchstart', enablePlayback, true)
      document.removeEventListener('keydown', enablePlayback, true)
      window.removeEventListener('pageshow', resumeIfEnabled)
      window.removeEventListener('focus', resumeIfEnabled)
      window.removeEventListener('portfolio:intro-complete', enablePlayback)
      window.removeEventListener(PORTFOLIO_NAVIGATION_EVENT, onNavigation)
    }
  }, [requestPlayback, skipIntro])

  const replayGreeting = () => {
    const video = videoRef.current
    if (!video) return
    playbackEnabled.current = true
    video.currentTime = 0
    video.play().catch(() => undefined)
  }

  return <section id="top" className="hero">
    <div className="hero-kicker hero-kicker-location"><span>SHANGHAI</span></div>
    <div className="hero-content">
      <div className="hero-copy">
        <motion.p className="hero-eyebrow" initial={skipIntro ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: introDelay, duration: .55 }}>HELLO, MY NAME IS</motion.p>
        <h1 aria-label="张雅书">
          {['张', '雅', '书'].map((character, index) => <span className="hero-character-mask" key={character}><motion.i initial={skipIntro ? false : { y: '118%', rotate: index === 1 ? 4 : -3, opacity: 0 }} animate={{ y: 0, rotate: 0, opacity: 1 }} transition={{ delay: introDelay + .06 + index * .08, duration: .78, ease: [.22, 1,.36,1] }}>{character}</motion.i></span>)}
        </h1>
        <motion.div className="hero-intro" initial={skipIntro ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: introDelay + .38, duration: .58 }}>
          <p className="hero-role">活动运营 / 视觉内容 / 创意实践</p>
          <p>从活动创意到视觉呈现，把想法真正做出来。</p>
        </motion.div>
      </div>
      <motion.div className="hero-actions" initial={skipIntro ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: introDelay + .48, duration: .55 }}>
        <a className="hero-action is-primary" href="#work-index" onClick={event => requestPageTransition(event, '#work-index')}><span>探索作品</span><ArrowRight aria-hidden="true" /></a>
        <a className="hero-action" href="#about" onClick={event => requestPageTransition(event, '#about')}><span>关于我</span><ArrowDown aria-hidden="true" /></a>
      </motion.div>
    </div>
    <button type="button" className="hero-video" aria-label="重新播放张雅书人物打招呼动画" onClick={replayGreeting}>
      <video ref={videoRef} autoPlay muted loop playsInline preload="metadata" poster="./assets/hero/zhang-yashu-hero-poster.webp" disablePictureInPicture>
        <source src="./assets/hero/zhang-yashu-hero.mp4" type="video/mp4" />
      </video>
    </button>
  </section>
}
