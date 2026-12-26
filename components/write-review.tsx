"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * "Write a Review" button + TownHall-style modal (same dl-head pattern as
 * the video modal) on plugin product pages. Submissions go to moderation
 * (PENDING in the admin Reviews queue) — never published instantly.
 * Demo/static: saved in this browser's admin queue (mkt-pending-reviews-v2,
 * merged by the admin panel) and labelled as such.
 */
export default function WriteReview({
  slug,
  productName,
  verticalName,
  productType = "Plugin",
}: {
  slug: string;
  productName: string;
  verticalName: string;
  productType?: "Plugin" | "Template";
}) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== "Tab" || !boxRef.current) return;
      const focusable = Array.from(
        boxRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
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
      document.removeEventListener("keydown", onKeyDown, true);
      document.body.style.overflow = previousOverflow;
      buttonRef.current?.focus();
    };
  }, [open, close]);

  function validate(): Record<string, string> {
    const next: Record<string, string> = {};
    if (!rating) next.rating = "Choose a star rating.";
    if (name.trim().length < 2) next.name = "Enter your name.";
    if (title.trim().length < 3) next.title = "Enter a review title.";
    if (body.trim().length < 10)
      next.body = "Write a little more (at least 10 characters).";
    return next;
  }

  function saveDemoReview() {
    try {
      const pending = JSON.parse(localStorage.getItem("mkt-pending-reviews-v2") || "[]");
      pending.push({
        id: `pending-${Date.now()}`,
        productSlug: slug,
        productTitle: productName,
        type: productType,
        name: name.trim(),
        role: role.trim(),
        title: title.trim(),
        rating,
        text: body.trim(),
        sample: false,
        temporary: false,
        status: "PENDING",
        submittedAt: new Date().toISOString(),
      });
      localStorage.setItem("mkt-pending-reviews-v2", JSON.stringify(pending));
    } catch {
      /* success message still explains moderation */
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      const firstKey = Object.keys(nextErrors)[0];
      document.getElementById(`write-review-${firstKey}`)?.focus();
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          slug,
          rating,
          name: name.trim(),
          role: role.trim(),
          title: title.trim(),
          body: body.trim(),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setErrors(data.errors || { form: data.error || "Submission failed. Please try again." });
        return;
      }
      if (data.mode !== "mysql") saveDemoReview();
      setSuccess(
        data.mode === "mysql"
          ? "Thank you — your review was submitted for moderation and will appear here after it is approved."
          : "Thank you — your review was submitted for moderation. In this demo it is saved in this browser's admin Reviews queue and will appear after approval.",
      );
    } catch {
      // Static export has no API: keep the pending review in this browser.
      saveDemoReview();
      setSuccess(
        "Thank you — your review was submitted for moderation. In this static demo it is saved in this browser's admin Reviews queue and will appear after approval.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const shownRating = hoverRating || rating;

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="btn write-review-btn"
        aria-haspopup="dialog"
        onClick={() => {
          setSuccess("");
          setOpen(true);
        }}
      >
        Write a Review
      </button>
      {open && (
        <div
          className="modal open"
          id="writeReviewModal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="writeReviewTitle"
          aria-describedby="writeReviewDescription"
          onClick={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <div className="modal-box" ref={boxRef}>
            <div className="dl-head">
              <div className="eyebrow">Write a Review · {verticalName}</div>
              <h2 id="writeReviewTitle">{productName}</h2>
              <p id="writeReviewDescription">
                Share how this {productType.toLowerCase()} works for your organization. Reviews are
                checked by a moderator before they appear on this page.
              </p>
              <div className="modal-actions">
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
            {success ? (
              <div className="write-review-body">
                <p className="write-review-success" role="status">
                  {success}
                </p>
                <button type="button" className="btn" onClick={close}>
                  Done
                </button>
              </div>
            ) : (
              <form className="write-review-body" onSubmit={submit} noValidate>
                <fieldset className="write-review-stars">
                  <legend>
                    Your rating <span aria-hidden="true">*</span>
                  </legend>
                  <div
                    role="radiogroup"
                    aria-label="Star rating"
                    id="write-review-rating"
                    tabIndex={-1}
                    onMouseLeave={() => setHoverRating(0)}
                  >
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={rating === value}
                        aria-label={`${value} star${value === 1 ? "" : "s"}`}
                        className={value <= shownRating ? "star on" : "star"}
                        onMouseEnter={() => setHoverRating(value)}
                        onFocus={() => setHoverRating(value)}
                        onBlur={() => setHoverRating(0)}
                        onClick={() => {
                          setRating(value);
                          setErrors((e) => ({ ...e, rating: "" }));
                        }}
                        onKeyDown={(event) => {
                          if (event.key === "ArrowRight" || event.key === "ArrowUp") {
                            event.preventDefault();
                            const next = Math.min(5, (rating || value) + 1);
                            setRating(next);
                          }
                          if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
                            event.preventDefault();
                            const next = Math.max(1, (rating || value) - 1);
                            setRating(next);
                          }
                        }}
                      >
                        ★
                      </button>
                    ))}
                    <span className="write-review-rating-label" aria-live="polite">
                      {shownRating ? `${shownRating} of 5 stars` : "Choose a rating"}
                    </span>
                  </div>
                  {errors.rating && (
                    <p className="write-review-error" role="alert">
                      {errors.rating}
                    </p>
                  )}
                </fieldset>
                <label>
                  Your name *
                  <input
                    id="write-review-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    aria-invalid={!!errors.name}
                    placeholder="Jane Smith"
                  />
                  {errors.name && (
                    <span className="write-review-error" role="alert">
                      {errors.name}
                    </span>
                  )}
                </label>
                <label>
                  Role / organization
                  <input
                    id="write-review-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    autoComplete="organization-title"
                    placeholder="Board Secretary · Example Cooperative"
                  />
                </label>
                <label>
                  Review title *
                  <input
                    id="write-review-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    aria-invalid={!!errors.title}
                    placeholder="Saves our team hours every month"
                  />
                  {errors.title && (
                    <span className="write-review-error" role="alert">
                      {errors.title}
                    </span>
                  )}
                </label>
                <label>
                  Your review *
                  <textarea
                    id="write-review-body"
                    rows={5}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    aria-invalid={!!errors.body}
                    placeholder={`What does this ${productType.toLowerCase()} help your organization do?`}
                  />
                  {errors.body && (
                    <span className="write-review-error" role="alert">
                      {errors.body}
                    </span>
                  )}
                </label>
                {errors.form && (
                  <p className="write-review-error" role="alert">
                    {errors.form}
                  </p>
                )}
                <div className="write-review-actions">
                  <button type="submit" className="btn" disabled={submitting}>
                    {submitting ? "Submitting…" : "Submit review for moderation"}
                  </button>
                  <button type="button" className="btn ghost" onClick={close}>
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
