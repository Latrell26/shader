import ShaderCanvas from "@/components/ShaderCanvas";

export default function Home() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050b1a] px-6 py-24">
      <ShaderCanvas />

      <div
        className="pointer-events-none fixed inset-0 z-10 bg-gradient-to-t from-[#050b1a]/85 via-[#050b1a]/55 to-[#050b1a]/40"
        aria-hidden="true"
      />

      <section className="pointer-events-none relative z-20 mx-auto max-w-2xl text-center">
        <h1 className="text-5xl font-bold tracking-tight text-white sm:text-7xl">
          Latrell
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-white/95 sm:text-xl">
          Frontend AI engineering intern building things for the web.
        </p>
      </section>
    </main>
  );
}
