"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Top-bar My Downloads dropdown — only for signed-in users.
 * Hidden entirely when logged out (the /account/downloads route itself
 * stays auth-gated). Session sources: MySQL session via /api/auth/me,
 * or the browser-demo session saved by the auth pages.
 */
export default function TopbarDownloads() {
  const [signedIn, setSignedIn] = useState(false);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let cancelled = false;
    const demoSession = () => {
      try {
        return !!(
          localStorage.getItem("mkt-auth-demo-session") ||
          sessionStorage.getItem("mkt-auth-demo-session")
        );
      } catch {
        return false;
      }
    };
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        if (data?.user) setSignedIn(true);
        else if (data?.mode !== "mysql") setSignedIn(demoSession());
      })
      .catch(() => {
        if (!cancelled) setSignedIn(demoSession());
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!signedIn) return null;

  return (
    <>
      <span className="topbar-divider" aria-hidden="true"></span>
      <span className="topbar-downloads" ref={ref}>
        <button
          type="button"
          className="topbar-auth topbar-downloads-btn"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <svg
            width={15}
            height={15}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 3v12" />
            <path d="m7 10 5 5 5-5" />
            <path d="M4 21h16" />
          </svg>
          My Downloads
          <svg
            width={12}
            height={12}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
        {open && (
          <span className="topbar-downloads-menu" role="menu">
            <a role="menuitem" href="/account/downloads">
              My Downloads
            </a>
            <a role="menuitem" href="/account/downloads">
              Purchases &amp; API Keys
            </a>
            <a role="menuitem" href="/account/documentation">
              Documentation
            </a>
          </span>
        )}
      </span>
    </>
  );
}
