import type { Metadata } from "next";
import { BackLink } from "@/components/site/BackLink";
import { Callout } from "@/components/ui/Callout";
import { Figure } from "@/components/ui/Figure";
import { Tldr } from "@/components/ui/Tldr";

export const metadata: Metadata = {
  title: "AI art pipeline",
  description:
    "Character LoRAs, ComfyUI on two GPUs, and a job server that records every render's verdict.",
};

/** Stages in the order an image moves through them. */
const STAGES = [
  {
    name: "Train",
    detail: "One LoRA per character, trained on two dataset arms.",
  },
  {
    name: "Check",
    detail: "Render the same prompts with fixed settings. Record a verdict.",
  },
  {
    name: "Render",
    detail: "Queue the workflow on whichever GPU has room.",
  },
  {
    name: "Promote",
    detail: "Copy an approved output into the asset library.",
  },
  {
    name: "Publish",
    detail: "Copy it into the game. Needs approval; never overwrites.",
  },
];

/** Counts from the LoRA catalog, 2026-12-01. */
const COUNTS = [
  { value: "23", label: "LoRA versions" },
  { value: "11", label: "characters" },
  { value: "22–89", label: "training images per version" },
  { value: "2", label: "GPUs, on two PCs" },
];

const h2 = "mt-site-7 text-step-2";
const para = "mt-site-3";

