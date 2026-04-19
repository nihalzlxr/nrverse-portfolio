import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';

const ScrollContext = createContext();

export const ScrollProvider = ({ children }) => {
  const [scrollData, setScrollData] = useState({
    scrollProgress: 0,
    zone: 0,
    zoneProgress: 0,
  });

  const lenisRef = useRef(null);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      smoothTouch: false,
      touchMultiplier: 2,
    });

    lenisRef.current = lenis;

    function update(time) {
      lenis.raf(time * 1000);
    }

    gsap.ticker.add(update);

    lenis.on('scroll', ({ progress }) => {
      // Divide the scroll into 6 distinct zones (0 to 5)
      const zoneCount = 6;
      const rawZone = progress * zoneCount;
      const zone = Math.min(Math.floor(rawZone), zoneCount - 1);
      const zoneProgress = rawZone % 1;

      setScrollData({
        scrollProgress: progress,
        zone,
        zoneProgress,
      });
    });

    return () => {
      gsap.ticker.remove(update);
      lenis.destroy();
    };
  }, []);

  return (
    <ScrollContext.Provider value={{ ...scrollData, lenis: lenisRef.current }}>
      {children}
    </ScrollContext.Provider>
  );
};

export const useScroll = () => useContext(ScrollContext);
