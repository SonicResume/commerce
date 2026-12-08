import { Link } from "react-router-dom";
import {
  ArrowUpRight, ArrowRight, Sparkles,
  PenLine, Music2, AudioLines,
  Clapperboard, Image, Check
} from "lucide-react";

export default function LandingPage() {
  return (
    <main className="overflow-hidden bg-[#FAF9F5] text-[#163B40]">

      {/* HERO */}
      <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 lg:grid-cols-2 lg:px-12 lg:py-24">

        <div>
          <div className="mb-7 inline-flex items-center gap-2 rounded-full bg-[#E3EFEB] px-4 py-2 text-xs font-semibold tracking-wide text-[#28665F]">
            <Sparkles size={14} />
            THE CREATIVE BUSINESS WORKSPACE
          </div>

          <h1 className="text-[48px] font-bold leading-[1.05] tracking-[-0.045em] sm:text-[64px] lg:text-[76px]">
            Good ideas.
            <br />
            <span className="text-[#398F83]">
              Great content.
            </span>
          </h1>

          <p className="mt-6 max-w-md text-lg leading-relaxed text-[#617675]">
            Write smarter, market your business and bring
            your creative projects to life with NOAH Ink.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              to="/login"
              className="inline-flex items-center gap-3 rounded-full bg-[#216C64] px-7 py-4 font-semibold text-white shadow-lg shadow-teal-900/10 transition hover:bg-[#184F49]"
            >
              Start Creating
              <ArrowRight size={18} />
            </Link>

            <Link
              to="/creative-studio"
              className="inline-flex items-center gap-2 rounded-full border border-[#A6C3BC] px-7 py-4 font-semibold transition hover:bg-[#E3EFEB]"
            >
              Explore Media
              <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>

        {/* HERO ARTWORK */}
        <div className="relative flex min-h-[430px] items-center justify-center overflow-hidden rounded-[36px] bg-[#CDE5DC] p-8">

          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#EAF5E9]" />
          <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-[#A8D0C1]" />

          {/* Editorial workspace illustration */}
          <div className="relative z-10 w-full max-w-[390px] -rotate-3 rounded-2xl border border-white bg-white p-6 shadow-2xl shadow-teal-900/15">

            <div className="flex items-center justify-between border-b border-[#E8EEEA] pb-4">
              <div className="flex items-center gap-2">
                <div className="rounded-lg bg-[#E0F0E8] p-2">
                  <PenLine size={18} className="text-[#398F83]" />
                </div>
                <span className="text-sm font-bold">NOAH Ink</span>
              </div>

              <div className="flex gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#D9A76A]" />
                <span className="h-2 w-2 rounded-full bg-[#A8D0C1]" />
                <span className="h-2 w-2 rounded-full bg-[#398F83]" />
              </div>
            </div>

            <div className="mt-6 text-xs font-semibold uppercase tracking-widest text-[#398F83]">
              Product description
            </div>

            <h2 className="mt-3 text-3xl font-bold tracking-tight">
              Made to inspire.
            </h2>

            <div className="mt-5 space-y-3">
              <div className="h-2.5 w-full rounded-full bg-[#E3EBE7]" />
              <div className="h-2.5 w-[90%] rounded-full bg-[#E3EBE7]" />
              <div className="h-2.5 w-[75%] rounded-full bg-[#E3EBE7]" />
            </div>

            <div className="mt-6 rounded-xl bg-[#F3F7F2] p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#28665F]">
                <Sparkles size={16} />
                Refine your content
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {["Rewrite", "Expand", "Polish"].map(item => (
                  <span
                    key={item}
                    className="rounded-full bg-white px-3 py-1.5 text-xs text-[#617675]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Floating decorative element */}
          <div className="absolute bottom-7 right-5 z-20 rotate-6 rounded-2xl bg-[#F3D8A8] p-4 shadow-xl sm:right-9">
            <Check size={24} className="text-[#77572D]" />
            <p className="mt-2 text-xs font-bold text-[#77572D]">
              Ready to publish
            </p>
          </div>
        </div>
      </section>

      {/* CAPABILITIES STRIP */}
      <section className="border-y border-[#DCE6DE] bg-[#F0F4EC]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-10 gap-y-4 px-6 py-6 text-sm font-medium text-[#56736B]">
          <span>E-Commerce</span>
          <span className="text-[#9DB8A9]">✦</span>
          <span>Digital Marketing</span>
          <span className="text-[#9DB8A9]">✦</span>
          <span>SEO & Blogs</span>
          <span className="text-[#9DB8A9]">✦</span>
          <span>Creative Production</span>
        </div>
      </section>

      {/* TWO PRODUCT EXPERIENCES */}
      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-12 lg:py-20">

        <div className="mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#398F83]">
            Made for modern creators
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            One brand. More possibilities.
          </h2>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">

          {/* CONTENT WORKSPACE */}
          <Link
            to="/login"
            className="group relative overflow-hidden rounded-[28px] bg-[#E6EEE2] p-8 transition hover:shadow-xl sm:p-10"
          >
            <div className="flex items-center justify-between">
              <PenLine size={30} strokeWidth={1.5} />

              <ArrowUpRight
                size={24}
                className="transition group-hover:-translate-y-1 group-hover:translate-x-1"
              />
            </div>

            <h3 className="mt-8 text-3xl font-bold">
              Content Workspace
            </h3>

            <p className="mt-3 max-w-sm leading-relaxed text-[#56736B]">
              Product descriptions, marketing copy, blogs
              and professional business content.
            </p>

            <div className="mt-8 rotate-[-2deg] rounded-xl bg-white p-5 shadow-lg">
              <p className="text-xs font-semibold text-[#398F83]">
                YOUR NEXT CAMPAIGN
              </p>

              <p className="mt-3 text-xl font-bold">
                Turn everyday ideas into
                <br />
                something extraordinary.
              </p>

              <div className="mt-4 h-2 w-3/4 rounded-full bg-[#E3EBE7]" />
              <div className="mt-2 h-2 w-1/2 rounded-full bg-[#E3EBE7]" />
            </div>

            <span className="mt-8 inline-flex items-center gap-2 font-semibold">
              Open Workspace <ArrowRight size={17} />
            </span>
          </Link>

          {/* CREATIVE STUDIO */}
          <Link
            to="/creative-studio"
            className="group relative overflow-hidden rounded-[28px] bg-[#F2E4CF] p-8 text-[#624C34] transition hover:shadow-xl sm:p-10"
          >
            <div className="flex items-center justify-between">
              <AudioLines size={30} strokeWidth={1.5} />

              <ArrowUpRight
                size={24}
                className="transition group-hover:-translate-y-1 group-hover:translate-x-1"
              />
            </div>

            <h3 className="mt-8 text-3xl font-bold">
              Creative Studio
            </h3>

            <p className="mt-3 max-w-sm leading-relaxed text-[#826E54]">
              Commission custom music, voiceovers,
              video, artwork and ComfyUI workflows.
            </p>

            <div className="mt-8 flex items-center gap-4 rounded-xl bg-[#D9B88A] p-5">

              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-[#28665F] text-[#E3EFEB]">
                <Music2 size={42} strokeWidth={1.2} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex h-14 items-center justify-center gap-1 overflow-hidden">
                  {[
                    14, 28, 18, 40, 26, 52, 34, 18,
                    44, 54, 28, 38, 16, 30, 48, 20,
                    34, 14, 42, 24, 12
                  ].map((height, i) => (
                    <span
                      key={i}
                      className="w-1 shrink-0 rounded-full bg-[#795D3D]"
                      style={{ height }}
                    />
                  ))}
                </div>

                <div className="mt-3 flex justify-center gap-5 text-[#624C34]">
                  <Music2 size={18} />
                  <AudioLines size={18} />
                  <Clapperboard size={18} />
                  <Image size={18} />
                </div>
              </div>
            </div>

            <span className="mt-8 inline-flex items-center gap-2 font-semibold">
              Explore Media Services <ArrowRight size={17} />
            </span>
          </Link>
        </div>
      </section>

      {/* CLOSING SECTION */}
      <section className="bg-[#216C64] px-6 py-14 text-center text-white">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Make your next idea happen.
        </h2>

        <Link
          to="/login"
          className="mt-7 inline-flex items-center gap-3 rounded-full bg-[#F3D8A8] px-8 py-4 font-bold text-[#163B40] transition hover:bg-[#FFE6BB]"
        >
          Get Started <ArrowRight size={18} />
        </Link>

        <p className="mt-9 text-xs tracking-wider text-[#CDE5DC]">
          A SONICRESUME GROUP PRODUCT
        </p>
      </section>

    </main>
  );
}