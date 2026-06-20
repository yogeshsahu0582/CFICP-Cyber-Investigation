import { useEffect, useState } from "react";

const IMAGES = [
  {
    src: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1600&q=80",
    caption: "Police Case Feed",
  },
  {
    src: "https://images.unsplash.com/photo-1614064641938-3bbee52942c7?auto=format&fit=crop&w=1600&q=80",
    caption: "Digital Case Map",
  },
  {
    src: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=1600&q=80",
    caption: "National Fraud Watch",
  },
];

export function HeroSlider() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((p) => (p + 1) % IMAGES.length), 2000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-primary/30 neon-border" style={{ aspectRatio: "16/7" }}>
      {IMAGES.map((img, idx) => (
        <img
          key={img.src}
          src={img.src}
          alt={img.caption}
          loading={idx === 0 ? "eager" : "lazy"}
          className="absolute inset-0 h-full w-full object-cover transition-opacity duration-700"
          style={{ opacity: i === idx ? 1 : 0 }}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/30 to-transparent" />
      <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-widest text-primary">Live Feed</div>
          <div className="text-lg font-bold text-foreground md:text-2xl">{IMAGES[i].caption}</div>
        </div>
        <div className="flex gap-1.5">
          {IMAGES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setI(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${i === idx ? "w-8 bg-primary" : "w-2 bg-foreground/40"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
