import { type GuideSection } from "@/lib/guideContent";

type Props = {
  section: GuideSection;
};

export function SectionCard({ section }: Props) {
  return (
    <section className="card">
      <h2 className="card-title">{section.title}</h2>
      <p className="card-summary">{section.summary}</p>
      <ol className="step-list">
        {section.steps.map((step, index) => (
          <li key={index} className="step-item">
            <span className="step-index">{index + 1}</span>
            <span className="step-text">{step}</span>
          </li>
        ))}
      </ol>
      {section.resources && (
        <div className="resource-block">
          <h3 className="resource-title">Recursos úteis</h3>
          <ul className="resource-list">
            {section.resources.map((resource) => (
              <li key={resource.link}>
                <a
                  href={resource.link}
                  className="resource-link"
                  target="_blank"
                  rel="noreferrer"
                >
                  {resource.name}
                </a>
                <span className="resource-description">{resource.description}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
