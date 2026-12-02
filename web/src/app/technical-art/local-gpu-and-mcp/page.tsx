import type { Metadata } from "next";
import Link from "next/link";
import { BackLink } from "@/components/site/BackLink";
import { Callout } from "@/components/ui/Callout";
import { Figure } from "@/components/ui/Figure";

export const metadata: Metadata = {
  title: "Local GPU and MCP job server",
  description:
    "ComfyUI on home GPUs, driven over its HTTP API, an MCP server that submits, tracks and files the jobs, and scripted Photoshop jobs for the hand pass.",
};

const para = "mt-site-3";

/** How a scripted Photoshop job travels, in order. */
const PS_JOB = [
  {
    name: "Package",
    detail:
      "A job folder: job.json (kind, arguments, script), inputs, and an empty out folder.",
  },
  {
    name: "Send",
    detail: "The submit script copies the folder to the second PC over SSH.",
  },
  {
    name: "Trigger",
    detail:
      "It starts a scheduled task that runs in the logged-in desktop session.",
  },
  {
    name: "Run",
    detail:
      "Photoshop runs the ExtendScript through its COM interface, with dialogs off.",
  },
  {
    name: "Return",
    detail:
      "The script waits for a done marker and copies the results and log back.",
  },
];

export default function LocalGpuAndMcpPage() {
  return (
    <>
      <BackLink href="/technical-art" label="Back to Technical Art" />
      <h1>Local GPU and MCP job server</h1>
      <p className="lede">
        The image work on this site runs at home, not on a hosted service. Two
        PCs run ComfyUI, scripts drive it over its HTTP API, and an MCP server
        on the local network turns the whole setup into tools. Photoshop sits
        beside it for the small, precise fixes a model can&apos;t make, with its
        own scripted job runner.
      </p>

      <h2 className="mt-site-7 text-step-2">What is there</h2>
      <p className={para}>
        The main GPU is an RTX 3080 with 12 GB, which runs the character renders
        and image edits. A second PC with a 6 GB RTX 2060 takes the smaller
        helper jobs: pose estimation, captioning, segmentation, tagging and
        background removal. Both run the same ComfyUI node packs, so a workflow
        written for one runs on the other.
      </p>
      <p className={para}>
        For the character work, workflows are not clicked together in the
        ComfyUI canvas. Each technique is a short Python script that builds the
        workflow graph as JSON, posts it to ComfyUI&apos;s HTTP API and waits
        for the result. The same graph and seed give the same image, and ComfyUI
        embeds the graph in every PNG it saves, so any render can be traced back
        to the exact settings that made it.
      </p>
      <p className={para}>
        The MCP server wraps all of this as tools: report each GPU&apos;s free
        memory and queue, submit and retry jobs, record a verdict on each one,
        save the lesson from a verdict as a searchable note, promote an approved
        output into the asset library, and publish it into a game, which needs
        explicit approval and never overwrites.
      </p>

      <h2 className="mt-site-7 text-step-2">Photoshop in the loop</h2>
      <p className={para}>
        Some fixes are better made by hand than by another edit: a glow on the
        iris edge that smears whenever a model generates it, or a streak of
        colour bleeding between two zones. Fixed once on the reference image,
        they stay fixed in everything made from it. So the second PC also runs
        Photoshop, as the paint-over and posing station for LoRA dataset prep.
        The model does bulk and consistency; the hand pass does small, precise
        effects.
      </p>
      <p className={para}>
        Files move through two folders on that PC: inputs go in, and finished
        work comes out as PNG and PSD, named by what was done to it (a
        paint-over, a pose, a mask for one region). The main PC pulls the
        results when a batch is ready; nothing is pushed back to it.
      </p>

      <h3 className="mt-site-5 text-step-1">Scripted Photoshop jobs</h3>
      <p className={para}>
        The repeatable parts are automated with a small job runner, in the same
        spirit as the ComfyUI scripts: a job is a folder that says what to run,
        and a script on the main PC submits it and waits for the result.
      </p>
      <div className="wide mt-site-4">
        <Figure caption="One Photoshop job, from the main PC to the second PC and back.">
          <ol className="m-0 grid list-none gap-site-3 p-0 sm:grid-cols-5">
            {PS_JOB.map((stage, i) => (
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
      <p className={para}>
        The scheduled task is there for a Windows reason. A program started over
        SSH runs in a session with no desktop, and Photoshop needs one. The task
        runs as the signed-in user, so the job lands in the real desktop session
        and attaches to the Photoshop that is already open. The test job opened
        a PNG, halved it and saved the result in about a second.
      </p>
      <p className={para}>
        Two constraints shape when jobs can run. The Creative Cloud licence
        allows Adobe apps on one PC at a time, and the second PC&apos;s 6 GB GPU
        is shared with ComfyUI, so heavy Adobe jobs and ComfyUI jobs don&apos;t
        run together. The runner also has After Effects job kinds, built but not
        yet tested.
      </p>
      <div className="mt-site-4">
        <Callout kind="limit">
          Photoshop jobs are not yet tools on the MCP server: its job tool
          submits ComfyUI workflows only, so Photoshop jobs go through the
          runner&apos;s own submit script for now. Posing is still done by hand,
          because Puppet Warp and Liquify are interactive. The paint-over fixes
          were scripted, one layer each (see the{" "}
          <Link href="/technical-art/character-lora#hand-pass">hand pass</Link>
          ).
        </Callout>
      </div>

      <div className="mt-site-6">
        <Callout kind="note">
          Write-up coming: the job server&apos;s tools, how jobs are routed
          between the two GPUs, and how outputs are copied and backed up.
        </Callout>
      </div>

      <h2 className="mt-site-7 text-step-2">Used by</h2>
      <ul className="mt-site-3">
        <li>
          <Link href="/technical-art/character-from-description">
            Game character from a written description
          </Link>
          , a character design built from scripted image edits.
        </li>
        <li>
          <Link href="/technical-art/ai-art-pipeline">AI art pipeline</Link>,
          character LoRAs and the checks around them.
        </li>
      </ul>
    </>
  );
}
