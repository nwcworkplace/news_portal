import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl py-16 text-center">
      <p className="font-mono text-sm text-muted">404</p>
      <h1 className="mt-2 font-display text-3xl font-bold">পাতাটি পাওয়া যায়নি · Page not found</h1>
      <p className="mt-3 text-muted">The link may be old or the story may have moved. Try search or the latest news.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/search" className="rounded bg-brand px-4 py-2 font-semibold text-white">খুঁজুন / Search</Link>
        <Link href="/latest" className="rounded border border-line px-4 py-2 font-semibold">সর্বশেষ / Latest</Link>
      </div>
    </div>
  );
}
