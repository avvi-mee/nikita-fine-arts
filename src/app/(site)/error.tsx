"use client";

export default function SiteError({ reset }: { reset: () => void }) {
  return (
    <div className="wrap grid min-h-[60vh] place-items-center py-24 text-center">
      <div>
        <h1 className="title">This page didn&apos;t load.</h1>
        <p className="mx-auto mt-4 max-w-[40ch] text-[19px] text-muted">
          Something went wrong on our side. Try again, and if it keeps happening, come back in a minute.
        </p>
        <button onClick={reset} className="btn btn-primary mt-8">
          Try again
        </button>
      </div>
    </div>
  );
}
