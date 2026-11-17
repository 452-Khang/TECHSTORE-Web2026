import { memo, useEffect, useRef, useState } from 'react';
import { animate, domAnimation, LazyMotion, m, useInView } from 'framer-motion';

const messages = [
  'FREESHIP TOÀN QUỐC',
  'GIAO NHANH 2H',
  'PHỤ KIỆN CHÍNH HÃNG',
  'LAPTOP - SMARTPHONE',
  'DEAL HOT MỖI NGÀY',
];

const layers = [
  { id: 'near', duration: 90, opacity: 0.09, position: 'top-[8%]', messages },
  { id: 'far', duration: 135, opacity: 0.055, position: 'bottom-[16%]', messages: [...messages.slice(2), ...messages.slice(0, 2)] },
];

function MarqueeLayer({ layer, active, reducedMotion }) {
  const trackRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    if (reducedMotion) {
      trackRef.current.style.transform = 'translate3d(0, 0, 0)';
      return;
    }

    // Equal-width copies make -50% exactly one full group, with no seam.
    // Animate the native transform so capable browsers can run it on the compositor.
    const animation = animate(trackRef.current, { transform: ['translate3d(0%, 0, 0)', 'translate3d(-50%, 0, 0)'] }, {
      duration: layer.duration,
      ease: 'linear',
      repeat: Infinity,
      repeatType: 'loop',
    });
    animationRef.current = animation;
    return () => {
      animation.cancel();
      animationRef.current = null;
    };
  }, [layer.duration, reducedMotion]);

  useEffect(() => {
    if (active && !reducedMotion) animationRef.current?.play();
    else animationRef.current?.pause();
  }, [active, reducedMotion]);

  return (
    <div className={`absolute inset-x-0 overflow-hidden blur-[0.35px] ${layer.position}`} style={{ opacity: layer.opacity }} data-marquee-layer={layer.id}>
      <m.div
        ref={trackRef}
        className="flex w-max font-extrabold uppercase leading-[1.15] tracking-[-0.045em] text-[clamp(64px,12vw,96px)] md:text-[clamp(120px,12vw,180px)]"
        style={{ willChange: active && !reducedMotion ? 'transform' : 'auto' }}
        data-marquee-track={layer.id}
      >
        {[0, 1].map((copy) => (
          <div className="flex shrink-0 items-center gap-12 pr-12 md:gap-20 md:pr-20" key={copy} data-marquee-group="">
            {layer.messages.map((message) => (
              <span className="flex shrink-0 items-center gap-12 whitespace-nowrap md:gap-20" key={message}>
                <span className="bg-gradient-to-r from-blue-500 via-cyan-400 to-purple-500 bg-clip-text text-transparent">{message}</span>
                <span className="h-3 w-3 shrink-0 rounded-full bg-gradient-to-br from-blue-500 via-cyan-400 to-purple-500 md:h-4 md:w-4" />
              </span>
            ))}
          </div>
        ))}
      </m.div>
    </div>
  );
}

function HeroMarqueeBackground({ paused = false }) {
  const rootRef = useRef(null);
  const inView = useInView(rootRef);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);

  useEffect(() => {
    // Listen directly so a preference change also stops an already-running loop.
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    function updateMotion() { setReducedMotion(media.matches); }
    media.addEventListener('change', updateMotion);
    return () => media.removeEventListener('change', updateMotion);
  }, []);

  useEffect(() => {
    function updateVisibility() { setPageVisible(!document.hidden); }
    document.addEventListener('visibilitychange', updateVisibility);
    return () => document.removeEventListener('visibilitychange', updateVisibility);
  }, []);

  return (
    <LazyMotion features={domAnimation}>
      <div
        ref={rootRef}
        aria-hidden="true"
        className="hero-marquee-background pointer-events-none absolute inset-0 z-0 select-none overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
      >
        {layers.map((layer) => <MarqueeLayer key={layer.id} layer={layer} active={inView && pageVisible && !paused} reducedMotion={reducedMotion} />)}
      </div>
    </LazyMotion>
  );
}

export default memo(HeroMarqueeBackground);
