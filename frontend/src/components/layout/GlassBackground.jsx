import { useEffect, useRef } from 'react';

export default function GlassBackground() {
  const ref = useRef(null);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          if (ref.current) {
            const y = window.scrollY || document.documentElement.scrollTop;
            ref.current.style.transform = `translate3d(0, ${y * 0.12}px, 0)`;
          }
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="glass-bg" ref={ref} aria-hidden="true">
      {/* 3D spheres */}
      {[1, 2, 3, 4, 5].map(i => (
        <div key={i} className={`glass-bg__sphere glass-bg__sphere--${i}`}>
          <div className="glass-bg__sphere-highlight" />
        </div>
      ))}

      {/* Ambient glows */}
      <div className="glass-bg__glow glass-bg__glow--1" />
      <div className="glass-bg__glow glass-bg__glow--2" />
      <div className="glass-bg__glow glass-bg__glow--3" />

      {/* Floating particles */}
      <div className="glass-bg__particle glass-bg__particle--1" />
      <div className="glass-bg__particle glass-bg__particle--2" />
      <div className="glass-bg__particle glass-bg__particle--3" />
      <div className="glass-bg__particle glass-bg__particle--4" />
      <div className="glass-bg__particle glass-bg__particle--5" />
      <div className="glass-bg__particle glass-bg__particle--6" />

      {/* Dot grid */}
      <div className="glass-bg__grid" />
    </div>
  );
}
