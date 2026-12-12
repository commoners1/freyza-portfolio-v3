import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-page flex flex-col items-start gap-6 py-24">
      <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">404 · Lost the thread</p>
      <h1 className="display max-w-4xl text-[clamp(3.5rem,9vw,8rem)]">This page doesn&apos;t connect to anything.</h1>
      <p className="max-w-xl text-lg text-muted">The link may be old, or the page was never here.</p>
      <div className="flex flex-wrap gap-3">
        <Link href="/" className="btn btn-fill">
          Back home
        </Link>
        <Link href="/work" className="btn btn-ghost">
          See my work
        </Link>
      </div>
    </section>
  );
}
