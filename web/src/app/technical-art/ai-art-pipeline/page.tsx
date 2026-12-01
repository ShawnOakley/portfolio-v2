import type { Metadata } from "next";
import { BackLink } from "@/components/site/BackLink";
import { Callout } from "@/components/ui/Callout";
import { Figure } from "@/components/ui/Figure";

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
        Character art for a visual novel I am making. Each character has a LoRA
        I trained, renders run in ComfyUI on two PCs, and a small job server
        records what was rendered, where, and whether it passed.
      </p>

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

      {/* Example images go here: SFW character concepts, once chosen. */}
      <h2 className={h2}>Examples</h2>
      <div className="mt-site-4">
        <Callout kind="limit">
          No images are shown yet. Example character concepts will be added once
          they are chosen.
        </Callout>
      </div>
    </>
  );
}
