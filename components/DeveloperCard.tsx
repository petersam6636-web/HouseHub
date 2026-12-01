import Image from "next/image";

export default function DeveloperCard() {
  return (
    <div className="relative mx-auto w-full max-w-[280px] pt-12">
      <div className="relative rounded-2xl border border-blue-300/20 bg-[#0B1424] px-5 pb-6 pt-16 text-center shadow-2xl shadow-black/30">
        <div className="absolute left-1/2 top-0 z-20 h-24 w-24 -translate-x-1/2 -translate-y-1/2">
          <div className="relative h-full w-full overflow-hidden rounded-2xl border-4 border-[#0B1424] bg-[#101827] shadow-xl">
            <Image
              src="/dev_craft.png"
              alt="DevCraft"
              fill
              priority
              className="object-contain p-2"
              sizes="96px"
            />
          </div>
        </div>

        <div className="space-y-2">
          <h3
            id="developer-card-title"
            className="text-lg font-bold tracking-wide text-white"
          >
            DevCraft
          </h3>
          <p className="text-sm font-medium text-blue-300">
            Application Developer
          </p>
          <p className="text-xs leading-relaxed text-slate-400">
            Building thoughtful digital experiences with creativity, precision,
            and purpose.
          </p>
        </div>

        <div className="mt-5 flex items-center justify-center gap-3">
          <a
            href="https://github.com/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-400 transition hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-300"
          >
            <span className="text-xs font-bold">GH</span>
          </a>
          <a
            href="https://www.linkedin.com/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-400 transition hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-300"
          >
            <span className="text-xs font-bold">in</span>
          </a>
          <a
            href="https://www.google.com/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Website"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-400 transition hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-300"
          >
            <span className="text-xs font-bold">↗</span>
          </a>
        </div>
      </div>
    </div>
  );
}