export default function AiArtPipelinePage() {
  return (
    <>
      <BackLink href="/technical-art" label="Back to Technical Art" />
      <h1>AI art pipeline</h1>
      <p className="lede">
        Character art for a project I am making. Each character has a LoRA I
        trained, renders run in ComfyUI on two PCs, and a small job server
        records what was rendered, where, and whether it passed.
      </p>

      <Tldr
        summary={[
          "How I make character art for a project I am making: a LoRA per character, renders in ComfyUI on two PCs, and a job server that records what was rendered and whether it passed.",
          "Every model is checked with fixed render settings. Detail passes fix faces and teeth, and checks after rendering catch soft patches and cutout halos.",
          "No example images are shown yet.",
        ]}
        lessons={[
          "Render checks with the same sampler, scheduler, steps, CFG and LoRA strength, so two versions differ only in their weights.",
          "Train a set with action poses alongside the balanced one and render both on the same prompts: on one character only the set with action poses could hold a lunge.",
          "Inpaint a face crop, not the whole picture, with separate masks for brows and eyes, cheeks, and lips. A soft mask edge across the lips or profile makes the face look doubled.",
          "Check halos on the head on its own. A whole-figure halo test missed halos in hair against light outfits.",
          "Save the lesson from a verdict as a searchable note, so the next run starts from what the last one learned.",
        ]}
      />

      <dl className="mt-site-6 flex flex-wrap gap-x-site-6 gap-y-site-4">
        {COUNTS.map((count) => (
          <div key={count.label}>
            <dt className="font-sans text-step-small text-ink-soft">
              {count.label}
            </dt>
            <dd className="m-0 font-serif text-step-3 font-semibold">
              {count.value}
            </dd>
          </div>
        ))}
      </dl>

      <h2 className={h2}>The path an image takes</h2>
      <div className="mt-site-4">
        <Figure caption="Each stage is a tool call on the job server, so a person or an agent can run it.">
          <ol className="m-0 grid list-none gap-site-3 p-0 sm:grid-cols-5">
            {STAGES.map((stage, i) => (
              <li
                key={stage.name}
                className="rounded-site border border-rule-strong px-site-3 py-site-3"
              >
                <p className="m-0 font-sans text-step-small text-ink-soft">
                  Step {i + 1}
                </p>
                <p className="m-0 font-serif text-step-1 font-semibold">
                  {stage.name}
                </p>
                <p className="mt-site-1 mb-0 font-sans text-step-small">
                  {stage.detail}
                </p>
              </li>
            ))}
          </ol>
        </Figure>
      </div>

      <h2 className={h2}>Training for consistency</h2>
      <p className={para}>
        Every character model is a LoRA on the same base, Anima Base v1.0, at
        rank 16 or 32 and 450 to 900 steps. Later versions were trained twice:
        once on a balanced set of pictures, and once with action poses added.
        Both arms rendered the same prompts. On one character the balanced arm
        could not hold a lunge, so the arm with action poses became the pick.
      </p>
      <p className={para}>
        Outfits are not new training runs. An approved wardrobe image is kept
        beside the weights with the ID of the prompt that made it, so the look
        can be rendered again from the same identity model.
      </p>

      <h2 className={h2}>Checking a model</h2>
      <p className={para}>
        Every check render uses the same sampler, scheduler, 30 steps, CFG 4,
        and LoRA strength 1.0, so two versions differ only in their weights.
        Each weight file has a preview image and a recorded SHA-256 hash. The
        install script copies files, never moves them, and checks every hash.
      </p>
      <p className={para}>
        A catalog file lists every version with its training stats and status:
        latest, alternate, superseded, or waiting for review. The job server
        reads the same catalog.
      </p>

      <h2 className={h2}>Detail passes</h2>
      <p className={para}>
        Faces are fixed by inpainting a crop, not the whole picture. A face
        detector finds the head; its box becomes an oval mask that reaches below
        the jaw. The crop is a square about 2.6 times the face radius, scaled up
        to 1024 pixels, redrawn at a denoise around 0.55, and pasted back. Teeth
        get their own mouth-only pass at a lower strength.
      </p>
      <p className={para}>
        Where a mask&apos;s soft edge crosses the lips or the profile, old and
        new features mix and the face looks doubled. The fix was separate mask
        shapes for brows and eyes, cheeks, and lips, each with a 2.2-pixel
        feather. Each mask is checked by measuring its alpha on the lips (fully
        opaque) and on the nose (zero).
      </p>
      <p className={para}>
        Every expression is a face-only pass over the same neutral portrait, so
        the hair, outfit and outline stay identical across the set. Upscaling
        blends 4x-UltraSharp at 0.45 over a Lanczos resize, because the model
        alone rings around eyes and edges.
      </p>

      <h2 className={h2}>Checks after rendering</h2>
      <p className={para}>
        Each shot is rendered with three to six seeds, and every pick is
        inspected zoomed in: teeth, the jaw and profile edge, and small details
        that tend to vanish. A script scores each patch&apos;s sharpness against
        the picture it goes into, and anything under 0.95 is sharpened.
      </p>
      <p className={para}>
        Cutouts get their halos removed by subtracting the known studio
        background from the soft edge pixels, never by spreading the nearest
        solid colour. A whole-figure halo test missed halos in hair against
        light outfits, so the head is checked on its own. When a set of pictures
        shares one head, the install script asserts that the head is identical
        pixel for pixel in every shot and that nothing changed outside the
        edited area.
      </p>

      <h2 className={h2}>Two GPUs</h2>
      <p className={para}>
        The main PC has an RTX 3080 with 12 GB and runs the character renders. A
        second PC with a 6 GB RTX 2060 takes the smaller jobs: pose estimation,
        captioning, segmentation, tagging, background removal, and face and hand
        detection. Both run the same ComfyUI node packs, so a workflow written
        for one runs on the other.
      </p>
      <p className={para}>
        A script submits a workflow to either machine and names the outputs.
        ComfyUI never writes to the network storage itself. The script copies
        finished files to the storage and to a local disk, and keeps a queue of
        copies to retry if the storage is down.
      </p>

      <h2 className={h2}>The job server</h2>
      <p className={para}>
        An MCP server on the LAN wraps all of this as tools. It reports each
        GPU&apos;s free memory and queue, submits and retries jobs, and records
        a verdict on each one. A lesson attached to a verdict can be saved as a
        searchable note, so the next run starts from what the last one learned.
        Promoting an output into the asset library appends to a manifest.
        Publishing into the game refuses to overwrite and needs explicit
        approval.
      </p>

      {/* Example images go here once chosen. Each Figure caption keeps the
          sentence below: made with Qwen, not the trained LoRAs. */}
      <h2 className={h2}>Examples</h2>
      <div className="mt-site-4">
        <Callout kind="limit">
          No images are shown yet. The examples will be character concepts for
          Spinward, a separate Unreal prototype. They are made with Qwen, not
          with the character LoRAs described above.
        </Callout>
      </div>
    </>
  );
}
