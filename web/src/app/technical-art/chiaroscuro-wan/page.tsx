import type { Metadata } from "next";
import Image from "next/image";
import { BackLink } from "@/components/site/BackLink";
import { Callout } from "@/components/ui/Callout";
import { Figure } from "@/components/ui/Figure";
import { Tldr } from "@/components/ui/Tldr";

export const metadata: Metadata = {
  title: "Animating a photo into a chiaroscuro woodcut with Wan 2.2",
  description:
    "A photo turned into a chiaroscuro print with Anima, then animated with Wan 2.2 first-last-frame and image-to-video. Then a pair of Wan LoRAs of the same style, for the high-noise and low-noise models, and why it takes both.",
};

const h2 = "mt-site-7 text-step-2";
const para = "mt-site-3";
const list = "mt-site-3 list-disc pl-site-5";
const BASE = "/technical-art/chiaroscuro-wan";

/** Web copies of the test sheets, in public/technical-art/chiaroscuro-wan/. */
const SHOTS = {
  pipeline: [2432, 320],
  "flf-compare": [2000, 497],
  "i2v-compare": [2000, 745],
  "i2v-zoom": [1980, 440],
  "i2v-trigger": [2000, 745],
  t2i: [1744, 1632],
  "t2v-low": [2000, 497],
  "t2v-two": [2000, 497],
  "t2v-high": [2000, 1310],
  "t2v-screen": [1998, 872],
} as const;

type ShotName = keyof typeof SHOTS;

/** Short clips, in public/technical-art/chiaroscuro-wan/. */
const CLIPS = {
  "photo-to-print": [832, 544],
  "flf-compare": [1280, 418],
  "i2v-compare": [1280, 418],
  "t2v-low": [1280, 418],
  "t2v-two": [1280, 418],
  "t2v-high": [1920, 418],
  "t2v-screen": [1280, 836],
} as const;

type ClipName = keyof typeof CLIPS;

/** A sheet that opens full size when clicked. */
function Shot({
  name,
  alt,
  sizes = "(min-width: 72rem) 68rem, 100vw",
}: {
  name: ShotName;
  alt: string;
  sizes?: string;
}) {
  const [width, height] = SHOTS[name];
  const src = `${BASE}/${name}.webp`;
  return (
    <a href={src} className="block">
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
        className="block h-auto w-full"
      />
    </a>
  );
}

/** A short silent clip that plays on request and loops. */
function Clip({ name, label }: { name: ClipName; label: string }) {
  const [width, height] = CLIPS[name];
  return (
    <video
      src={`${BASE}/${name}.mp4`}
      poster={`${BASE}/${name}-poster.webp`}
      width={width}
      height={height}
      aria-label={label}
      className="block h-auto w-full"
      controls
      muted
      loop
      playsInline
      preload="metadata"
    />
  );
}

/** A figure wider than the reading measure, for multi-image sheets. */
function Wide({
  caption,
  children,
}: {
  caption: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="wide mt-site-4">
      <Figure caption={caption}>{children}</Figure>
    </div>
  );
}

