import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollManager() {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({
        top: 0,
        behavior: "instant",
      });

      return;
    }

    let frameId;
    let attempts = 0;

    function scrollToSection() {
      const id = hash.slice(1);
      const target = document.getElementById(id);

      if (target) {
        const reducedMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;

        target.scrollIntoView({
          behavior: reducedMotion ? "instant" : "smooth",
          block: "start",
        });

        return;
      }

      if (attempts < 30) {
        attempts += 1;

        frameId = window.requestAnimationFrame(
          scrollToSection
        );
      }
    }

    frameId = window.requestAnimationFrame(
      scrollToSection
    );

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [pathname, hash, key]);

  return null;
}