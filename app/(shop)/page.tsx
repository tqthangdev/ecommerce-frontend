import Link from "next/link";
import { ArrowRight, ShieldCheck, Truck, Headphones } from "lucide-react";
import ProductSlider from "@/components/product/ProductSlider";

const benefits = [
  { icon: Truck, title: "Fast delivery", description: "Convenient delivery to your door" },
  { icon: ShieldCheck, title: "Secure shopping", description: "A checkout experience you can trust" },
  { icon: Headphones, title: "Here to help", description: "Support when you need it" },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[var(--background)]">
      <section className="relative isolate overflow-hidden bg-slate-950 text-white">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_75%_15%,rgba(59,130,246,0.28),transparent_42%),radial-gradient(ellipse_at_5%_100%,rgba(14,165,233,0.16),transparent_38%)]" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1.15fr_0.85fr] lg:py-32">
          <div>
            <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-blue-200">
              DISCOVER SHOPORA
            </span>
            <h1 className="mt-7 max-w-3xl text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Good finds.
              <span className="block text-blue-300">Better everyday.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
              Discover thoughtful picks across the things you use, wear and love.
              A simpler way to find something worth bringing home.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/products" className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-blue-50">
                Explore products <ArrowRight size={17} />
              </Link>
              <span className="text-sm text-slate-400">A little something for every day</span>
            </div>
          </div>
          <div className="relative hidden min-h-[320px] items-center justify-center lg:flex">
            <div className="absolute h-72 w-72 rounded-full border border-white/10" />
            <div className="absolute h-56 w-56 rounded-full border border-white/10" />
            <div className="relative grid h-64 w-64 rotate-[-7deg] place-items-center rounded-[2rem] border border-white/15 bg-gradient-to-br from-white/15 to-white/5 shadow-2xl backdrop-blur">
              <div className="text-center">
                <div className="mx-auto mb-5 grid h-20 w-20 place-items-center rounded-3xl bg-blue-400/20 text-4xl">✦</div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-200">Shopora</p>
                <p className="mt-2 text-2xl font-semibold">Find your<br />next favorite.</p>
              </div>
            </div>
            <div className="absolute bottom-5 right-2 rounded-2xl border border-white/10 bg-white/10 px-5 py-4 backdrop-blur">
              <p className="text-xs text-slate-300">Curated for everyday</p>
              <p className="mt-1 text-sm font-semibold">Discover something new</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">Picked for you</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Featured products</h2>
            <p className="mt-2 text-sm text-slate-500">Discover the latest additions to the store.</p>
          </div>
          <Link href="/products" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 transition hover:text-blue-900">
            View all <ArrowRight size={16} />
          </Link>
        </div>
        <ProductSlider />
      </section>

      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-9 sm:grid-cols-3 sm:px-8">
          {benefits.map(({ icon: Icon, title, description }) => (
            <div key={title} className="flex items-center gap-4">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-blue-50 text-blue-700">
                <Icon size={20} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
                <p className="mt-1 text-xs text-slate-500">{description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
