"use client";
import { useEffect, useRef, useState } from "react";
import type { WorkImage } from "@/lib/content";

const BATCH = 12;

/** 單張作品：先顯示模糊縮圖占位（依原圖比例，不會跳版），進到畫面附近才載入，載完淡入。 */
function Tile({ item, alt, onOpen }: { item: WorkImage; alt: string; onOpen: () => void }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <button type="button" onClick={onOpen}
      className="group mb-3 sm:mb-4 block w-full break-inside-avoid overflow-hidden rounded-xl bg-line/40 focus-visible:outline-2 focus-visible:outline-indigo"
      style={{ aspectRatio: `${item.w} / ${item.h}`, backgroundImage: `url(${item.blur})`, backgroundSize: "cover", backgroundPosition: "center" }}>
      <img src={item.src} alt={alt} width={item.w} height={item.h} loading="lazy" decoding="async"
        onLoad={() => setLoaded(true)}
        className={`h-full w-full object-cover transition duration-700 group-hover:scale-[1.03] ${loaded ? "opacity-100 blur-0" : "opacity-0 blur-sm"}`} />
    </button>
  );
}

/** 瀑布流作品牆：一次先放 12 張，捲到底部附近再自動補下一批；點圖放大檢視。 */
export default function WorksGallery({ items, name }: { items: WorkImage[]; name: string }) {
  const [count, setCount] = useState(Math.min(BATCH, items.length));
  const [open, setOpen] = useState<number | null>(null);
  const sentinel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sentinel.current;
    if (!el || count >= items.length) return;
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) setCount((c) => Math.min(c + BATCH, items.length));
    }, { rootMargin: "600px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [count, items.length]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % items.length));
      if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i - 1 + items.length) % items.length));
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [open, items.length]);

  const alt = (i: number) => items[i].caption || `${name} 作品 ${i + 1}`;

  return (
    <>
      <div className="columns-2 md:columns-3 gap-3 sm:gap-4">
        {items.slice(0, count).map((it, i) => (
          <Tile key={it.src} item={it} alt={alt(i)} onOpen={() => setOpen(i)} />
        ))}
      </div>
      {count < items.length && (
        <div ref={sentinel} className="py-6 text-center text-sm text-muted">載入更多作品…</div>
      )}
      <p className="mt-2 text-xs text-muted">共 {items.length} 件作品照片，點圖片可放大檢視。</p>

      {open !== null && (
        <div role="dialog" aria-modal="true" aria-label={alt(open)} onClick={() => setOpen(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4">
          <img src={items[open].src} alt={alt(open)} className="max-h-[88vh] max-w-full rounded-lg object-contain" onClick={(e) => e.stopPropagation()} />
          <button type="button" aria-label="關閉" onClick={() => setOpen(null)}
            className="absolute right-4 top-4 rounded-full bg-white/10 px-3 py-1.5 text-white hover:bg-white/20">✕</button>
          <button type="button" aria-label="上一張" onClick={(e) => { e.stopPropagation(); setOpen((open - 1 + items.length) % items.length); }}
            className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 px-3 py-2 text-2xl text-white hover:bg-white/20">‹</button>
          <button type="button" aria-label="下一張" onClick={(e) => { e.stopPropagation(); setOpen((open + 1) % items.length); }}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 px-3 py-2 text-2xl text-white hover:bg-white/20">›</button>
          <div className="absolute bottom-4 left-0 right-0 text-center text-sm text-white/60">{open + 1} / {items.length}</div>
        </div>
      )}
    </>
  );
}
