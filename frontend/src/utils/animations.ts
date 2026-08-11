import gsap from 'gsap';

export const animateHeroEntrance = (target: string | Element) => {
  return gsap.fromTo(
    target,
    { opacity: 0, y: 30, scale: 0.98 },
    {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 0.8,
      ease: 'power3.out',
      stagger: 0.15,
    }
  );
};

export const animateMetricsCards = (targets: string | Element[] | NodeListOf<Element>) => {
  return gsap.fromTo(
    targets,
    { opacity: 0, y: 25, scale: 0.95 },
    {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 0.6,
      stagger: 0.1,
      ease: 'back.out(1.4)',
    }
  );
};

export const animateTableRows = (targets: string | Element[] | NodeListOf<Element>) => {
  return gsap.fromTo(
    targets,
    { opacity: 0, x: -15 },
    {
      opacity: 1,
      x: 0,
      duration: 0.4,
      stagger: 0.04,
      ease: 'power2.out',
    }
  );
};

export const animateBadgePulse = (target: string | Element) => {
  return gsap.to(target, {
    scale: 1.05,
    repeat: 1,
    yoyo: true,
    duration: 0.3,
    ease: 'power1.inOut',
  });
};
