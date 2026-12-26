"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Featured image + explainer-video play button/modal for the 45 plugin
 * and 45 template product pages. Video files follow the contract paths
 *   /assets/videos/{plugins,templates}/<slug>.mp4 | .vtt | .txt | .jpg
 * passed in as props from the server page so the static-export relativizer
 * rewrites them depth-relative in the extracted static bundle.
 * Modal styling reuses the promo dl-head pattern (see globals.css
 * #pluginVideoModal, mirroring #videoModal).
 */
export default function PluginVideo({
  slug,
  name,
  tagline,
  verticalName,
  imageSrc,
  videoSrc,
  captionsSrc,
  transcriptSrc,
  uploadedVideoSrc = "",
  uploadedPosterSrc = "",
  posterSrc: defaultPosterSrc = "",
  explainerLabel = "Plugin Explainer Video",
}: {
  slug: string;
  name: string;
  tagline: string;
  verticalName: string;
  imageSrc: string;
  /** Default generated explainer (45 plugins + 45 templates); null otherwise. */
  videoSrc: string | null;
  captionsSrc: string | null;
  transcriptSrc: string | null;
  /** Admin-uploaded featured video; overrides the default explainer. */
  uploadedVideoSrc?: string;
  uploadedPosterSrc?: string;
  /** Poster for the default explainer; defaults to the featured image. */
  posterSrc?: string;
  explainerLabel?: string;
}) {
  // Demo/static admin saves in this browser (mkt-admin-demo-v2); an uploaded
  // featured video there overrides the default explainer on this page.
  const [demoVideo, setDemoVideo] = useState("");
  const [demoPoster, setDemoPoster] = useState("");
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("mkt-admin-demo-v2") || "null");
      if (!saved || saved.mode === "mysql" || !Array.isArray(saved.products)) return;
      const product = saved.products.find((x: { slug?: string }) => x.slug === slug);
      if (product?.featuredVideo) setDemoVideo(String(product.featuredVideo));
      if (product?.featuredVideoPoster) setDemoPoster(String(product.featuredVideoPoster));
    } catch {
      /* keep the server-rendered video */
    }
  }, [slug]);
  const rawOverride = demoVideo || uploadedVideoSrc;
  // A saved featuredVideo that is just the default explainer path (seeded
  // for the 45 templates) is not an admin upload: keep captions/transcript.
  const overrideVideo = rawOverride && rawOverride !== videoSrc ? rawOverride : "";
  const effectiveVideo = overrideVideo || videoSrc;
  const isUploaded = !!overrideVideo;
  const posterSrc =
    (demoPoster && demoPoster !== defaultPosterSrc ? demoPoster : "") ||
    (uploadedPosterSrc && uploadedPosterSrc !== defaultPosterSrc ? uploadedPosterSrc : "") ||
    defaultPosterSrc ||
    imageSrc;
  const [open, setOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const playRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const close = useCallback(() => {
    const video = videoRef.current;
    if (video) {
      video.pause();
    }
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    setFullscreen(false);
    setOpen(false);
  }, []);

  const toggleFullscreen = useCallback(() => {
    const box = boxRef.current;
    if (!box) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
      return;
    }
    if (box.classList.contains("modal-fullscreen")) {
      box.classList.remove("modal-fullscreen");
      setFullscreen(false);
      return;
    }
    if (box.requestFullscreen) {
      box.requestFullscreen().catch(() => {
        box.classList.add("modal-fullscreen");
        setFullscreen(true);
      });
    } else {
      box.classList.add("modal-fullscreen");
      setFullscreen(true);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const video = videoRef.current;
    if (video) {
      video.muted = false;
      const attempt = video.play();
      if (attempt) {
        attempt.catch(() => {
          // Autoplay with sound was blocked: fall back to muted autoplay so
          // the explainer still starts; controls let the viewer unmute.
          video.muted = true;
          video.play().catch(() => {});
        });
      }
    }

    const onFullscreenChange = () => {
      setFullscreen(
        document.fullscreenElement === boxRef.current ||
          !!boxRef.current?.classList.contains("modal-fullscreen"),
      );
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        // In real fullscreen the browser exits fullscreen on Esc first.
        if (document.fullscreenElement) return;
        if (boxRef.current?.classList.contains("modal-fullscreen")) {
          boxRef.current.classList.remove("modal-fullscreen");
          setFullscreen(false);
          return;
        }
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== "Tab" || !boxRef.current) return;
      const focusable = Array.from(
        boxRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], video[controls], summary, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown, true);

    return () => {
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      document.removeEventListener("keydown", onKeyDown, true);
      document.body.style.overflow = previousOverflow;
      playRef.current?.focus();
    };
  }, [open, close]);

  return (
    <>
      <div className="plugin-featured">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageSrc} alt={`${name} preview`} className="plugin-featured-img" />
        {effectiveVideo && (
          <button
            ref={playRef}
            type="button"
            className="plugin-play"
            aria-label={
              isUploaded
                ? `Play ${name} featured video`
                : `Play ${name} explainer video`
            }
            aria-haspopup="dialog"
            onClick={() => setOpen(true)}
          >
            <span className="plugin-play-circle" aria-hidden="true">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8 5.5v13l11-6.5z" />
              </svg>
            </span>
            <b>{isUploaded ? "Watch featured video" : "Watch explainer video"}</b>
          </button>
        )}
      </div>

      {open && (
        <div
          className="modal open"
          id="pluginVideoModal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pluginVideoTitle"
          aria-describedby="pluginVideoDescription"
          onClick={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <div className="modal-box" ref={boxRef}>
            <div className="dl-head">
              <div className="eyebrow">{isUploaded ? "Featured Video" : explainerLabel} · {verticalName}</div>
              <h2 id="pluginVideoTitle">{name}</h2>
              <p id="pluginVideoDescription">{tagline}</p>
              <div className="modal-actions">
                <button
                  className="modal-btn fullscreen-toggle"
                  type="button"
                  aria-label={fullscreen ? "Exit full screen" : "Make modal full screen"}
                  aria-pressed={fullscreen}
                  title={fullscreen ? "Exit full screen" : "Full screen"}
                  onClick={toggleFullscreen}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M8 3H5a2 2 0 0 0-2 2v3" />
                    <path d="M16 3h3a2 2 0 0 1 2 2v3" />
                    <path d="M8 21H5a2 2 0 0 1-2-2v-3" />
                    <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
                  </svg>
                  <span>Full screen</span>
                </button>
                <button
                  ref={closeRef}
                  className="x"
                  type="button"
                  aria-label="Close"
                  onClick={close}
                >
                  ✕
                </button>
              </div>
            </div>
            <video
              ref={videoRef}
              controls
              playsInline
              preload="metadata"
              poster={posterSrc.startsWith("data:") || posterSrc.startsWith("http") || posterSrc.startsWith("/") || posterSrc.startsWith(".") ? posterSrc : `/${posterSrc}`}
              aria-label={`${name} ${isUploaded ? "featured" : "explainer"} video`}
            >
              <source src={effectiveVideo || ""} type={effectiveVideo?.startsWith("data:video/webm") || effectiveVideo?.endsWith(".webm") ? "video/webm" : "video/mp4"} />
              {!isUploaded && captionsSrc && (
                <track
                  kind="captions"
                  src={captionsSrc}
                  srcLang="en"
                  label="English captions"
                  default
                />
              )}
              Your browser does not support the video tag.
              {!isUploaded && transcriptSrc && (
                <>
                  {" "}
                  <a href={transcriptSrc}>Read the transcript</a>.
                </>
              )}
            </video>
            {!isUploaded && transcriptSrc && (
              <div className="plugin-video-transcript">
                <details>
                  <summary>Transcript</summary>
                  <p>
                    <a href={transcriptSrc} target="_blank" rel="noreferrer">
                      Read the {name} explainer transcript (text file)
                    </a>
                  </p>
                </details>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