/** A plain data table, in the same style as the other Technical Art pages. */
function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="mt-site-4 overflow-x-auto">
      <table className="w-full border-collapse font-sans text-step-small">
        <thead>
          <tr className="border-b border-rule-strong text-left">
            {head.map((cell) => (
              <th key={cell} className="py-site-2 pr-site-4 align-bottom">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-rule">
              {row.map((cell, j) => (
                <td key={j} className="py-site-2 pr-site-4 align-top">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ChiaroscuroWanPage() {
  return (
    <>
      <BackLink href="/technical-art" label="Back to Technical Art" />
      <h1>Animating a photo into a chiaroscuro woodcut with Wan 2.2</h1>
      <p className="lede">
        A follow-on to the{" "}
        <a href="/technical-art/chiaroscuro-lora">chiaroscuro woodcut LoRA</a>.
        The goal was a short film: a photograph that turns into a Renaissance
        tone print and then comes to life. That part works without any new
        training. I then trained a Wan 2.2 LoRA on the same 64 prints, to see
        where a video LoRA adds something.
      </p>
      <div className="mt-site-4">
        <Callout kind="note">
          A build log from 14 and 15 December 2026, written from my project
          notes. Everything ran locally on one RTX 3080 with 12 GB of VRAM and
          32 GB of RAM.
        </Callout>
      </div>

      <Tldr
        summary={[
          "Photo to print to motion works with two Wan 2.2 passes: first-last-frame from the photo to an Anima still, then image-to-video from the still. Each 81-frame clip took about five minutes.",
          "A Wan LoRA trained on the text-to-video low-noise model learned the style. With no start image it turns a photographic seascape into a carved print.",
          "When animating a print that already exists, the LoRA changed almost nothing: the start frame sets the style. In a fast two-model text-to-video render it barely shows, because the high-noise model sets the look first.",
          "A second LoRA, trained for the high-noise model, fixed that. With both loaded, the fast render becomes a full woodcut print in 170 to 190 seconds per clip. Either LoRA alone doesn't.",
          "On four new prompts the pair turned a train, a windmill and a lute player into prints. A running fox stayed photographic: the training set has no animals.",
        ]}
        lessons={[
          "Test the pipeline before training anything. The film I wanted needed no video LoRA at all.",
          "Train a Wan style LoRA on the text-to-video model, not image-to-video. Image-to-video training on stills shows the model the answer as its first frame.",
          "Wan 2.2 splits each render between two models: high-noise for layout and colour, low-noise for line and texture. A style LoRA needs a version for each.",
          "Measure the effect, not just the look. Mean frame differences of 4 to 5 levels out of 255 told me the image-to-video LoRA was doing very little before I'd convinced myself otherwise.",
        ]}
      />

      <h2 className={h2}>The pipeline: photo, still, motion</h2>
      <p className={para}>
        The source is a{" "}
        <a href="https://commons.wikimedia.org/wiki/File:Luciana_visiting_Lysekil_1.jpg">
          CC0 photograph of a two-masted sailing ship
        </a>{" "}
        from Wikimedia Commons&apos; featured pictures. The film has three
        stages:
      </p>
      <ul className={list}>
        <li>
          <strong>A still.</strong> Anima turns the photo into a chiaroscuro
          print by image-to-image.
        </li>
        <li>
          <strong>The transition.</strong> Wan 2.2 first-last-frame makes an
          81-frame clip with the photo as its first frame and the still as its
          last.
        </li>
        <li>
          <strong>The motion.</strong> Wan 2.2 image-to-video animates the
          still for another 81 frames.
        </li>
      </ul>
      <p className={para}>
        Joining the two clips, minus the repeated frame, gives a ten-second
        film at 16 frames a second.
      </p>
      <Wide caption="The full film: the photo dissolves into the print, then the print moves. No video LoRA.">
        <div className="mx-auto max-w-[52rem]">
          <Clip
            name="photo-to-print"
            label="A colour photograph of a sailing ship on blue water fades into a sepia and olive print of a ship on a choppy sea, which then rocks and sails forward while waves break."
          />
        </div>
      </Wide>

      <h3 className="mt-site-5">The still</h3>
      <p className={para}>
        The Anima LoRA was still training when I built this, so the still uses
        Anima with no LoRA and the concept probe&apos;s best wording: two-tone
        woodblock print in sepia and olive green, flat tone areas, crisp white
        highlights, bold dark contour lines. It ran at 1248 by 832, 30 steps,
        CFG 4, on one fixed seed.
      </p>
      <p className={para}>
        Denoise was the hard setting. At 0.6 the layout held but the sky and
        sea stayed blue. At 0.9 the palette was right but Anima invented a
        different ship. Tinting the photo sepia first fixed it: at 0.6 the
        tinted photo kept its layout and took the print palette.
      </p>
      <Wide caption="Left to right: the photo; denoise 0.6 (layout kept, still blue); denoise 0.9 (right palette, different ship); the photo tinted sepia; the tinted photo at 0.6, used as the end frame.">
        <Shot
          name="pipeline"
          alt="Five panels. A photo of a two-masted ship on blue water; a print version still in blue; a sepia print of a different, larger ship; the photo tinted sepia; a sepia and olive print of the ship on a choppy sea with outlined clouds."
        />
      </Wide>

      <h3 className="mt-site-5">The two Wan passes</h3>
      <p className={para}>
        Both passes use the settings from a saved ComfyUI workflow for Wan 2.2
        on a 12 GB card: quantised GGUF image-to-video models (high-noise and
        low-noise), 6 steps at CFG 1, switching from the high-noise to the
        low-noise model at step 3. The clips are 832 by 544 and 81 frames.
      </p>
      <Table
        head={["Pass", "Input", "Time", "Result"]}
        rows={[
          [
            "First-last-frame",
            "Photo to still",
            "About 300 s",
            "A dissolve, mostly between frames 33 and 49",
          ],
          [
            "Image-to-video",
            "Still",
            "About 290 s",
            "The ship rocks and sails, waves break; the print look holds for all 81 frames",
          ],
        ]}
      />
      <p className={para}>
        The transition is a cross-fade, not a carving. The prompt asked for the
        colours to drain and the tones to flatten, and Wan blended the two
        frames instead.
      </p>

      <h2 className={h2}>A Wan LoRA of the same style</h2>
      <p className={para}>
        Wan LoRAs train the same way as image LoRAs, so I trained one on the
        same 64 prints and captions, with the same <code>qvtz</code> trigger.
        This was an exercise: the film above didn&apos;t need it.
      </p>
      <p className={para}>
        <strong>Why text-to-video, not image-to-video.</strong> The
        image-to-video model is conditioned on its first frame. When the
        training data is still images, that conditioning is the target image
        itself, so the model is shown the answer and learns nothing about the
        style. I trained on the text-to-video model and applied the LoRA to
        image-to-video afterwards.
      </p>
      <p className={para}>
        <strong>Why only the low-noise expert.</strong> Wan 2.2 splits
        denoising between two 14B models. The high-noise model handles the
        early, noisy steps (layout and motion), and the low-noise model the
        late steps (detail and texture). Texture is where a print style lives,
        so I started with the low-noise model, on timesteps 0 to 875 as
        musubi-tuner&apos;s documentation recommends.
      </p>
      <Table
        head={["Setting", "Value"]}
        rows={[
          ["Trainer", "musubi-tuner"],
          [
            "Base",
            "Wan 2.2 text-to-video low-noise 14B, fp16 weights loaded as fp8",
          ],
          [
            "Memory",
            "30 of 40 blocks swapped to system RAM; about 8 GB of VRAM used, about 4 GB of RAM left free",
          ],
          ["Timesteps", "0 to 875, distribution shape preserved, shift 3"],
          ["Network", "Rank 32, alpha 32, AdamW8bit, learning rate 2e-4"],
          ["Length", "20 epochs, 1,280 steps, a checkpoint every 5 epochs"],
          ["Time", "2 hours 12 minutes, about 6.2 seconds a step"],
          ["Final average loss", "About 0.088"],
        ]}
      />
      <p className={para}>
        The first launch failed in seconds. The fp16 weights need fp16 mixed
        precision, and I had asked for bf16. Image latents and text-encoder
        outputs were cached once before training. ComfyUI needed the LoRA
        converted with musubi-tuner&apos;s converter, and then loaded it with
        no missing keys.
      </p>

      <h2 className={h2}>Test 1: animating the print</h2>
      <p className={para}>
        I re-rendered both Wan passes with the LoRA on the low-noise model, on
        the same seed and settings as the clips above. The LoRA, trained on
        text-to-video, loaded on the image-to-video model without errors.
      </p>
      <p className={para}>
        It changed very little. Against the no-LoRA clip, the mean difference
        per pixel was 4 to 5 levels out of 255. By eye, the water in the epoch
        20 clip has finer, more line-like hatching and the colour is slightly
        browner. Epoch 10 sat between the two. The transition was still a
        dissolve.
      </p>
      <Wide caption="Image-to-video from the still, frames 1, 20, 40, 60 and 81. Rows: no LoRA, epoch 10, epoch 20. Same seed.">
        <Shot
          name="i2v-compare"
          alt="Three rows of five frames of the same sepia print of a ship at sea. The rows are nearly identical; in the bottom row the water is drawn in finer lines."
        />
      </Wide>
      <Wide caption="A close crop of frame 60: no LoRA, epoch 10, epoch 20.">
        <Shot
          name="i2v-zoom"
          alt="Three close crops of a ship's masts and rigging against outlined clouds, almost identical, the third slightly crisper."
        />
      </Wide>
      <Wide caption="Image-to-video, no LoRA (left) and epoch 20 (right).">
        <Clip
          name="i2v-compare"
          label="Two animated sepia prints of a ship side by side, moving almost identically."
        />
      </Wide>
      <Wide caption="First-last-frame from the photo to the still: no LoRA (top) and epoch 20 (bottom), frames 1, 20, 40, 60 and 81.">
        <Shot
          name="flf-compare"
          alt="Two rows of five frames going from a colour photo of a ship to a sepia print. The middle frames are a double exposure of both in each row."
        />
      </Wide>
      <Wide caption="First-last-frame, no LoRA (left) and epoch 20 (right).">
        <Clip
          name="flf-compare"
          label="Two side-by-side clips in which a colour photo of a ship fades into a sepia print in the same way."
        />
      </Wide>
      <p className={para}>
        The prompts for these clips didn&apos;t include the trigger word, so I
        ran the image-to-video test again with <code>qvtz</code> at the start
        of the prompt, at LoRA strengths 1.0 and 1.5. The trigger changed
        nothing. Strength 1.5 raised the mean difference from about 4.5 to about
        5.4.
      </p>
      <Wide caption="Image-to-video with the trigger word in the prompt. Rows: no LoRA, epoch 20 at 1.0, epoch 20 at 1.5.">
        <Shot
          name="i2v-trigger"
          alt="Three rows of five frames of the sepia ship print, nearly identical, the bottom row with slightly finer water."
        />
      </Wide>
      <p className={para}>
        The reason is the start frame. It&apos;s already a chiaroscuro print,
        so the base model keeps that look by itself, and the LoRA, acting only
        on the last 3 of 6 steps, has little left to change.
      </p>

      <h2 className={h2}>Test 2: no start image</h2>
      <p className={para}>
        To see what the LoRA learned, I removed the start image. This PC only
        had the text-to-video low-noise model at that point, so I ran it alone
        over the whole schedule: single frames at 24 steps, CFG 3.5, on three
        subjects. Two of them, a windmill and a lute player, aren&apos;t in the
        training set. Running the low-noise model alone makes rougher images
        than a full render, but the comparison on one seed is fair.
      </p>
      <p className={para}>
        Here the LoRA made a large difference. Without it, Wan gave moody
        photographs and a soft painting. With it, all three became prints:
        parallel carved lines in the sky and water, flat two-tone areas, and
        outlined figures.
      </p>
      <Wide caption="Single frames from the text-to-video low-noise model with no start image. Left: no LoRA. Right: epoch 20. Same prompt and seed. Rows: windmill, lute player, ship.">
        <div className="mx-auto max-w-[44rem]">
          <Shot
            name="t2i"
            alt="Three pairs. A dark photograph of a windmill above a river beside a green carved print of the same; a painted lute player with a dog beside an orange-brown tone print of a lute player and dog; a photo of a ship in grey sea beside an olive print of a galleon with curling waves."
            sizes="44rem"
          />
        </div>
      </Wide>
      <p className={para}>
        Then a clip: 49 frames, a ship riding big waves, the same model alone.
        Each version took about 15 minutes. Without the LoRA it&apos;s a
        sepia-tinted photo of a ship in rough sea. With it, it&apos;s an old
        print, with curling waves drawn in parallel lines and outlined clouds,
        and the look holds for all 49 frames. The motion is small.
      </p>
      <Wide caption="Text-to-video, low-noise model only, 49 frames. Top: no LoRA. Bottom: epoch 20.">
        <Shot
          name="t2v-low"
          alt="Two rows of five frames. Top: a sepia photograph of a three-masted ship in rough water near rocks. Bottom: an olive print of a galleon with stylised curling waves and outlined clouds."
        />
      </Wide>
      <Wide caption="Text-to-video, low-noise model only: no LoRA (left) and epoch 20 (right).">
        <Clip
          name="t2v-low"
          label="Left, a sepia photo-like ship in rough sea; right, the same scene as a moving olive print with carved waves."
        />
      </Wide>

      <h2 className={h2}>Test 3: a full two-model render</h2>
      <p className={para}>
        Wan 2.2 is meant to run both experts, so I downloaded the
        text-to-video high-noise model and copied the settings from
        ComfyUI&apos;s own Wan 2.2 text-to-video template. That template adds
        4-step distillation LoRAs to both models, which allow 4 steps at CFG 1:
        steps 1 and 2 on the high-noise model, then steps 3 and 4 on the
        low-noise model, with our LoRA on that model. An 81-frame clip took 190
        seconds.
      </p>
      <p className={para}>
        In this render the LoRA barely shows. Both clips are full-colour,
        photographic seascapes with a blue sky, green water and brown rocks,
        and both ignore the &ldquo;sepia and olive green&rdquo; in the prompt.
        The LoRA changes a little detail in the sails and flags.
      </p>
      <Wide caption="Two-model text-to-video, 4 steps, 81 frames. Top: no LoRA. Bottom: epoch 20 on the low-noise model.">
        <Shot
          name="t2v-two"
          alt="Two nearly identical rows of five frames: a sailing ship under a blue sky with white clouds, green sea and brown rocks in the foreground."
        />
      </Wide>
      <Wide caption="Two-model text-to-video: no LoRA (left) and epoch 20 (right).">
        <Clip
          name="t2v-two"
          label="Two side-by-side colour clips of a sailing ship and breaking waves, almost identical."
        />
      </Wide>
      <p className={para}>
        The high-noise model settles the overall look in the first two steps.
        By the time the LoRA joins, only detail is left to change. In the
        low-noise-only render, the same LoRA was there from the first step,
        which is why it could turn the whole frame into a print. At CFG 1 the
        prompt also has less pull, which may explain the ignored colours; I
        haven&apos;t tested that.
      </p>

      <h2 className={h2}>How Wan 2.2&apos;s two models share a render</h2>
      <p className={para}>
        A diffusion model starts from random noise and removes it over a fixed
        number of steps. The early steps, when the frame is mostly noise,
        decide the big things: where the ship and the shore sit, the main
        masses of colour and light, and how things will move. The late steps,
        when the picture is nearly clean, decide detail: edges, texture, the
        grain of the water.
      </p>
      <p className={para}>
        Wan 2.2&apos;s 14B models give each half of that job to a separate
        model. The{" "}
        <a href="https://github.com/Wan-Video/Wan2.2">Wan 2.2 README</a>{" "}
        describes a high-noise expert for the early stages, &ldquo;focusing on
        overall layout&rdquo;, and a low-noise expert for the later stages,
        &ldquo;refining video details&rdquo;. Each has about 14B parameters,
        but only one runs at each step. The handover is set by the
        signal-to-noise ratio. In training terms, musubi-tuner puts the
        text-to-video boundary at timestep 875 out of 1000: the high-noise
        model is trained on timesteps 875 to 1000, and the low-noise model on 0
        to 875.
      </p>
      <p className={para}>
        In ComfyUI the split is visible in the graph. Two samplers run one after
        the other. The first runs the early steps on the high-noise model and
        passes on a half-finished latent, noise included. The second picks that
        up and finishes on the low-noise model. Each model has its own LoRA
        loaders, so a LoRA only acts during the steps its model runs.
      </p>
      <Table
        head={["Steps", "Model", "LoRAs loaded", "Decides"]}
        rows={[
          [
            "1 and 2",
            "Text-to-video high-noise 14B",
            "4-step distillation (high); chiaroscuro high-noise LoRA",
            "Layout, colour masses, motion",
          ],
          [
            "3 and 4",
            "Text-to-video low-noise 14B",
            "4-step distillation (low); chiaroscuro low-noise LoRA",
            "Line, texture, fine detail",
          ],
        ]}
      />
      <p className={para}>
        That explains Test 3. A print style is partly texture (carved lines),
        which the low-noise model controls, and partly palette and tonal
        layout (sepia, flat areas, a dark border), which the high-noise model
        has already fixed by step 2. A LoRA on only one of the two can change
        only its half. A full style needs a LoRA on each.
      </p>

      <h2 className={h2}>Test 4: a LoRA for the high-noise model</h2>
      <p className={para}>
        I trained the high-noise LoRA on the same 64 prints, captions and
        cached latents, with the same settings as the low-noise one. Only the
        base model and timestep range changed.
      </p>
      <Table
        head={["Setting", "Low-noise LoRA", "High-noise LoRA"]}
        rows={[
          [
            "Base",
            "Text-to-video low-noise 14B",
            "Text-to-video high-noise 14B",
          ],
          ["Timesteps", "0 to 875", "875 to 1000"],
          [
            "Network and length",
            "Rank 32, alpha 32, 2e-4, 1,280 steps",
            "Same",
          ],
          [
            "Time",
            "2 h 12 min, about 6.2 s a step",
            "2 h 21 min, about 6.6 s a step",
          ],
        ]}
      />
      <p className={para}>
        Then I re-ran the 4-step two-model render from Test 3, same prompt and
        seed, in five set-ups: no LoRA, each LoRA on its own, and both together,
        once with the high-noise LoRA from epoch 10 and once from epoch 20. Each
        81-frame clip took 170 to 190 seconds.
      </p>
      <Wide caption="Two-model text-to-video, 4 steps, 81 frames, frames 1, 20, 40, 60 and 81. Rows: no LoRA; low-noise LoRA only; high-noise LoRA only; high-noise epoch 10 with low-noise epoch 20; both at epoch 20. Same prompt and seed.">
        <Shot
          name="t2v-high"
          alt="Five rows of five frames of a sailing ship near a rocky shore. The first two rows are colour photographs with blue sky and green sea. The third is warmer and more painted, still photographic. The last two are sepia and olive woodcut prints with carved clouds, cut-line waves and a printed border."
        />
      </Wide>
      <Wide caption="No LoRA (left), high-noise epoch 10 with low-noise epoch 20 (middle), both at epoch 20 (right).">
        <Clip
          name="t2v-high"
          label="Three clips side by side: a colour photo of a ship on a rough sea, and two moving sepia woodcut prints of a ship on curling waves."
        />
      </Wide>
      <Table
        head={["Set-up", "What it looks like", "Difference from no LoRA", "Motion per frame"]}
        rows={[
          ["No LoRA", "Colour photograph", "0", "4.4"],
          ["Low-noise LoRA only", "The same photograph, small changes in the sails", "13.5", "3.6"],
          ["High-noise LoRA only", "Warmer, painted colour; still photographic", "52.6", "4.7"],
          ["High epoch 10 + low epoch 20", "A full woodcut print", "48.6", "4.1"],
          ["High epoch 20 + low epoch 20", "A full woodcut, finer lines, a smaller ship", "49.2", "3.5"],
        ]}
      />
      <p className={para}>
        Neither LoRA does it alone. The high-noise LoRA moves the palette and
        layout far from the photograph (the largest difference of the five),
        but the low-noise base model then fills in photographic detail. The
        low-noise LoRA alone has only a photo to work on. Together, the
        high-noise LoRA hands over a print-coloured, print-shaped frame, and
        the low-noise LoRA cuts it into lines: carved clouds, waves drawn as
        parallel strokes, sepia and olive, even the dark printed border the
        training prints have.
      </p>
      <p className={para}>
        Both epochs of the high-noise LoRA work. Epoch 10 keeps a bigger,
        more solid ship and close to the base model&apos;s motion. Epoch 20
        etches finer lines, but the ship is smaller and the clip moves about a
        fifth less than with no LoRA. I prefer epoch 10 for this shot, from
        one prompt and one seed.
      </p>

      <h2 className={h2}>Test 5: four new prompts</h2>
      <p className={para}>
        One ship from one seed is thin evidence, so I ran the pair (high-noise
        epoch 10, low-noise epoch 20) on four prompts with more movement in
        them: a steam train crossing a viaduct, a windmill above a river with
        a boat, a lute player with a dog under an arch, and a fox running
        through a forest. Each was also rendered with no LoRA. Same render
        settings and seed as Test 4.
      </p>
      <Wide caption="Frames 1, 40 and 81 of each clip. Left three columns: no LoRA. Right three: both LoRAs. Rows: train, windmill, lute player, fox.">
        <Shot
          name="t2v-screen"
          alt="Four rows of six frames. On the left, colour photographs of a steam train on a viaduct, a windmill above a river, a young man playing a lute beside a dog, and a fox running through autumn trees. On the right, the train, windmill and lute player are sepia and olive line prints; the lute player now has two dogs. The fox on the right is still a photograph, only greener and browner."
        />
      </Wide>
      <Wide caption="Both LoRAs, all four prompts. Top: train, windmill. Bottom: lute player, fox.">
        <Clip
          name="t2v-screen"
          label="Four clips in a grid: a sepia print of a train crossing a viaduct with moving smoke, an olive print of a windmill whose sails turn, a tan print of a lute player with two dogs, and a photographic fox running through a forest."
        />
      </Wide>
      <Table
        head={["Prompt", "With both LoRAs", "Difference from no LoRA", "Motion per frame, no LoRA / LoRA"]}
        rows={[
          ["Train on a viaduct", "A sepia print; smoke and train move", "70.8", "13.6 / 10.5"],
          ["Windmill and river", "An olive woodcut; the sails turn", "54.2", "1.0 / 2.0"],
          ["Lute player and dog", "A tan print, but with two dogs; almost still", "60.1", "1.1 / 1.5"],
          ["Running fox", "Still a photograph, in olive and brown", "48.6", "34.2 / 26.2"],
        ]}
      />
      <p className={para}>
        Three of the four became prints. The train is the best of them: carved
        arches, hatched hills and trees, smoke drawn in outline. The windmill
        print is clean, and its sails turn. The lute player is a print, but
        the LoRA turned one dog into two, and neither version moves much
        beyond small gestures.
      </p>
      <p className={para}>
        The fox didn&apos;t change style. The pair pulled its colours toward
        the prints&apos; olive and brown, but the trees, leaves and fur stay
        photographic. The likely reason is in the captions: of the 64
        training prints, 32 are figures, 24 are groups, 6 are landscapes and 2
        are other subjects. None is an animal. The prompt starts
        &ldquo;qvtz, animal&rdquo;, a category the LoRA never saw. It is also
        the fastest-moving clip of the four by far, which may make it harder
        for the style to hold. I haven&apos;t tested which of the two matters
        more.
      </p>
      <p className={para}>
        As in Test 4, the LoRA clips move a little less than the no-LoRA
        clips when there is real motion (train, fox), and the numbers for
        the near-still windmill and lute are too small to compare. I also
        checked 40 frames from the four LoRA clips against the 64 training
        prints for near-copies: none came close.
      </p>

      <h2 className={h2}>What&apos;s next</h2>
      <p className={para}>
        The pair works, so a Wan 2.2 release would ship as two files, a
        high-noise and a low-noise LoRA, which is how Wan 2.2 style LoRAs are
        usually published. Test 5 says what to promise: landscapes, buildings,
        machines and people work; animals don&apos;t yet.
      </p>
      <p className={para}>Not tested so far:</p>
      <ul className={list}>
        <li>an end frame made with the released Anima LoRA instead of the
          probe wording;</li>
        <li>any photo other than this one ship;</li>
        <li>
          more than one seed per prompt in the two-model test, and LoRA
          strengths other than 1.0;
        </li>
        <li>
          whether adding animal prints to the training set fixes the fox;
        </li>
        <li>
          the slow two-model render without the distillation LoRAs, and whether
          those LoRAs weaken the style when stacked;
        </li>
        <li>
          the high-noise LoRA on the image-to-video model, which has its own
          high-noise expert;
        </li>
        <li>
          a transition that looks carved rather than dissolved. Neither the
          prompt nor the LoRA changed the cross-fade.
        </li>
      </ul>
      <p className={para}>
        The frame differences above are mean absolute differences per pixel,
        averaged over the colour channels, on a 0 to 255 scale. &ldquo;Motion
        per frame&rdquo; is the same measure between consecutive frames of one
        clip. It&apos;s a rough proxy: a print with flat areas changes less per
        pixel than a photo for the same movement, so the motion numbers only
        compare fairly within the two print rows. Motion quality was otherwise
        judged by eye.
      </p>
    </>
  );
}
