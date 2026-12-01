import type { Metadata } from "next";
import { technicalArtExhibits } from "@/content/technical-art";
import { IndexItem, IndexList } from "@/components/site/IndexList";

export const metadata: Metadata = {
  title: "Technical Art",
  description:
    "An AI art pipeline for character art, and a Gaussian splat viewer in the browser.",
};

export default function TechnicalArtPage() {
  return (
    <>
      <h1>Technical Art</h1>
      <p className="lede">
        Pipelines and viewers for art. The character pipeline trains a LoRA per
        character and renders on two GPUs. The splat viewer comes from work at
        Hover, on the web modeling tools.
      </p>
      <IndexList>
        {technicalArtExhibits.map((piece) => (
          <IndexItem
            key={piece.href}
            href={piece.href}
            title={piece.title}
            summary={piece.summary}
          />
        ))}
      </IndexList>
    </>
  );
}
