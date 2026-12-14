import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BackLink } from "@/components/site/BackLink";
import { Callout } from "@/components/ui/Callout";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { Figure } from "@/components/ui/Figure";
import { Tldr } from "@/components/ui/Tldr";

export const metadata: Metadata = {
  title: "Game character from a written description",
  description:
    "A proof-of-concept workflow for creating game assets from a physical description, tested on an alien character I wrote. Qwen Image 2.1, one component at a time.",
};

const h2 = "mt-site-7 text-step-2";
const h3 = "mt-site-5 text-step-1";
const para = "mt-site-3";

/** Web copies of the process renders, in public/technical-art/character/. */
const SHOTS = {
  "one-prompt": [1600, 480],
  "edit-pass-1": [1600, 400],
  "edit-pass-2": [1600, 600],
  colours: [1600, 300],
  "expressions-old-base": [1600, 343],
  turnaround: [1600, 892],
  "text-only-body": [832, 624],
  "heads-a": [832, 1392],
  "heads-b": [832, 1392],
  "eye-zoom": [1000, 500],
  "speaking-tongue": [1600, 892],
  "bodyplan-v1": [832, 1248],
  "bodyplan-v2": [832, 624],
  "bodyplan-v3": [832, 1248],
  "body-v2": [1248, 624],
  "body-v3": [1600, 600],
  "garment-v2": [832, 928],
  "garment-v3": [832, 1392],
  "combine-v2-body": [1248, 624],
  "combine-v3-body": [1248, 624],
  "web-options-plans": [832, 624],
  "web-options-renders": [1600, 600],
  "combine-tail": [1248, 624],
  "tail-fix": [1248, 624],
  "garment-v4": [1600, 892],
  "garment-swap": [1600, 658],
  final: [832, 1248],
  "tail-freed": [1496, 607],
  "tail-text-2": [1496, 607],
  "tail-layout": [832, 1248],
  "tail-layout-ref": [1496, 607],
  "tail-layout-base": [1496, 607],
  "tail-warp": [1496, 607],
  "tail-warp-clean": [1600, 519],
  "tail-ridge-zoom": [1600, 591],
  "tail-ridge": [1600, 331],
  "tail-ridge-warp": [1600, 525],
  "tail-ridge-clean": [1600, 438],
  "tail-final": [832, 1248],
} as const;

/** Excerpt of the tail warp (Python, NumPy): bend the pixels, not the prompt. */
const WARP_CODE = `def warp(src, amp, y0=900, sigma=230, curl=0.35):
    a = np.asarray(Image.open(src).convert("RGB")).astype(np.float32)
    H, W, _ = a.shape
    cx = W / 2
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    t = np.clip((yy - y0) / (H - y0), 0, 1)   # 0 at the feet, 1 at the bottom
    w = np.exp(-((xx - cx) / sigma) ** 2)      # strongest on the centre line
    dx = amp * t ** 2 * w                      # sideways swing, most at the tip
    dy = -curl * amp * t ** 3 * w              # lift the tip so it curls up
    # ...then sample the image at (x - dx, y - dy) with bilinear filtering`;

type ShotName = keyof typeof SHOTS;

