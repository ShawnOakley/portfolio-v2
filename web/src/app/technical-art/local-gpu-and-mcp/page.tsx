import type { Metadata } from "next";
import Link from "next/link";
import { BackLink } from "@/components/site/BackLink";
import { Callout } from "@/components/ui/Callout";

export const metadata: Metadata = {
  title: "Local GPU and MCP job server",
  description:
    "ComfyUI on home GPUs, driven over its HTTP API, and an MCP server that submits, tracks and files the jobs.",
};

const para = "mt-site-3";

export default function LocalGpuAndMcpPage() {
  return (
    <>
      <BackLink href="/technical-art" label="Back to Technical Art" />
      <h1>Local GPU and MCP job server</h1>
      <p className="lede">
        The image work on this site runs at home, not on a hosted service. Two
        PCs run ComfyUI, scripts drive it over its HTTP API, and an MCP server
        on the local network turns the whole setup into tools.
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
