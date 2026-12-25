"use client";
import { useState } from "react";

export default function CopyBlock({ title, code }: { title: string; code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-4 max-w-full overflow-hidden rounded-2xl border border-slate-200">
      <div className="flex items-center justify-between bg-[#0d1b2e] px-4 py-2">
        <span className="text-sm font-bold text-white">{title}</span>
        <button
          type="button"
          className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white hover:bg-white/20"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(code);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            } catch {
              setCopied(false);
            }
          }}
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      <pre className="max-w-full overflow-x-auto bg-[#f4f8fc] p-4 text-sm leading-relaxed text-slate-800">
        <code>{code}</code>
      </pre>
    </div>
  );
}