/** A render that opens full size when clicked. */
function Shot({ name, alt }: { name: ShotName; alt: string }) {
  const [width, height] = SHOTS[name];
  const src = `/technical-art/character/${name}.webp`;
  return (
    <a href={src} className="block">
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes="(min-width: 72rem) 68rem, 100vw"
        className="block h-auto w-full"
      />
    </a>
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

/** Passages from the short story, verbatim. */
const QUOTES = [
  "Imagine a three foot-tall flying squirrel with a second pair of spindly arms wedged halfway between its upper arms and legs. Its four evenly spaced digits are long, webbed and knobbed with five bi-directional knuckles each. Trailing from its arms are flowing, blousy membranes running the length of its torso, down to its ankles. The skin cape then continues on past their legs, meeting on a broad, sleek tail they use as a rudder. Just a little guy in a furry wing suit, covered in short black fur that sparkles with an oily, almost crystalline sheen.",
  "Swap out the rodentia noggin for the narrow, tapered skull of an anteater: same locked-shut jaw, same obscenely long tongue.",
  "Beneath the anteater jaw, Sugar Gliders sport a veiny, crimson and yellow-streaked skin pouch stretching back to meet up with the gullet – like what you’d see on a pelican or bullfrog. Small holes run the length of the skull’s inferior palate like the tone holes of an ocarina, with tiny sphincter muscles ringing each hole.",
  "Imagine someone blasting a wet trumpet in your face every time they want to say “hi.”",
  "More cosmopolitan Sugar Gliders now wear bulb-shaped spit guards over their snouts.",
  "My partner’s eyes are too goddamn big to fit in my field of vision, so instead I stare awkwardly into the ceiling before arbitrarily fixating on the center of his right pupil. It’s rectangular like a goat’s.",
  "That’s the other thing: they inflate like puffer fish.",
  "[He] briefly inflates the side of his body facing me, which is Sugar Glider for a thumb’s up.",
];

/** The component route, in the order the pieces were built. */
const PIPELINE = [
  {
    name: "Head",
    how: "Three-view head sheet, guided by one approved render as a look reference.",
  },
  {
    name: "Body plan",
    how: "A flat layout diagram drawn in code, given to the model as the image to follow.",
  },
  {
    name: "Garment",
    how: "A costume flat on its own: front, side and back.",
  },
  {
    name: "Combine",
    how: "One edit of the body, with the head sheet and the garment flat as references.",
  },
  {
    name: "Targeted fixes",
    how: "Edits that change one named part and keep the rest.",
  },
];

/** Excerpt of the layout-diagram function (Python, Pillow). */
const BODYPLAN_CODE = `def draw_bodyplan(path, W=832, H=1248, web_to="tail"):
    """Flat front-view layout. No text, so the model can't copy labels."""
    im = Image.new("RGBA", (W, H), (214, 216, 219, 255))
    d = ImageDraw.Draw(im, "RGBA")
    cx = W // 2
    blk, mem = (25, 25, 30, 255), (40, 40, 50, 110)
    sh_y, rib_y, hip_y = 420, 560, 700
    tip = (cx, 1240)
    # v3: the arms are the EDGES of the membrane, not lines across it
    UP = lambda s: [(cx + s*70, sh_y), (cx + s*230, 455), (cx + s*370, 500)]
    LO = lambda s: [(cx + s*75, rib_y + 30), (cx + s*220, 650), (cx + s*345, 735)]
    for s in (-1, 1):
        up, lo = UP(s), LO(s); an = (cx + s*90, 1130)
        sc1, sc2 = (cx + s*330, 640), (cx + s*230, 950)  # scalloped edges
        d.polygon(up + [sc1] + lo[::-1] + [(cx + s*75, rib_y + 30)], fill=mem)
        if web_to == "tail":   # colugo: the web runs on to the tail tip
            d.polygon(lo + [sc2, an, (cx + s*40, 1185), tip, (cx, 1060),
                            (cx + s*60, hip_y)], fill=mem)
        else:                  # flying squirrel: web ends at the ankle
            d.polygon(lo + [sc2, an, (cx + s*70, 1000), (cx + s*60, hip_y)],
                      fill=mem)
    ...
    # no pupil bars, no red throat patch: both fought the text prompt`;

/** Excerpt of the combine prompt. */
const COMBINE_PROMPT = `Change only these two things on the creature in image 1:
1) Replace its head with exactly the head shown in image 2 (use the
   three-quarter view) ... The new head is large for his body ...
2) Dress it in exactly the garment shown in the front view of image 3 ...
   Ignore the mannequin in image 3.
Keep everything else exactly the same as image 1: the same four arms and
hands, the same webbing fused into the arms ...`;

/** The reference-image edit graph, as wired in ComfyUI. */
function EditGraph() {
  const box = "fill-paper stroke-rule-strong";
  const title = "fill-ink font-sans text-[15px] font-semibold";
  const sub = "fill-ink-soft font-sans text-[13px]";
  const inputs = [
    { y: 14, t: "image_1: body render", s: "the image being edited" },
    { y: 88, t: "image_2: head sheet", s: "reference" },
    { y: 162, t: "image_3: garment flat", s: "reference" },
    { y: 236, t: "Prompt", s: "“change only … keep …”" },
  ];
  return (
    <div className="overflow-x-auto">
      <svg
        viewBox="0 0 800 300"
        className="block w-full min-w-[40rem] text-ink-soft"
        role="img"
        aria-labelledby="edit-graph-title"
      >
        <title id="edit-graph-title">
          The edit graph: a body render, a head sheet, a garment flat and a
          prompt feed one Qwen text-and-image encoder, then the sampler, the VAE
          decoder, and a saved PNG.
        </title>
        <defs>
          <marker
            id="arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
          </marker>
        </defs>
        {inputs.map((input) => (
          <g key={input.t}>
            <rect
              x="4"
              y={input.y}
              width="200"
              height="52"
              rx="3"
              className={box}
            />
            <text x="16" y={input.y + 22} className={title}>
              {input.t}
            </text>
            <text x="16" y={input.y + 41} className={sub}>
              {input.s}
            </text>
            <path
              d={`M204,${input.y + 26} C232,${input.y + 26} 236,150 262,150`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              markerEnd="url(#arrow)"
            />
          </g>
        ))}
        <rect x="264" y="104" width="216" height="92" rx="3" className={box} />
        <text x="276" y="130" className={title}>
          TextEncodeQwenImage21
        </text>
        <text x="276" y="152" className={sub}>
          Qwen3-VL 8B reads text
        </text>
        <text x="276" y="170" className={sub}>
          and images together
        </text>
        <text x="276" y="188" className={sub}>
          references at 768 px
        </text>
        <path
          d="M480,150 C510,150 510,58 538,58"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          markerEnd="url(#arrow)"
        />
        <rect x="540" y="14" width="256" height="88" rx="3" className={box} />
        <text x="552" y="38" className={title}>
          KSampler
        </text>
        <text x="552" y="60" className={sub}>
          Qwen Image 2.1 turbo
        </text>
        <text x="552" y="80" className={sub}>
          euler · 8 steps · CFG 1 · fixed seed
        </text>
        <path
          d="M668,102 L668,126"
          stroke="currentColor"
          strokeWidth="1.5"
          markerEnd="url(#arrow)"
        />
        <rect x="540" y="128" width="256" height="52" rx="3" className={box} />
        <text x="552" y="159" className={title}>
          VAE decode
        </text>
        <path
          d="M668,180 L668,204"
          stroke="currentColor"
          strokeWidth="1.5"
          markerEnd="url(#arrow)"
        />
        <rect x="540" y="206" width="256" height="70" rx="3" className={box} />
        <text x="552" y="232" className={title}>
          Save PNG
        </text>
        <text x="552" y="254" className={sub}>
          the full graph is embedded
        </text>
        <text x="552" y="270" className={sub}>
          in the file
        </text>
      </svg>
    </div>
  );
}

export default function CharacterFromDescriptionPage() {
  return (
    <>
      <BackLink href="/technical-art" label="Back to Technical Art" />
      <h1>Game character from a written description</h1>
      <p className="lede">
        A proof-of-concept workflow for creating game assets from a physical
        description. The test case is a character I wrote: an alien partner
        described in a few paragraphs of my short story. This is how that
        description became a locked character design, step by step, with Qwen
        Image 2.1 running in ComfyUI on my own GPU.
      </p>
      <p className={para}>
        <strong>Updated 1 December 2026:</strong>{" "}
        <a href="#tail-update">how the tail was finally solved</a>, and why his
        eyes can&apos;t act.
      </p>

      <Tldr
        summary={[
          "A proof-of-concept workflow for turning a written description into a game character, tested on an alien from my short story, with Qwen Image 2.1 in ComfyUI on my own GPU.",
          "One big prompt and whole-figure edits couldn't hold his anatomy, so I solved each component on its own (head, body plan, garment) and combined them in one edit with the parts as reference images.",
          "The design is locked: smock A, seed 9512. The 1 December update solved a tail that curves with the web still attached.",
        ]}
        lessons={[
          "Check the text that actually reaches the model. The human jumpsuit was my bug: a helper appended the crew's flight-suit paragraph to every character.",
          "For anatomy the model doesn't know, draw the layout in code and give it as the image to edit. Prose about four arms kept collapsing to two, and an edit cannot restructure anatomy.",
          "At CFG 1 the negative prompt has no effect, so describe what is there instead: “no mouth here” doesn't work, “a sealed furred tube here” does.",
          "Describe a structure as it looks from the viewer's side. Described as a thin ridge inside the membrane, the tail stopped being freed from the web.",
          "When the model's prior fights a shape, do the geometry in code with a warp and use the model only for cleanup.",
        ]}
      />

      <h2 className={h2}>The brief: the story</h2>
      <p className={para}>
        The character is a Cinnabarian, nicknamed a &ldquo;Sugar Glider&rdquo;,
        and the narrator&apos;s partner on a Manifold Animal Control crew.
        Everything the design had to honour is in the story. These passages are
        quoted exactly, except that his name is replaced with [He].
      </p>
      <div className="mt-site-4 grid gap-site-3">
        {QUOTES.map((quote) => (
          <blockquote
            key={quote}
            className="m-0 border-l-[3px] border-solid border-l-rule-strong py-site-1 pl-site-4 font-serif text-ink"
          >
            <p className="m-0">{quote}</p>
          </blockquote>
        ))}
      </div>
      <p className={para}>
        Elsewhere the story adds that he is missing a hand: his right one,
        &ldquo;The lower one.&rdquo; From this I made a checklist: about three
        feet tall; four arms, the lower right hand missing; a gliding membrane
        from the arms to the ankles and on to a rudder tail; oily black fur; an
        anteater skull with a locked jaw and one long tongue; a veined throat
        pouch; tone holes along the snout and a spit guard; huge goat-pupilled
        eyes; and a body that inflates. On top of that he wears the service
        uniform: charcoal grey, safety orange, silver reflective stripes and a
        white cross on a teal circle.
      </p>

      <h2 className={h2}>Why Qwen Image 2.1</h2>
      <p className={para}>
        Qwen Image 2.1 is multimodal. Its text encoder is Qwen3-VL, a
        vision-language model, so a prompt and pictures are read together. One
        edit node accepts up to 16 images: the first is the image being edited,
        and the rest are references the prompt can point to by number
        (&ldquo;the head shown in image 2&rdquo;). That is what made this design
        possible. Each part of the character could be solved on its own and then
        handed to a single edit as a picture, instead of as a paragraph the
        model might misread.
      </p>
      <p className={para}>
        I ran the turbo model at 8 steps and CFG 1. At CFG 1 the negative prompt
        has no effect, so anything that must not appear has to be written as a
        description of what is there instead. That rule comes up again below.
      </p>
      <div className="mt-site-4">
        <Callout kind="limit">
          A LoRA cannot be trained on Qwen Image with my GPU, an RTX 3080 with
          12 GB. The fix is to train the character LoRA on a model that does
          fit, Krea or Anima, and feed its renders into Qwen as reference
          images. The LoRA holds the identity; Qwen does the multi-reference
          editing. This character was designed before any LoRA existed for him,
          so everything on this page uses references alone.
        </Callout>
      </div>
      <p className={para}>
        Every render was a job posted from a short Python script to ComfyUI on
        my home GPU, one script per technique, so the same graph and seed give
        the same image. The setup, a local GPU box driven over its HTTP API and
        an MCP server that tracks the jobs, is described on{" "}
        <Link href="/technical-art/local-gpu-and-mcp">
          Local GPU and MCP job server
        </Link>
        .
      </p>

      <h2 className={h2}>1. One big prompt</h2>
      <p className={para}>
        The first attempt described the whole character in one paragraph. The
        model got the overall read: the anteater snout, the red throat pouch,
        the spit guard, glossy black fur and a tail. But three of four figures
        wore a full human jumpsuit, the second pair of arms collapsed into one,
        and the membranes were vague.
      </p>
      <p className={para}>
        The jumpsuit was my bug, not the model&apos;s. The helper that built
        figure prompts appended the human crew&apos;s flight-suit paragraph to
        every character, so the alien got two outfits and the human one won. The
        first lesson: check the text that actually reaches the model.
      </p>
      <Wide caption="Round 2: one prompt, five renders. The silhouette is close; the arms, membranes and uniform are not.">
        <Shot
          name="one-prompt"
          alt="Five renders of a black-furred alien with an anteater snout, mostly wearing a human jumpsuit."
        />
      </Wide>

      <h2 className={h2}>2. Whole-figure edits</h2>
      <p className={para}>
        Next I edited the best render: bigger eyes, a long tongue, a real
        membrane between the arms. Edits move features step by step. The tongue
        arrived in the first pass, and the eyes became properly huge in the
        second. But each fix disturbed something else: the membranes hung as
        sheets beside the arms, and the four arms kept merging back into two.
      </p>
      <Wide caption="First edit pass, and two fresh renders from a corrected prompt (right).">
        <Shot
          name="edit-pass-1"
          alt="Six renders of the alien with longer tongues and larger eyes."
        />
      </Wide>
      <Wide caption="Second pass: the eyes doubled again, arms held out to show the webbing. The arms still read as two.">
        <Shot
          name="edit-pass-2"
          alt="Four renders of the alien with very large round eyes and arms held away from the body."
        />
      </Wide>
      <p className={para}>
        Edits are good for size, colour and single features. They are not good
        for re-plumbing anatomy. And the human uniform was the wrong idea: a
        body like his needs a uniform designed for it, not two arms forced
        through one sleeve.
      </p>

      <h2 className={h2}>3. Colour and expression as separate passes</h2>
      <p className={para}>
        On that same base I ran seven colour-only edits and seven expression
        edits. The colour edits held shape, clothing and pose exactly across
        every palette, which told me colour can be its own final step.
      </p>
      <Wide caption="Colour-only edits. Shape, clothing and pose stay identical.">
        <Shot
          name="colours"
          alt="Eight copies of the same figure in different fur colours: black, red, olive, teal, white, sand, blue and yellow."
        />
      </Wide>
      <p className={para}>
        The expressions found a failure I had been warned about. &ldquo;Speaking
        loud&rdquo; grew a gaping, toothed mouth under the snout. Cinnabarians
        have no such mouth. The pose with all arms flung wide also showed the
        clearest webbing so far: pose matters as much as wording.
      </p>
      <Wide caption="Expression edits on the old base. The fifth grew a mouth under the snout; the fourth shows the webbing best.">
        <Shot
          name="expressions-old-base"
          alt="Seven expressions of the alien. One has an open toothed mouth below the snout; one has all arms spread wide."
        />
      </Wide>

      <h2 className={h2}>4. Comparing techniques for the anatomy</h2>
      <p className={para}>
        To fix the arms I ran the same written body plan through several
        techniques. Text alone, written as a counted plan (&ldquo;Six limbs in
        total: two legs and FOUR separate arms&rdquo;), got four arms, but the
        belt and separate armholes cut the membrane into pieces. An orthographic
        turnaround did best: front, side and back on one sheet forces the model
        to resolve where each limb attaches, and it kept four arms, one tongue
        and no stray mouth.
      </p>
      <Wide caption="Turnaround: four arms attached the same way in all three views.">
        <Shot
          name="turnaround"
          alt="Front, side and back views of the alien in a vest, with four arms and a tail."
        />
      </Wide>
      <div className="mt-site-4">
        <Figure caption="Text only: four arms, but the belt and armholes chop up the membrane.">
          <Shot
            name="text-only-body"
            alt="Two renders of the alien in a vest with four arms and small membrane flaps."
          />
        </Figure>
      </div>
      <p className={para}>
        The membrane stayed a small flap in all of them. This was the turning
        point. Instead of one prompt or one image carrying everything, I would
        perfect each component on its own, with the technique that suits it, and
        then combine them.
      </p>
      <div className="wide mt-site-4">
        <Figure caption="The component route. Each part is solved and approved before it is combined.">
          <ol className="m-0 grid list-none gap-site-3 p-0 sm:grid-cols-5">
            {PIPELINE.map((stage, i) => (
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
                  {stage.how}
                </p>
              </li>
            ))}
          </ol>
        </Figure>
      </div>

      <h2 className={h2}>5. Failures, and the wording that fixed them</h2>
      <p className={para}>
        Each of these came from a specific bad render, and each fix went into
        the scripts:
      </p>
      <ul className="mt-site-3 list-disc pl-site-5">
        <li>
          <strong>Two tongues.</strong> The word &ldquo;forked&rdquo; made the
          model draw two strands. The fix: drop it, and say there is a single
          small mouth opening at the very tip of the snout, and out of it comes
          exactly one tongue.
        </li>
        <li>
          <strong>A mouth under the snout.</strong> A red throat pouch right
          under the snout reads as an open mouth, and my own layout diagram had
          a red patch in that spot. The fix: describe the underside as a smooth,
          sealed, furred tube broken only by the tone holes, set the pouch back
          on the throat, and take the red patch out of the diagram.
        </li>
        <li>
          <strong>Graphic eyes.</strong> &ldquo;Horizontal rectangular
          pupils&rdquo; gave neat black bars. The fix: living eyes bulging on
          fleshy lids like a frog&apos;s or a chameleon&apos;s, a fibrous iris,
          and a soft, irregular slot pupil. The sclera became murky
          greenish-ochre threaded with orange veins.
        </li>
        <li>
          <strong>The speaking throat.</strong> Blown up like a calling
          toad&apos;s vocal sac, stated as completely closed, with no opening,
          growing from the throat and not from the snout.
        </li>
      </ul>
      <p className={para}>
        With no negative prompt, &ldquo;no mouth here&rdquo; doesn&apos;t work.
        &ldquo;A sealed furred tube here&rdquo; does.
      </p>

      <h2 className={h2}>6. Component: the head</h2>
      <p className={para}>
        Head-only sheets in three views (front, three-quarter, profile), made
        three ways: text only, text with the approved-tongue render as a look
        reference, and speaking. All six had one tongue from the snout tip and
        no mouth underneath, so the wording fixes held. The reference-guided
        head was clearly best. In the text-only heads, the eye colours leaked
        onto the skin of the snout. A reference anchors where colour belongs.
      </p>
      <div className="mt-site-4 grid gap-site-4 sm:grid-cols-2">
        <Figure caption="Head sheets, first set.">
          <Shot
            name="heads-a"
            alt="Three rows of alien heads in front, three-quarter and profile views, each with one tongue from the snout tip."
          />
        </Figure>
        <Figure caption="Head sheets, second set, with the inflated throat sac.">
          <Shot
            name="heads-b"
            alt="Three rows of alien heads; most have a large red inflated throat sac."
          />
        </Figure>
      </div>
      <div className="mt-site-4">
        <Figure caption="Left: reference-guided, black fur up to a bulging eye. Right: text only, the eye colours spread over the skin.">
          <Shot
            name="eye-zoom"
            alt="Two close-ups of the eye. Left, a bulging amber eye in black fur. Right, greenish skin around a half-closed eye."
          />
        </Figure>
      </div>
      <h3 className={h3}>Speaking</h3>
      <p className={para}>
        When he speaks, the tongue should flail as if blown by the air, like a
        paper party blowout. The three-quarter views got it: one tongue blasted
        out of the tip and curling through the air. But edits on a three-view
        sheet don&apos;t stay consistent between the views. Some lost the
        tongue, one ran it into the next view, one split it. Design on
        multi-view sheets; do motion and expression on a single view.
      </p>
      <Wide caption="Speaking edits on head sheets. Strong in the three-quarter views, inconsistent across the sheet.">
        <Shot
          name="speaking-tongue"
          alt="Twelve alien heads with inflated throat sacs; some have a long curling tongue blown out of the snout tip."
        />
      </Wide>

      <h2 className={h2}>7. Component: a body plan drawn in code</h2>
      <p className={para}>
        Prose about four arms kept collapsing to two. A layout drawing does not.
        I wrote a Python function that draws a flat front-view diagram of the
        body with Pillow, with no text in it so the model has nothing to copy,
        and gave it to Qwen as the image to edit: follow its body plan exactly,
        but not its flat style.
      </p>
      <CodeBlock label="Excerpt from draw_bodyplan (Python, Pillow)">
        {BODYPLAN_CODE}
      </CodeBlock>
      <div className="wide mt-site-4 grid gap-site-4 sm:grid-cols-3">
        <Figure caption="v1: arms drawn across the membrane, with a vest. The red patch under the snout became a mouth.">
          <Shot
            name="bodyplan-v1"
            alt="Flat diagram: black body, bar-pupil eyes, a red patch under the snout, grey membranes."
          />
        </Figure>
        <Figure caption="v2: one unbroken membrane per side, with and without the bib.">
          <Shot
            name="bodyplan-v2"
            alt="Two flat diagrams with one continuous membrane per side down to the tail tip."
          />
        </Figure>
        <Figure caption="v3: the arms are the membrane's edges, spread like a glider about to jump.">
          <Shot
            name="bodyplan-v3"
            alt="Flat diagram with the membrane outline running along the arms, scalloped edges, olive eyes."
          />
        </Figure>
      </div>
      <p className={para}>
        The v2 diagram gave the unbroken cape I wanted, but the renders showed
        the real problem: the cape looked as if it was hanging behind the arms,
        not webbed into them. In my diagram the arms were drawn on top of the
        membrane, crossing it, instead of being its edges.
      </p>
      <Wide caption="Body v2: one unbroken cape, but it sits behind the arms.">
        <Shot
          name="body-v2"
          alt="Three renders of the unclothed furred body with a grey membrane hanging behind the arms."
        />
      </Wide>
      <p className={para}>
        For v3 I redrew the diagram so the membrane outline runs exactly along
        the arms, and matched the words to it: &ldquo;the arms are the frame of
        the wing&rdquo;, fused along their full length, like a bat&apos;s wing
        between its finger bones. That worked. As a control, I gave the same
        instruction as an edit of the old body, and it lost the lower arms and
        most of the cape. Structure has to come from the layout drawing; an edit
        cannot restructure anatomy.
      </p>
      <Wide caption="Left two: v3 renders from the new diagram, membrane fused into the arms. Right two: the same words as an edit of the old body, which lost arms.">
        <Shot
          name="body-v3"
          alt="Four renders. The first two have membranes stretched between the arms; the last two have only two arms and small webs."
        />
      </Wide>

      <h2 className={h2}>8. Component: the garment</h2>
      <p className={para}>
        The garment was designed alone, as a costume designer&apos;s technical
        flat. A belt cannot hold anything on this body, and armholes would cut
        the membrane, so the first version was a chest bib hung from a rigid
        orange collar, open at the sides. The model drew it on a pale mannequin
        despite &ldquo;no figure&rdquo;, which turned out to be useful: it shows
        the fit. The next version secured itself by running down through the
        crotch and up the spine to the collar.
      </p>
      <div className="mt-site-4 grid gap-site-4 sm:grid-cols-2">
        <Figure caption="Garment v2: the chest bib.">
          <Shot
            name="garment-v2"
            alt="Technical flat of a charcoal chest bib with an orange collar on a pale mannequin, front and back."
          />
        </Figure>
        <Figure caption="Garment v3: the self-securing smock, front, side and back.">
          <Shot
            name="garment-v3"
            alt="Technical flats of a smock running from the collar through the crotch and up the spine."
          />
        </Figure>
      </div>

      <h2 className={h2}>9. Combining the components</h2>
      <p className={para}>
        The assembly is one edit. The approved body is image 1, so its anatomy
        is kept. The head sheet is image 2 and the garment flat is image 3, and
        the prompt says what to take from each and what to leave alone.
      </p>
      <div className="wide mt-site-4">
        <Figure caption="The reference-image edit graph. Every component enters as a picture, not as a paragraph.">
          <EditGraph />
        </Figure>
      </div>
      <div className="mt-site-4">
        <CodeBlock label="The combine prompt (excerpt)">
          {COMBINE_PROMPT}
        </CodeBlock>
      </div>
      <Wide caption="First combine, on the v2 body: the bib and head transfer, but the webbing is still behind the arms.">
        <Shot
          name="combine-v2-body"
          alt="Three dressed renders with the new head and bib; the membrane hangs behind the arms."
        />
      </Wide>
      <Wide caption="Combine on the v3 body: four arms, webbing fused into them, the bib, and the organic-eyed head.">
        <Shot
          name="combine-v3-body"
          alt="Three dressed renders with membranes stretched between the arms."
        />
      </Wide>
      <p className={para}>
        This was close. Two notes remained: the throat pouch had vanished (I had
        over-corrected the &ldquo;mouth under the snout&rdquo; fix), and an open
        question about where the web ends.
      </p>

      <h2 className={h2}>10. Does the web join the legs or the tail?</h2>
      <p className={para}>
        Real gliders do both. A colugo&apos;s membrane runs to the tip of its
        tail, with the tail inside it. A flying squirrel&apos;s ends at the
        ankle, leaving the tail free as a rudder. Because the diagram is code,
        testing both was one parameter: <code>web_to=&quot;legs&quot;</code> or{" "}
        <code>web_to=&quot;tail&quot;</code>.
      </p>
      <div className="mt-site-4">
        <Figure caption="The same function, both ways: web to the legs (left) and to the tail (right).">
          <Shot
            name="web-options-plans"
            alt="Two flat diagrams: one with a free tail swept to the side, one with the membrane tapering to a tail tip."
          />
        </Figure>
      </div>
      <Wide caption="Left two: web to the legs, where the free tail vanishes behind the body. Right two: web to the tail, one shape tapering to a point.">
        <Shot
          name="web-options-renders"
          alt="Four unclothed body renders; the right two have the membrane meeting at a point between the feet."
        />
      </Wide>
      <p className={para}>
        I chose the tail. It is what the story describes, the silhouette is more
        distinctive, it matches a real glider, and the tail doesn&apos;t
        disappear in a front view.
      </p>
      <h3 className={h3}>The combine lost the tail</h3>
      <p className={para}>
        Combining the tail body with the head (pouch restored) and the smock
        brought back a regression: the dressed figures stopped the cape at the
        ankles. The edit concentrated on the top of the figure and simplified
        the bottom. A targeted edit that changes only the lower end of the
        membrane and the tail fixed it on all three seeds. Unlike adding arms,
        this works, because it restores something the layout already implied.
        After a multi-part combine, check every part again, not only the ones
        that changed.
      </p>
      <Wide caption="After the combine: smock and pouch right, tail gone.">
        <Shot
          name="combine-tail"
          alt="Three dressed renders where the membrane ends at the ankles with no tail."
        />
      </Wide>
      <Wide caption="Targeted tail fix: a furred tail hangs between the feet and the web joins it. The middle seed became the base.">
        <Shot
          name="tail-fix"
          alt="Three dressed renders with a long furred tail between the feet, the membrane meeting it."
        />
      </Wide>

      <h2 className={h2}>11. The anatomy redesigns the costume</h2>
      <p className={para}>
        With the web joined to the tail, a strap up the spine has nowhere to go.
        The garment needed no back at all. I drew three front-only variants: A,
        a front panel held by a neck collar and padded loops round each upper
        thigh, like a climbing harness; B, a rigid moulded gorget on the
        shoulders with the panel clipped to thigh holsters; and C, a short bib
        from a wide collar alone, which would flap in flight. C was dropped.
        Asking for a back view that &ldquo;must show the bare back&rdquo; made
        &ldquo;no back&rdquo; checkable at a glance.
      </p>
      <Wide caption="Garment flats in front, side and back views, two seeds each. Top: A; the right-hand seed drew a closed vest with a back and was rejected. Bottom: B.">
        <Shot
          name="garment-v4"
          alt="Technical flats on pale mannequins: front panels with collars and orange thigh loops; most have bare backs."
        />
      </Wide>
      <p className={para}>
        Then a garment-only swap onto the fixed figure. All four kept the head,
        arms, webbing and tail. Both B renders had a fault: the mannequin&apos;s
        pale skin leaked onto his thighs where the garment didn&apos;t cover.
        Everything in a reference image is a suggestion, including the parts the
        prompt says to ignore.
      </p>
      <Wide caption="Garment swap, A and B, two seeds each. B shows the mannequin's skin leaking onto the thighs.">
        <Shot
          name="garment-swap"
          alt="Four dressed renders labelled A seed 9511, A seed 9512, B seed 9511, B seed 9512."
        />
      </Wide>

      <h2 className={h2}>The pick: smock A, seed 9512</h2>
      <p className={para}>
        The final choice came from behaviour, not looks. Cinnabarians inflate
        their throat pouch to speak and puff up their whole body when upset.
        Anything rigid around the neck or body, like B&apos;s gorget, would
        choke the pouch or burst. So kit for this species is soft, stretchy and
        strap-based: fabric panels and padded webbing loops, never hard shells.
        The anatomy decided the web joins the tail; the web redesigned the
        costume; and the species&apos; inflation picked the final version.
      </p>
      <div className="mt-site-4 max-w-[28rem]">
        <Figure caption="The locked design: one tongue from the snout tip, organic bulging eyes, a sealed throat pouch, four arms with the web fused into them down to the tail, and the front-only smock.">
          <Shot
            name="final"
            alt="The locked design: a black-furred four-armed alien with an anteater snout, large amber eyes, a red throat pouch, grey membranes from the arms to a pointed tail, and a charcoal and orange front-only smock."
          />
        </Figure>
      </div>

      <h2 id="tail-update" className={`${h2} scroll-mt-site-6`}>
        Update, 1 December 2026: the tail
      </h2>
      <p className={para}>
        After the pick I went back to the story, and two things changed.
      </p>

      <h3 className={h3}>The eyes can&apos;t act</h3>
      <p className={para}>
        My first expression set acted with the eyes: narrowing, widening,
        glaring. The story rules that out. The narrator feels &ldquo;two massive
        eyes, each fully the size of my own head&rdquo;, and he is
        &ldquo;physiologically incapable of blinking.&rdquo; His eyes only
        point. Real animals cover both halves: a tarsier&apos;s eyes are so
        large they can&apos;t move in their sockets, and a chameleon&apos;s lids
        are fused to the eyeball, so it can&apos;t blink. He gets tarsier-scale
        eyes in chameleon turrets, and his acting moves to the throat sac,
        inflation, the tongue and posture. That is a better acting problem
        anyway: a partner the human beside him literally can&apos;t read by his
        face.
      </p>

      <h3 className={h3}>A tail that moves, with the web still on it</h3>
      <p className={para}>
        I wanted a more dynamic tail. The difficulty is that the membrane joins
        the tail, and that pins it. Six attempts fell short, and the failures
        all had the same shape: the model freed the tail from the web.
      </p>
      <Wide caption="Text edit 1: the tail curves, but it is freed from the web at its base.">
        <Shot
          name="tail-freed"
          alt="The base figure and three edits where the tail swings free in a curve below the membrane."
        />
      </Wide>
      <Wide caption="Text edit 2, asking for the web to stay joined along a curving tail: freed again, now at the ankles.">
        <Shot
          name="tail-text-2"
          alt="The figure with larger eyes and three edits where a thick tail curls free below the ankles."
        />
      </Wide>
      <p className={para}>
        Prose couldn&apos;t hold it, so I drew it. I extended the body-plan
        function with a curved tail: a Bezier swung out at hip height, the
        membrane stretched to the tail&apos;s far edge on one side and fanned
        from the lower arm with pleat lines on the other, and only a rudder tip
        free. As image 2 of an edit, the web shrank back to the arms. As image
        1, rendered as the character, every seed still let the curving tail go
        free. The model&apos;s prior is strong: a curving tail is a free tail.
      </p>
      <div className="wide mt-site-4 grid gap-site-4 sm:grid-cols-[1fr_3fr]">
        <Figure caption="The curved-tail layout, drawn in code.">
          <Shot
            name="tail-layout"
            alt="Flat diagram with a black tail curving out to the right and the membrane following it, with pleat lines."
          />
        </Figure>
        <div className="grid gap-site-4">
          <Figure caption="The layout as a reference (image 2): the web shrinks back.">
            <Shot
              name="tail-layout-ref"
              alt="The layout and three renders with a thick tail curling free under the membrane."
            />
          </Figure>
          <Figure caption="The layout as the image to edit (image 1): still a free tail.">
            <Shot
              name="tail-layout-base"
              alt="The layout and three renders; the tails curve free of the membrane, one falls back to a straight tail."
            />
          </Figure>
        </div>
      </div>
      <p className={para}>
        Attempts five and six took the model out of the geometry. The
        straight-tail figure already had the web joined along the tail, so I
        bent its pixels: a displacement field that grows below the feet and
        fades away from the centre line, so the tail and the membrane&apos;s
        lower edge swing together while the body stays put. A light
        &ldquo;repair only the distortions&rdquo; edit then smoothed the
        stretched fur.
      </p>
      <CodeBlock label="Excerpt from the tail warp (Python, NumPy)">
        {WARP_CODE}
      </CodeBlock>
      <Wide caption="The warp at three strengths. The tail and the web's lower edge move together.">
        <Shot
          name="tail-warp"
          alt="The figure and three warped copies, the tail and membrane tip bending further right in each."
        />
      </Wide>
      <Wide caption="Cleanup edits. A gentle swing survives a light cleanup (clean s9711); on the S-curves the cleanup freed the tail again.">
        <Shot
          name="tail-warp-clean"
          alt="Five renders: the warped figure, two cleanups of a single swing, and two cleanups of an S-curve."
        />
      </Wide>
      <p className={para}>
        That half-worked: only a gentle swing survived, and even then the
        cleanup tended to straighten it. What actually fixed it was an
        observation about anatomy, not a better technique. Every prompt and
        every drawing had described the tail as a thick, bushy tail starting at
        the bottom of the pelvis and hanging between the legs, with the membrane
        beside it. But seen from the underside, a tail inside a membrane is a
        thin ridge: a seam down the middle of one continuous sheet, starting at
        the pelvis with no gap. Only the part past the membrane&apos;s edge is a
        bushy tuft. A colugo seen from below looks exactly like that. A thick
        separate tail reads to the model as a free tail, so it freed it.
        Described as a ridge, there was nothing left to pull apart, and it held
        on all three seeds.
      </p>
      <Wide caption="Close-up of the ridge edit, three seeds: a thin furred seam down one continuous membrane, a bushy tuft past its edge.">
        <Shot
          name="tail-ridge-zoom"
          alt="Close-ups below the smock: a thin furred line runs down the centre of the membrane between the legs, ending in a tuft."
        />
      </Wide>
      <Wide caption="The ridge edit on the unwarped figure (seeds 9721-9723) and on the warped one (right four), where it straightened the curve again.">
        <Shot
          name="tail-ridge"
          alt="Eight full figures; the ridge edits show a thin tail line inside the membrane."
        />
      </Wide>
      <p className={para}>
        Order matters. Running the ridge edit on the warped figure straightened
        the curve, but warping the ridge version bends the seam and the
        membrane&apos;s edge together, and the tuft swings out freely: a dynamic
        tail with the web still attached.
      </p>
      <Wide caption="Structure first, then the warp: the ridge versions warped at two strengths.">
        <Shot
          name="tail-ridge-warp"
          alt="The ridge figure and four warped copies with the tail seam and tuft curving to the right."
        />
      </Wide>
      <p className={para}>
        Then the same light cleanup edit as before, and this time all four
        cleanups kept the web on the curved tail. The thick tail had
        straightened back under cleanup; the thin ridge survived it, because the
        model no longer sees a separate limb to &ldquo;correct&rdquo;.
      </p>
      <Wide caption="Cleanup of the warped ridge versions, two strengths and two seeds each. Every one keeps the web on the curve.">
        <Shot
          name="tail-ridge-clean"
          alt="Two warped figures and four cleaned-up copies, each with the membrane following a tail curving to the right."
        />
      </Wide>
      <div className="mt-site-4 max-w-[28rem]">
        <Figure caption="The result: warp 400, cleanup seed 9741. The tail curves and swings, a thin seam inside the membrane, with a free tuft at the tip.">
          <Shot
            name="tail-final"
            alt="The character with huge round eyes, arms spread; below the smock the membrane follows a thin tail curving to the right, ending in a bushy tuft."
          />
        </Figure>
      </div>
      <p className={para}>Two lessons I&apos;m keeping:</p>
      <ul className="mt-site-3 list-disc pl-site-5">
        <li>
          Describe a structure as it looks from the viewer&apos;s side, not as
          you know it to be.
        </li>
        <li>
          When the model&apos;s prior fights a shape, do the geometry in code
          and use the model only for cleanup.
        </li>
      </ul>

      <h2 className={h2}>What carried over</h2>
      <div className="wide mt-site-4 overflow-x-auto">
        <table className="w-full border-collapse font-sans text-step-small">
          <thead>
            <tr className="border-b border-rule-strong text-left">
              <th className="py-site-2 pr-site-4">Problem</th>
              <th className="py-site-2 pr-site-4">Technique</th>
              <th className="py-site-2">Why it works</th>
            </tr>
          </thead>
          <tbody>
            {[
              [
                "Anatomy the model doesn't know",
                "A layout diagram drawn in code, as the image to edit",
                "The model copies a layout far more reliably than it follows prose",
              ],
              [
                "Checking anatomy is consistent",
                "Orthographic turnaround",
                "It has to resolve where limbs attach in 3D",
              ],
              [
                "A head that stays on-model",
                "Reference-guided head sheet",
                "The reference anchors colours; text alone leaks them",
              ],
              [
                "A garment for a non-human body",
                "A technical flat of the garment alone",
                "Separates what the garment is from how it is worn",
              ],
              [
                "Assembling the parts",
                "One edit of the body, head and garment as references",
                "Editing the body keeps its anatomy",
              ],
              [
                "Colour schemes",
                "Colour-only edits of the finished figure",
                "Shape and pose stay identical",
              ],
              [
                "Expressions and motion",
                "Single-view edits of one picked image",
                "Edits on multi-view sheets drift between views",
              ],
              [
                "A part the model keeps separating",
                "Describe it as the viewer sees it (a seam in the membrane)",
                "Nothing is left for the model to pull apart",
              ],
              [
                "A shape the model's prior refuses",
                "Warp the pixels in code, then a light cleanup edit",
                "The geometry is deterministic; the model only repairs texture",
              ],
              [
                "Emotion on a face that can't move",
                "Move the acting to other parts",
                "The model defaults to eyelid and brow acting",
              ],
              [
                "Things that must not appear",
                "Describe what is there instead",
                "CFG 1 ignores the negative prompt",
              ],
            ].map(([problem, technique, why]) => (
              <tr key={problem} className="border-b border-rule align-top">
                <td className="py-site-2 pr-site-4">{problem}</td>
                <td className="py-site-2 pr-site-4">{technique}</td>
                <td className="py-site-2">{why}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className={h2}>Next</h2>
      <p className={para}>
        The next stage is keeping him on-model across poses and expressions: the
        eyes, the dataset and the LoRA are on{" "}
        <Link href="/technical-art/character-lora">
          Training a LoRA for a generated character
        </Link>
        . After that come two deliberate experiments on the snout tip: a second,
        smaller tongue, and variants of the opening. More on the tooling behind
        all of this is on{" "}
        <Link href="/technical-art/local-gpu-and-mcp">
          Local GPU and MCP job server
        </Link>{" "}
        and <Link href="/technical-art/ai-art-pipeline">AI art pipeline</Link>.
      </p>
    </>
  );
}
