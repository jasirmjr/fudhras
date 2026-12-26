export default function StatsStrip({ stats }) {
  const items = [
    { value: stats.categories, label: 'Categories' },
    { value: stats.videos, label: 'Animated stories' },
    { value: stats.members, label: 'Happy families' },
    { value: stats.rating ? `${stats.rating}★` : '—', label: 'Parent rating' },
  ];
  return (
    <section className="container-page relative z-10 -mt-6 sm:-mt-8">
      {/* The 1px gaps show the background through as thin dividers: 2×2 on phones, 1 row from sm up. */}
      <div className="card overflow-hidden">
        <div className="grid grid-cols-2 gap-px bg-primary-900/5 sm:grid-cols-4">
          {items.map((item) => (
            <div key={item.label} className="bg-white px-3 py-4 text-center sm:px-4 sm:py-5">
              <p className="font-heading text-xl font-bold text-primary-900 sm:text-2xl">{item.value}</p>
              <p className="text-xs text-ink/55">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
