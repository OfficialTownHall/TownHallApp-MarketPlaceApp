"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Review } from "@/lib/products";

/**
 * Rotating sample-review carousel at the bottom of each plugin page,
 * mirroring the promo homepage testimonials: 3 cards desktop / 2 tablet /
 * 1 phone, auto-rotate every 3.5s, arrows + dots, pause on
 * hover/focus/touch, no auto-rotation with prefers-reduced-motion.
 * Reviews are temporary sample reviews and are labelled as such.
 */
export default function PluginReviewsCarousel({
  reviews,
  productName,
  primary,
}: {
  reviews: Review[];
  productName: string;
  primary: string;
}) {
  const [index, setIndex] = useState(0);
  const [perView, setPerView] = useState(3);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);

  const maxIndex = Math.max(0, reviews.length - perView);

  useEffect(() => {
    const phone = window.matchMedia("(max-width: 620px)");
    const tablet = window.matchMedia("(max-width: 900px)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setPerView(phone.matches ? 1 : tablet.matches ? 2 : 3);
      setReduced(motion.matches);
    };
    update();
    phone.addEventListener("change", update);
    tablet.addEventListener("change", update);
    motion.addEventListener("change", update);
    return () => {
      phone.removeEventListener("change", update);
      tablet.removeEventListener("change", update);
      motion.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    setIndex((i) => Math.min(i, maxIndex));
  }, [maxIndex]);

  useEffect(() => {
    const measure = () => {
      const track = trackRef.current;
      const card = track?.children[0] as HTMLElement | undefined;
      if (!track || !card) return;
      const gap = parseFloat(getComputedStyle(track).gap) || 24;
      setStep(card.getBoundingClientRect().width + gap);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [perView, reviews.length]);

  const go = useCallback(
    (n: number) => setIndex(n > maxIndex ? 0 : n < 0 ? maxIndex : n),
    [maxIndex],
  );

  useEffect(() => {
    if (reduced || paused || maxIndex === 0) return;
    const timer = setInterval(() => {
      if (!document.hidden) go(index + 1);
    }, 3500);
    return () => clearInterval(timer);
  }, [reduced, paused, maxIndex, index, go]);

  if (!reviews.length) return null;

  return (
    <div
      className="plugin-review-shell"
      data-plugin-review-carousel
      aria-roledescription="carousel"
      aria-label={`${productName} temporary sample reviews`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setPaused(false);
      }}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      onPointerDown={() => setPaused(true)}
      onPointerUp={() => setPaused(false)}
      onPointerCancel={() => setPaused(false)}
    >
      <div className="plugin-review-viewport">
        <div
          className="plugin-review-track"
          ref={trackRef}
          style={{ transform: `translateX(${-index * step}px)` }}
        >
          {reviews.map((review, i) => (
            <article
              key={`${review.name}-${i}`}
              className="plugin-review-card"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${reviews.length}`}
              aria-hidden={i < index || i >= index + perView}
            >
              <div className="plugin-review-person">
                <span
                  className="plugin-review-avatar"
                  style={{ background: primary }}
                  aria-hidden="true"
                >
                  {review.initials}
                </span>
                <div>
                  <strong>{review.name}</strong>
                  <span>{review.role}</span>
                  {review.date && <span>{review.date}</span>}
                </div>
                <span className="sample-pill">Temporary sample</span>
              </div>
              <p
                className="plugin-review-stars"
                aria-label={`Rated ${review.rating.toFixed(1)} out of 5`}
              >
                {review.stars} <strong>{review.rating.toFixed(1)}</strong>
              </p>
              {review.title ? <h3 className="plugin-review-title">{review.title}</h3> : null}
              <blockquote>{review.text}</blockquote>
              <p className="plugin-review-meta">{review.meta}</p>
            </article>
          ))}
        </div>
      </div>
      <div className="plugin-review-controls">
        <button
          className="plugin-review-arrow"
          type="button"
          aria-label="Previous sample reviews"
          onClick={() => go(index - 1)}
        >
          ‹
        </button>
        <div className="plugin-review-dots" aria-label="Choose sample review">
          {Array.from({ length: maxIndex + 1 }, (_, i) => (
            <button
              key={i}
              type="button"
              className={`plugin-review-dot${i === index ? " active" : ""}`}
              aria-label={`Show sample review ${i + 1}`}
              aria-current={i === index ? "true" : undefined}
              onClick={() => go(i)}
            />
          ))}
        </div>
        <button
          className="plugin-review-arrow"
          type="button"
          aria-label="Next sample reviews"
          onClick={() => go(index + 1)}
        >
          ›
        </button>
      </div>
    </div>
  );
}
