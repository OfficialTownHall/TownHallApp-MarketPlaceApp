"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Screenshots gallery + lightbox. For plugins these are the activated
 * admin-panel (-admin) and member-facing (-front) screenshots with
 * captions naming the settings/data shown. Keyboard: Esc closes,
 * ArrowLeft/ArrowRight move; focus returns to the thumbnail.
 */
export default function ProductGallery({
  images,
  title,
  captions = [],
}: {
  images: string[];
  title: string;
  captions?: string[];
}) {
  const [open, setOpen] = useState<number | null>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open === null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((open + 1) % images.length);
      if (e.key === "ArrowLeft") setOpen((open - 1 + images.length) % images.length);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, images.length]);

  const close = () => {
    const index = open;
    setOpen(null);
    if (index !== null) thumbRefs.current[index]?.focus();
  };
  const src = (s: string) =>
    s.startsWith("http") || s.startsWith("data:") ? s : "/" + s.replace(/^\//, "");
  const caption = (i: number) => captions[i] || `${title} screenshot ${i + 1}`;

  return (
    <>
      <h3 className="mt-7 text-xl font-bold text-slate-900">Screenshots</h3>
      <div className="product-gallery">
        {images.map((img, i) => (
          <figure key={img + i} className="product-gallery-item">
            <button
              ref={(el) => {
                thumbRefs.current[i] = el;
              }}
              type="button"
              onClick={() => setOpen(i)}
              aria-label={`Open screenshot: ${caption(i)}`}
              aria-haspopup="dialog"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src(img)} alt={caption(i)} loading="lazy" />
            </button>
            {captions[i] && <figcaption>{captions[i]}</figcaption>}
          </figure>
        ))}
      </div>
      {open !== null && (
        <figure
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${title} screenshot lightbox`}
          onClick={close}
        >
          <button ref={closeRef} className="close" aria-label="Close" onClick={close}>
            ✕
          </button>
          <button
            className="prev"
            aria-label="Previous image"
            onClick={(e) => {
              e.stopPropagation();
              setOpen((open - 1 + images.length) % images.length);
            }}
          >
            ‹
          </button>
          <div onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src(images[open])} alt={caption(open)} />
            <figcaption>
              {caption(open)} — {open + 1} of {images.length}
            </figcaption>
          </div>
          <button
            className="next"
            aria-label="Next image"
            onClick={(e) => {
              e.stopPropagation();
              setOpen((open + 1) % images.length);
            }}
          >
            ›
          </button>
        </figure>
      )}
    </>
  );
}
