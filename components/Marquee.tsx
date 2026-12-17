export function Marquee({ items }: { items: string[] }) {
  const labels = items.map((item) => item.trim()).filter(Boolean);
  if (!labels.length) return null;

  return (
    <div className="marquee">
      <ul className="container marquee__track" aria-label="Çalışma alanları" role="list">
        {labels.map((item, index) => (
          <li className="marquee__item" key={index}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
