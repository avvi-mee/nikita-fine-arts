export default function AdminLoading() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="skeleton h-10 w-48" />
      <div className="skeleton mt-3 h-5 w-72" />
      <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton h-28" />
        ))}
      </div>
      <div className="skeleton mt-10 h-72" />
    </div>
  );
}
