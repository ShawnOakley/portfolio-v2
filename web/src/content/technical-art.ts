export type TechnicalArtPiece = {
  title: string;
  href: string;
  summary: string;
};

/**
 * Exhibits listed on the Technical Art page (called Graphics until 2026-12-01).
 * The projection viewer is unlisted until it has a real room.
 */
export const technicalArtExhibits: TechnicalArtPiece[] = [
  {
    title: "AI art pipeline",
    href: "/technical-art/ai-art-pipeline",
    summary:
      "Character LoRAs, ComfyUI on two GPUs, and a job server that records every render's verdict. The art is for a project I am making.",
  },
  {
    title: "Game character from a written description",
    href: "/technical-art/character-from-description",
    summary:
      "A proof-of-concept workflow for creating game assets from a physical description, tested on an alien character I wrote: one component at a time, from the text to a locked design.",
  },
  {
    title: "Training a LoRA for a generated character",
    href: "/technical-art/character-lora",
    summary:
      "Part two of the same workflow, as a running log: settling the test character's eyes with photo references, why pose edits break his anatomy, and the dataset a LoRA needs. In progress.",
  },
  {
    title: "Concept Probes: Explanation and example",
    href: "/technical-art/concept-probes",
    summary:
      "Before training a LoRA, measure what the base model already does from words alone. The method, then twelve candidate LoRAs probed on Anima and ranked by how much a LoRA could still add.",
  },
  {
    title: "Training a woodcut style LoRA",
    href: "/technical-art/woodcut-lora",
    summary:
      "A LoRA for 15th- and 16th-century book woodcuts, trained on public-domain prints. Same-seed checks showed the base model already knew most of the look, so it works best alongside period wording.",
  },
  {
    title: "Training a chiaroscuro woodcut LoRA",
    href: "/technical-art/chiaroscuro-lora",
    summary:
      "The first LoRA chosen by a concept probe: Renaissance chiaroscuro woodcuts on Anima, from 64 public-domain prints. It closed the gap the probe found, building form from tone blocks where words alone drew hatching. Published on CivitAI.",
  },
  {
    title: "Animating a photo into a chiaroscuro woodcut with Wan 2.2",
    href: "/technical-art/chiaroscuro-wan",
    summary:
      "A photo turned into a chiaroscuro print with Anima, then animated with Wan 2.2 first-last-frame and image-to-video. Then a pair of Wan LoRAs of the same style, for the high-noise and low-noise models, and why it takes both.",
  },
  {
    title: "Gaussian splats",
    href: "/technical-art/splats",
    summary: "A Gaussian splat viewer. The lion is a CC BY scan by Renaud.",
  },
];

/** The machines and services the art work runs on. Listed under their own heading. */
export const technicalArtInfrastructure: TechnicalArtPiece[] = [
  {
    title: "Local GPU and MCP job server",
    href: "/technical-art/local-gpu-and-mcp",
    summary:
      "ComfyUI on home GPUs, driven over its HTTP API, with an MCP server that submits, tracks and files every job. Write-up coming.",
  },
];

/** Older repositories. Not shown on the Technical Art page since 2026-11-21; kept here so they can be restored. */
export const graphicsPieces: TechnicalArtPiece[] = [
  {
    title: "A-Frame robot",
    href: "https://github.com/ShawnOakley/a-frame-robot",
    summary:
      "A scene built from primitives. Five spheres use an electric Shader Frog material, and that shader file is missing from the repository.",
  },
  {
    title: "3D portfolio",
    href: "https://github.com/ShawnOakley/3d_portfolio",
    summary:
      "A React Three Fiber experiment. One scene is a wireframe sphere, a solid cone, and a few white triangles, in front of an HDR sky.",
  },
  {
    title: "3D pong",
    href: "https://github.com/ShawnOakley/Pong-3D",
    summary: "A 2014 Three.js game. Two paddles, a ball, first to 7.",
  },
  {
    title: "Pixi shaders",
    href: "https://github.com/ShawnOakley/PixiJS",
    summary:
      "Fragment shaders following The Book of Shaders, chapter by chapter.",
  },
];
