"use client";

import { useState, useRef, useCallback } from "react";

export function ImageUploadButton({
  componentId,
  currentUrl,
  size = "md",
}: {
  componentId: string;
  currentUrl: string | null;
  size?: "sm" | "md";
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(currentUrl);
  const [dragOver, setDragOver] = useState(false);
  const [hoverPos, setHoverPos] = useState<{ top: number; left: number } | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  const showPreview = useCallback(() => {
    if (!btnRef.current || !preview) return;
    const rect = btnRef.current.getBoundingClientRect();
    setHoverPos({ top: rect.bottom + 8, left: rect.left });
  }, [preview]);

  const hidePreview = useCallback(() => setHoverPos(null), []);

  const sizeClass = size === "sm" ? "w-10 h-10 rounded" : "w-12 h-12 rounded-lg";
  const iconClass = size === "sm" ? "w-4 h-4" : "w-5 h-5";

  async function handleUpload(file: File) {
    if (!file.type.startsWith("image/")) return;
    setUploading(true);
    const form = new FormData();
    form.append("file", file);
    form.append("componentId", componentId);

    try {
      const res = await fetch("/api/upload", { method: "POST", body: form });
      if (!res.ok) {
        const err = await res.json();
        alert(err.error ?? "Upload failed");
        return;
      }
      const { imageUrl } = await res.json();
      setPreview(imageUrl);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="relative">
      <button
        ref={btnRef}
        type="button"
        onClick={() => fileRef.current?.click()}
        onMouseEnter={showPreview}
        onMouseLeave={hidePreview}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const file = e.dataTransfer.files[0];
          if (file) handleUpload(file);
        }}
        className={`relative shrink-0 ${sizeClass} border bg-zinc-50 hover:bg-zinc-100 transition-colors overflow-hidden flex items-center justify-center ${
          dragOver ? "border-zinc-900 ring-2 ring-zinc-900/20" : "border-zinc-200"
        }`}
        title={preview ? "Change image" : "Upload image"}
      >
        {uploading ? (
          <span className="text-[10px] text-zinc-400 animate-pulse">...</span>
        ) : preview ? (
          <img src={preview} alt="" loading="lazy" className="w-full h-full object-cover" />
        ) : (
          <svg className={`${iconClass} text-zinc-300`} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z" />
          </svg>
        )}
      </button>
      {hoverPos && preview && (
        <div
          className="fixed z-[9999] pointer-events-none"
          style={{ top: hoverPos.top, left: hoverPos.left }}
        >
          <div className="w-48 h-48 rounded-lg border border-zinc-200 bg-white shadow-lg overflow-hidden">
            <img src={preview} alt="" className="w-full h-full object-cover" />
          </div>
        </div>
      )}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleUpload(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}
