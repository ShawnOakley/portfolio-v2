import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BackLink } from "@/components/site/BackLink";
import { Callout } from "@/components/ui/Callout";
import { Figure } from "@/components/ui/Figure";

export const metadata: Metadata = {
  title: "Training a LoRA for Courts-The-Storm",
  description:
    "A running log: locking an alien character's canon, solving his eyes with photo references, and building a dataset a LoRA can learn from.",
};

const h2 = "mt-site-7 text-step-2";
const h3 = "mt-site-5 text-step-1";
const para = "mt-site-3";

/** Web copies of the renders, in public/technical-art/courts/. */
const SHOTS = {
  "lora-expr-eyes": [1600, 378],
  "lora-eyes-size": [1496, 607],
  "lora-eyes-pass2": [1496, 607],
  "lora-pupils-text": [1080, 840],
  "lora-pupils-splitcrack": [1600, 249],
  "lora-pupils-photo": [1600, 491],
  "lora-poses": [1600, 300],
  "lora-repair": [1600, 225],
  "lora-inflate-all": [1122, 607],
  "tail-final": [832, 1248],
} as const;

type ShotName = keyof typeof SHOTS;

/** A render that opens full size when clicked. */
function Shot({ name, alt }: { name: ShotName; alt: string }) {
  const [width, height] = SHOTS[name];
  const src = `/technical-art/courts/${name}.webp`;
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

export default function CourtsLoraPage() {
  return (
    <>
      <BackLink href="/technical-art" label="Back to Technical Art" />
      <h1>Training a LoRA for Courts-The-Storm</h1>
      <p className="lede">
        The second part of{" "}
        <Link href="/technical-art/courts-the-storm">
          Designing Courts-The-Storm
        </Link>
        . That page ends with a locked design. This one is about keeping him
        on-model across every pose and expression a game needs, which means
        training a LoRA, which means first deciding exactly what he is.
      </p>
      <div className="mt-site-4">
        <Callout kind="note">
          A running log, updated as the work happens. Last updated 1 December
          2026. The canon decision at the end is still open, and no LoRA has
          been trained yet.
        </Callout>
      </div>

      <h2 className={h2}>Why a LoRA, and why not on Qwen</h2>
      <p className={para}>
        Qwen Image 2.1 edits hold one image well. Across dozens of poses and
        expressions they drift: each edit is a fresh interpretation of the
        references, and small changes add up. A LoRA bakes the character into
        the model&apos;s weights, so every render starts from the same identity.
      </p>
      <p className={para}>
        A LoRA can&apos;t be trained on Qwen Image with my GPU, an RTX 3080 with
        12 GB. So the plan is to train it on a model that fits, Krea or Anima,
        and then feed that LoRA&apos;s renders back into Qwen as reference
        images. The LoRA carries the identity; Qwen keeps doing what it is good
        at, editing with several references at once. The training and checking
        method is the same one I use for other characters, described on{" "}
        <Link href="/technical-art/ai-art-pipeline">AI art pipeline</Link>.
      </p>

      <h2 className={h2}>Lock the canon before training</h2>
      <p className={para}>
        A LoRA learns whatever is in its dataset, mistakes included. Every
        unsettled feature becomes noise the model averages over. So the figure
        has to be settled first. The tail is settled: a thin ridge inside the
        membrane, posed with a code warp (the{" "}
        <Link href="/technical-art/courts-the-storm#tail-update">
          tail update
        </Link>{" "}
        has the full story). The eyes were not.
      </p>

      <h2 className={h2}>The eyes</h2>
      <h3 className={h3}>1. Re-read the source</h3>
      <p className={para}>
        My first expression set acted with the eyes: narrowing, widening,
        glaring. They read well, and they were wrong. The story says Courts is
        &ldquo;physiologically incapable of blinking&rdquo; and turns to look
        &ldquo;with the exact same unblinking expression.&rdquo; His eyes point;
        they don&apos;t emote. That turned the eyes from an acting tool into
        pure design, and moved his acting to the throat sac, inflation, the
        tongue and posture.
      </p>
      <Wide caption="The first expression set. The model acted with the eyelids and brows, which the story rules out.">
        <Shot
          name="lora-expr-eyes"
          alt="Seven expressions of Courts: neutral, happy, worried, angry, speaking, speaking loudly and inflated; several narrow or widen the eyes."
        />
      </Wide>

      <h3 className={h3}>2. Check it&apos;s plausible</h3>
      <p className={para}>
        The story also makes them huge: &ldquo;two massive eyes, each fully the
        size of my own head&rdquo;, on a three-foot body. Two real animals cover
        it. A <a href="https://en.wikipedia.org/wiki/Tarsier">tarsier&apos;s</a>{" "}
        eyes are each about as large as its brain, so large they can&apos;t move
        in their sockets. A{" "}
        <a href="https://en.wikipedia.org/wiki/Chameleon_vision">
          chameleon&apos;s
        </a>{" "}
        lids are fused to the eyeball, so it can&apos;t blink, and each eye
        turns on its own. Courts gets both: tarsier-scale eyes in chameleon
        turrets, set high on the skull.
      </p>

      <h3 className={h3}>3. Size by edit</h3>
      <p className={para}>
        One edit made the eyes bigger and crowned them on the skull, with no
        lids. A second &ldquo;twice as big&rdquo; pass barely grew them.
        &ldquo;Bigger&rdquo; edits saturate. Reaching the story&apos;s scale
        will need the size drawn into a reference, the same way the four arms
        needed a layout drawing.
      </p>
      <Wide caption="First size pass. Seed 9623 (right) was the pick.">
        <Shot
          name="lora-eyes-size"
          alt="The base figure and three edits with larger, lidless eyes set high on the head."
        />
      </Wide>
      <Wide caption="Second pass: the pupils became horizontal goat slots, but the eyes hardly grew.">
        <Shot
          name="lora-eyes-pass2"
          alt="The picked figure and three edits with horizontal slot pupils and eyes of about the same size."
        />
      </Wide>

      <h3 className={h3}>4. Pupils by text</h3>
      <p className={para}>
        With an eye that can&apos;t emote, the pupil is the eye&apos;s whole
        design, and it is a cheap place to make an alien read as alien. I tried
        eight shapes from real animals by text alone: a cuttlefish W, a
        gecko&apos;s row of pinholes, a crescent, a ring, a dumbbell, a double
        slot, cracked glass and a keyhole. The edit stamped flat symbols. The W
        came out as a letter, the keyhole as an icon. A combined &ldquo;split
        and cracked&rdquo; pupil didn&apos;t take either; the cracks came out
        faint.
      </p>
      <div className="mt-site-4">
        <Figure caption="Eight text-described pupils on the picked eyes (top left). Most read as symbols painted on, not living tissue.">
          <Shot
            name="lora-pupils-text"
            alt="A grid of nine close-ups of the eyes with pupils shaped as a W, pinholes, a crescent, a ring, a dumbbell, two slots, a crack and a keyhole."
          />
        </Figure>
      </div>
      <Wide caption="Split, cracked, and three seeds of the two combined. The cracks stay faint.">
        <Shot
          name="lora-pupils-splitcrack"
          alt="Five close-ups: two slot pupils, a cracked pupil, and three combinations of both."
        />
      </Wide>

      <h3 className={h3}>5. Pupils by photograph</h3>
      <p className={para}>
        Text can&apos;t describe living tissue well enough. So I went to real
        eyes: the grid of Suren Manvelyan&apos;s macro photographs in{" "}
        <a href="https://nautil.us/jeepers-creepers-where-the-heck-did-you-get-those-peepers-234345">
          Rose Eveleth&apos;s Nautilus article on animal pupils
        </a>
        . I picked three pupils (ragged brown tissue curtains over a blue-black
        opening; a thin horizontal slit on a fibrous iris; a slit with dark,
        frilly fringes) and, for the outer eye, a murky, mottled yellow-green
        texture I called &ldquo;pond scum&rdquo;.
      </p>
      <p className={para}>
        Each went into a three-image edit: image 1 is the figure, image 2 the
        pupil photo, image 3 the sclera photo. The prompt names what to take
        from each and ends &ldquo;do not copy anything else from images 2 or
        3&rdquo;. This is the multi-reference edit doing exactly what it is for:
        the references carry what words can&apos;t.
      </p>
      <Wide caption="Photo-referenced pupils, two seeds each, after the starting eyes (top left). Frills, horizontal slit, fringed slit, and a combination, all with the pond-scum outer eye.">
        <Shot
          name="lora-pupils-photo"
          alt="Ten close-ups of the eyes: ragged tissue curtains over dark pupils, thin horizontal slits, fringed slits, on mottled green outer eyes."
        />
      </Wide>
      <div className="mt-site-4">
        <Callout kind="note">
          The photographs are copyrighted and were used only as private
          reference input. They are not reproduced here; follow the link to see
          them.
        </Callout>
      </div>

      <h2 className={h2}>The dataset problem</h2>
      <p className={para}>
        A LoRA needs the character in many poses. Making those poses with edits
        of the canonical figure hits the anatomy problem from the first page
        again: pose edits restructure the body, and restructuring drops parts.
        Glide and cling kept the membrane. Crouch, sit and the medic pose mostly
        lost it, and the medic pose lost the four-arm layout.
      </p>
      <Wide caption="Pose edits of the canonical figure. The inflation stages work; crouch, sit and medic lose the membrane.">
        <Shot
          name="lora-poses"
          alt="Nine poses: glide, crouch, cling, medic, sit, three inflation stages and float."
        />
      </Wide>
      <p className={para}>
        The inflation stages worked well, and the soft smock and leg loops
        stretched around the swelling: the no-hard-shells rule paying off.
        Inflating everything at once, membranes included, swelled the membranes
        into thick quilted cushions. That reads a little like a tortoise shell,
        which is close to the very thing the costume rule avoids; it may want
        thin, translucent, balloon-like membranes instead.
      </p>
      <div className="mt-site-4">
        <Figure caption="Full inflation (left) and everything inflating at once (right two). The quilted membranes start to look like a shell.">
          <Shot
            name="lora-inflate-all"
            alt="Three inflated figures; the right two have thick quilted membranes around a ball-shaped body."
          />
        </Figure>
      </div>
      <p className={para}>
        A repair edit, &ldquo;restore the membrane exactly as in image 2&rdquo;
        with the canonical figure as image 2, barely changed anything. It added
        a hand on one pose and a little membrane on another. Restoring a part
        works when the layout implies it, as with the tail on the first page,
        not when the pose has no room for it.
      </p>
      <Wide caption="Repair edits, two seeds per pose, after each original. Almost nothing comes back.">
        <Shot
          name="lora-repair"
          alt="Twelve figures in crouch, sit, medic and cling poses, each original followed by two near-identical repair attempts."
        />
      </Wide>
      <p className={para}>
        So the dataset poses should start from structure, not be repaired
        afterwards: posed versions of the code-drawn body plan, or code warps of
        good frames, the two things that worked for the arms and the tail. That
        is the next step.
      </p>

      <h2 className={h2}>Training</h2>
      <div className="mt-site-4">
        <Callout kind="limit">
          Not started. This section will cover the dataset, the base model
          chosen, the check renders and the verdicts, once there are any.
        </Callout>
      </div>

      <h2 className={h2}>The canon decision</h2>
      <p className={para}>
        The figure the LoRA learns from. The tail is decided; the eyes are the
        last open question, between the photo-referenced pupils above.
      </p>
      <div className="mt-site-4 max-w-[28rem]">
        <Figure caption="Current candidate: the ridge tail, warped and cleaned up. The eyes on this render predate the photo-referenced pupils.">
          <Shot
            name="tail-final"
            alt="Courts with huge round eyes, arms spread; the membrane follows a thin tail curving to the right, ending in a bushy tuft."
          />
        </Figure>
      </div>
      <div className="mt-site-4">
        <Callout kind="note">
          Open. The final eyes and the locked figure go here once chosen.
        </Callout>
      </div>
    </>
  );
}
