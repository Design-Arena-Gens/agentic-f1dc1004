import { Checklist } from "@/components/Checklist";
import { SectionCard } from "@/components/SectionCard";
import { ToolGrid } from "@/components/ToolGrid";
import {
  guideSections,
  guideSubtitle,
  guideTitle,
  implementationChecklist,
  toolStack
} from "@/lib/guideContent";

export default function HomePage() {
  return (
    <main>
      <div className="page">
        <header className="hero">
          <h1>{guideTitle}</h1>
          <p>{guideSubtitle}</p>
          <div className="hero-actions">
            <a
              className="download-button"
              href="/api/guide"
              download="guia-canal-automatico-shorts.pdf"
            >
              Baixar PDF Completo
            </a>
          </div>
        </header>

        <div className="content-grid">
          <div className="section-stack">
            {guideSections.map((section) => (
              <SectionCard key={section.title} section={section} />
            ))}
          </div>

          <Checklist items={implementationChecklist} title="Checklist de Implementação" />
          <ToolGrid items={toolStack} />
        </div>

        <p className="footer-note">
          Atualize a automação mensalmente para acompanhar mudanças nas plataformas e manter
          vantagem competitiva.
        </p>
      </div>
    </main>
  );
}
