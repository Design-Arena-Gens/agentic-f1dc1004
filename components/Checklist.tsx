type ChecklistProps = {
  items: string[];
  title: string;
};

export function Checklist({ items, title }: ChecklistProps) {
  return (
    <section className="checklist">
      <h2 className="checklist-title">{title}</h2>
      <ul className="checklist-items">
        {items.map((item) => (
          <li key={item} className="checklist-item">
            <span className="checklist-icon">✓</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
