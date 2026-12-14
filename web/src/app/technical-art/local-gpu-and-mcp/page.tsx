import type { Metadata } from "next";
import Link from "next/link";
import { BackLink } from "@/components/site/BackLink";
import { Callout } from "@/components/ui/Callout";
import { Figure } from "@/components/ui/Figure";
import { Tldr } from "@/components/ui/Tldr";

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

      <Tldr
        summary={[
          "The setup behind the image work: two PCs running ComfyUI at home, driven by scripts over its HTTP API, with an MCP server on the local network that turns it into tools.",
          "Photoshop runs on the second PC for small, precise fixes, through a scripted job runner, and its jobs now go through the same job server as the renders.",
          "Only partly written up: the job server's tools in detail, and how outputs are copied and backed up, are still to come.",
        ]}
        lessons={[
          "Build each workflow as JSON from a short script instead of clicking it together. The same graph and seed give the same image, and any render can be traced back to its settings.",
          "On Windows, a program started over SSH has no desktop. A scheduled task that runs as the signed-in user puts a Photoshop job in the real desktop session.",
          "Put the small helper models on the 6 GB card, so the 12 GB card stays free for renders.",
          "Re-read the shared brief before every job and every hand-back. Early on, the station worked from a copy it had read once and missed three updates.",
          "Never push from the station or delete after a pull, so a batch can always be fetched again.",
        ]}
      />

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

      <h3 className="mt-site-5 text-step-1">
        Photoshop jobs on the MCP server
      </h3>
      <p className={para}>
        Photoshop jobs now go through the same job server as ComfyUI renders.
        Two tools wrap the runner. One reports whether the second PC is ready:
        someone signed in at its desktop, the worker task, Photoshop open, the
        GPU&apos;s free memory and ComfyUI&apos;s queue, and any Adobe app open
        on the main PC, since the licence allows only one PC at a time. The
        other submits a job, and it holds the job if ComfyUI on that PC is busy
        or an Adobe app is open on the main PC. A Photoshop job is recorded like
        a render, so the same tools report its status, record a verdict and
        retry it.
      </p>

      <h2 className="mt-site-7 text-step-2">Running the second PC</h2>
      <p className={para}>
        The second PC works as a station with its own jobs, not just a spare
        GPU. What goes to it depends on what fits where:
      </p>
      <ul className="mt-site-3 list-disc pl-site-5">
        <li>
          <strong>Helper models</strong> (pose estimation, captioning,
          segmentation, tagging, background removal) fit in 6 GB, and running
          them there keeps the 12 GB card free for renders.
        </li>
        <li>
          <strong>The paint-over</strong> runs there because Photoshop is
          installed there, and the licence allows one PC at a time. The fixes
          are scripted pixel patches and Photoshop operations, one layer each
          over a locked base (see the{" "}
          <Link href="/technical-art/character-lora#hand-pass">hand pass</Link>
          ).
        </li>
        <li>
          <strong>Posing by warp</strong> runs there too, next to the layered
          files it starts from. Puppet Warp can&apos;t be scripted, so a
          scripted rigid warp stands in for it (see the{" "}
          <Link href="/technical-art/character-lora#pilot">LoRA pilot</Link>).
        </li>
        <li>
          <strong>Image generation and edits</strong> stay on the main PC, which
          has the larger card.
        </li>
      </ul>
      <p className={para}>
        Work is assigned through a shared written brief, revised as decisions
        are made, and taken one batch at a time in an order I set: for example,
        fix the tail smudge, then the brow and iris glow, re-stage, then the
        vent; or widen the vent, wait for the pick, then pose. The station keeps
        a journal of every step (methods, coordinates, failed attempts) and
        stages each batch with a short hand-off note. The main PC pulls the
        batch when it is ready, and the journal comes with it, so the process
        record on the main PC can take in what happened on the other machine.
      </p>
      <p className={para}>
        Two rules came out of running it this way. Re-read the brief before
        every job and every hand-back: early on, the station worked from a copy
        it had read once and missed three updates, including the smock vent. And
        nothing is pushed from the station or deleted after a pull, so a batch
        can always be fetched again.
      </p>

      <div className="mt-site-6">
        <Callout kind="note">
          Write-up coming: the job server&apos;s tools in detail, and how
          outputs are copied and backed up.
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
