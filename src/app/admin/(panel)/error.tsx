"use client";

export default function AdminError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="rounded-[20px] bg-card p-10 text-center ring-1 ring-hairline">
      <h1 className="text-2xl font-semibold">This page could not load.</h1>
      <p className="mx-auto mt-2 max-w-[48ch] text-muted">
        {error.message || "The data store did not respond."} Check your connection, then try again.
      </p>
      <button onClick={reset} className="btn btn-primary mt-6">
        Try again
      </button>
    </div>
  );
}
