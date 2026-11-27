import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-5 text-center">
      <div>
        <p className="text-[120px] leading-none font-semibold tracking-[-0.04em] text-ink/10 md:text-[200px]">404</p>
        <h1 className="title -mt-6 md:-mt-10">This page has wandered off.</h1>
        <p className="mx-auto mt-4 max-w-[40ch] text-[19px] text-muted">
          The link may be old, or the artwork may have been moved. The gallery has everything that is available now.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/gallery" className="btn btn-primary">
            View Gallery
          </Link>
          <Link href="/" className="btn btn-secondary">
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}
