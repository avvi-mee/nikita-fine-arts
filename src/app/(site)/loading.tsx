export default function SiteLoading() {
  return (
    <div className="wrap pt-16 pb-24 md:pt-24" aria-busy="true" aria-label="Loading">
      <div className="skeleton mx-auto h-16 w-64" />
      <div className="skeleton mx-auto mt-4 h-6 w-80 max-w-full" />
      <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-8">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className={`skeleton ${i % 3 === 0 ? "aspect-[3/4]" : "aspect-square"}`} />
        ))}
      </div>
    </div>
  );
}
