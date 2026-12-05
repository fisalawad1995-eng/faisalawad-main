import { LazyNoodles } from "@/components/noodles/lazy-noodles";

export function Simulation() {
  return (
    <section id="simulation" aria-labelledby="simulation-title" className="w-full scroll-mt-24 flex flex-col items-center">
      <div className="w-full text-center mb-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold mb-3 shadow-lg shadow-amber-950/30">
          <span className="text-sm" aria-hidden="true">
            🍜
          </span>
          <span>Real-Time 3D Culinary Simulation</span>
        </div>
        <h2 id="simulation-title" className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-white tracking-tight">
          Interactive 3D Noodle Bowl: Ramen & Pasta
        </h2>
        <p className="mt-2.5 text-slate-300 text-xs sm:text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
          A delicious 3D bowl of freshly cooked noodles with ceramic donburi, shimmering savory broth, and wooden
          chopsticks. Use the on-screen dock to lift noodles out of the bowl, toggle soft-boiled egg, nori, narutomaki,
          and scallions, adjust hot rising steam, and orbit in full 360°.
        </p>
      </div>

      <LazyNoodles />
    </section>
  );
}
