type ToolStackProps = {
  items: {
    category: string;
    items: string[];
  }[];
};

export function ToolGrid({ items }: ToolStackProps) {
  return (
    <section className="tool-grid">
      <h2 className="tool-grid-title">Stack de Ferramentas</h2>
      <div className="tool-grid-content">
        {items.map((group) => (
          <div key={group.category} className="tool-card">
            <h3 className="tool-card-title">{group.category}</h3>
            <ul className="tool-card-list">
              {group.items.map((item) => (
                <li key={item} className="tool-card-item">
                  • {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
