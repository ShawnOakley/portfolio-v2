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
    title: "Designing Courts-The-Storm",
    href: "/technical-art/courts-the-storm",
    summary:
      "An alien character for Spinward, taken from a short story's description to a locked design by building and checking one component at a time.",
  },
  {
    title: "Training a LoRA for Courts-The-Storm",
    href: "/technical-art/courts-lora",
    summary:
      "A running log: settling his eyes with photo references, why pose edits break his anatomy, and the dataset a LoRA needs. In progress.",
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
