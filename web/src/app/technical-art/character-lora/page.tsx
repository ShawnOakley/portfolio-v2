import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BackLink } from "@/components/site/BackLink";
import { Callout } from "@/components/ui/Callout";
import { Figure } from "@/components/ui/Figure";
import { Tldr } from "@/components/ui/Tldr";

export const metadata: Metadata = {
  title: "Training a LoRA for a generated character",
  description:
    "Part two of a proof-of-concept game-asset workflow: locking the test character's canon, solving his eyes with photo references, and building a dataset a LoRA can learn from.",
};

const h2 = "mt-site-7 text-step-2";
const h3 = "mt-site-5 text-step-1";
const para = "mt-site-3";

/** Web copies of the renders, in public/technical-art/character/. */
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
  "lora-eyes-transition": [1360, 672],
  "lora-eyes-interior": [1360, 672],
  "lora-tufts-zoom": [1600, 324],
  "lora-tufts": [1328, 545],
  "canon-v1": [832, 1248],
  "lora-tongue": [1320, 1168],
  "col-body": [1600, 337],
  "col-eye-merged": [1600, 324],
  "col-eye-zones": [1140, 732],
  "col-mix": [1600, 303],
  "col-round3-bodies": [1164, 482],
  "col-round3-eyes": [1600, 873],
  "col-darkred": [1600, 259],
  "col-pouch": [1125, 536],
  "col-cape": [1600, 525],
  "canon-v2": [832, 1248],
  "canon-v3": [832, 1248],
  "vent-generated": [1600, 639],
  "vent-generated-short": [1050, 686],
  "vent-compare": [1600, 639],
  "hand-snout": [912, 484],
  "hand-badge": [772, 354],
  "hand-claws-left": [782, 384],
  "hand-brow": [672, 430],
  "hand-tail": [572, 554],
  "hand-glow": [1188, 274],
  "hand-vent": [692, 614],
  "canon-v3-paint": [832, 1248],
  "hand-vent-wide": [692, 614],
  "canon-v5": [832, 1248],
  "pilot-views": [1600, 306],
  "pilot-back": [996, 545],
  "pilot-backlegs": [996, 545],
  "pilot-expr-infl": [1600, 275],
  "pilot-poses": [1440, 840],
  "train-dataset": [1200, 1726],
  "train-qa": [1600, 910],
  "train-final": [1600, 458],
  "train-anima-vs-krea": [1600, 1125],
  "train-krea-final": [1600, 601],
} as const;

/** The edits that led to canon v1, each with one job. */
const LINEAGE = [
  {
    step: "Smock A",
    seed: "9512",
    job: "The locked design from the first page",
  },
  { step: "Eyes", seed: "9623", job: "Bigger, lidless, crowned on the skull" },
  {
    step: "Ridge tail",
    seed: "9722",
    job: "The tail as a seam in the membrane",
  },
  {
    step: "Warp + clean",
    seed: "9741",
    job: "Curve the tail in code, then a light repair",
  },
  {
    step: "Photo pupils",
    seed: "9752",
    job: "Three-image edit: figure, pupil photo, texture photo",
  },
  {
    step: "Inner halo",
    seed: "9771",
    job: "Brown cracked zone around the slit; rim dropped",
  },
  { step: "Tufts", seed: "9783", job: "Ragged texture moved into the fur" },
];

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

export default function CharacterLoraPage() {
  return (
    <>
      <BackLink href="/technical-art" label="Back to Technical Art" />
      <h1>Training a LoRA for a generated character</h1>
      <p className="lede">
        The second part of{" "}
        <Link href="/technical-art/character-from-description">
          Game character from a written description
        </Link>
        , a proof-of-concept workflow for creating game assets from a physical
        description, tested on an alien character I wrote. That page ends with a
        locked design. This one is about keeping him on-model in every pose and
        expression a game needs. That takes a LoRA, and a LoRA needs a canon
        that is fully decided first.
      </p>
      <div className="mt-site-4">
        <Callout kind="note">
          A running log. Last updated 1 December 2026: shape and eyes locked as
          canon v1; <a href="#colour">colour</a> through canon v2 and v3; then{" "}
          <a href="#hand-pass">a smock vent and a hand pass</a> for canon v4,
          and a wider vent for canon v5, the current canon; then{" "}
          <a href="#pilot">a pilot dataset</a> of views, expressions and warped
          poses; then the full dataset and{" "}
          <a href="#training">the first LoRA</a>, trained and tested.
        </Callout>
      </div>

      <Tldr
        summary={[
          "Part two of the character workflow: keeping the alien on-model in every pose and expression a game needs, which takes a LoRA and a canon that is fully decided first.",
          "I settled his eyes with photo references, then colour, a smock vent cut around his inflation and a hand pass, up to canon v5, and built a dataset of 51 training images.",
          "The first LoRA, on Anima, is recognisably him and works on prompts it never saw. Krea 2 on the same data is more faithful. Both mostly collapse his four arms to two, so a v2 dataset is next.",
          "A running log, last updated 1 December 2026.",
        ]}
        lessons={[
          "When text can't describe living tissue, use photographs as reference images. Text-described pupils came out as symbols; photo-referenced ones read as tissue.",
          "Make dataset poses from structure, not pose edits. Edits lost the membrane and repair edits brought almost nothing back; a warp of the whole picture kept it attached.",
          "Keep judging apart from generating. A review against written rules rejected about half the candidates, including faults I had accepted.",
          "Anatomy the base model has no prior for has to be unmissable in many images. The same gap on two different bases means the gap is in the data.",
          "Time a short probe before any long run, and check my own past runs first: the faster Krea 2 recipe was already in my notes.",
        ]}
      />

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
        <Link href="/technical-art/character-from-description#tail-update">
          tail update
        </Link>{" "}
        has the full story). The eyes took longer.
      </p>

      <h2 className={h2}>The eyes</h2>
      <h3 className={h3}>1. Re-read the source</h3>
      <p className={para}>
        My first expression set acted with the eyes: narrowing, widening,
        glaring. They read well, and they were wrong. The story says he is
        &ldquo;physiologically incapable of blinking&rdquo; and turns to look
        &ldquo;with the exact same unblinking expression.&rdquo; His eyes point;
        they don&apos;t emote. That turned the eyes from an acting tool into
        pure design, and moved his acting to the throat sac, inflation, the
        tongue and posture.
      </p>
      <Wide caption="The first expression set. The model acted with the eyelids and brows, which the story rules out.">
        <Shot
          name="lora-expr-eyes"
          alt="Seven expressions of the character: neutral, happy, worried, angry, speaking, speaking loudly and inflated; several narrow or widen the eyes."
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
        turns on its own. He gets both: tarsier-scale eyes in chameleon turrets,
        set high on the skull.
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
      <p className={para}>
        One side question was whether the gecko row of pinholes is real. It is,
        roughly: a tokay gecko&apos;s scalloped slit closes down to a row of
        pinholes in bright light (Roth and colleagues, Journal of Vision, 2009).
        That is a state driven by light, not by mood, which suits eyes that
        can&apos;t emote.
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
        eyes: the grid of twelve of Suren Manvelyan&apos;s macro photographs at
        the top of{" "}
        <a href="https://nautil.us/jeepers-creepers-where-the-heck-did-you-get-those-peepers-234345">
          Rose Eveleth&apos;s Nautilus article on animal pupils
        </a>
        , four across and three down. I picked three pupils: ragged brown tissue
        curtains over a blue-black opening (bottom row, first), a thin
        horizontal slit on a fibrous iris (middle row, first), and a slit with
        dark, frilly fringes (top row, last). For the eye surface I picked a
        murky, mottled yellow-green texture I called &ldquo;pond scum&rdquo;
        (top row, third). On the first run the green tile went in as the pupil
        reference by mistake; once that was corrected, it became the surface
        texture for every variant.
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
      <p className={para}>
        Photographs worked where words hadn&apos;t: every variant reads as
        tissue, not a symbol. The frills became a ring of tooth-like flaps
        around a dark opening. It was striking, but a dark hole with a jagged
        edge reads as a mouth full of teeth, the same trap as the red pouch
        under the snout on the first page. The horizontal and fringed slits were
        the calmest and most goat-like. The combination put the brown frills
        around the iris as a rim, with a green slit iris inside, and that was my
        pick.
      </p>

      <h3 className={h3}>6. Moving the transition inside</h3>
      <p className={para}>
        Next I pushed the change from green to brown into a cracked blend. I
        asked for &ldquo;the transition around the iris&rdquo;, and all three
        seeds put it at the outer edge, between the green and the brown rim.
        That was the wrong end: I wanted the brown cracked zone hugging the
        pupil slit and fading outward into the green. The word
        &ldquo;around&rdquo; had been read as the outer edge. The fix was to
        name the anchor: &ldquo;hugging the slit&rdquo;.
      </p>
      <Wide caption="The transition on the wrong end: green blends into brown at the outer rim. Before (top left) and three seeds.">
        <Shot
          name="lora-eyes-transition"
          alt="Four close-ups of the green slit eyes with a brown crinkled rim and cracks spreading from the outer edge."
        />
      </Wide>
      <p className={para}>
        Even then, it only worked when the outer brown rim was dropped. With the
        rim kept, the model left the brown at the rim and just spread cracks
        over the green. With it gone, a brown cracked halo formed around the
        slit and faded into the green. Seed 9771 had the clearest halo.
      </p>
      <Wide caption="Top: the rim kept; the brown stays outside. Bottom: the rim dropped; a brown cracked halo hugs the slit. Seed 9771 (bottom left) was the pick.">
        <Shot
          name="lora-eyes-interior"
          alt="Four close-ups. The top two keep a brown outer rim; the bottom two have no rim and a brown cracked halo around each slit pupil."
        />
      </Wide>

      <h3 className={h3}>7. Dropping the frills, keeping the texture</h3>
      <p className={para}>
        The frills went for a canon reason. In my renders they had become a
        crinkled brown band between the fur and the iris that I couldn&apos;t
        name: not hair, not eye surface. The closest thing it resembled was a
        fleshy eyelid rim, and he has no lids. In the reference photo the real
        structures sit at the pupil&apos;s edge, and the model never put them
        there.
      </p>
      <p className={para}>
        The ragged texture was worth keeping, so I moved it outside the eyeball:
        scruffy tufts of fur on the eye turrets and the top of the head. Models
        reproduce fur reliably, and the edit left the eye surface untouched.
        Seed 9783 won for a strip of tufts down the middle of the top of the
        head.
      </p>
      <Wide caption="Tufts: the picked eye (left), then three seeds. The iris, halo and slit stay unchanged; the ragged texture is now fur.">
        <Shot
          name="lora-tufts-zoom"
          alt="Four close-ups of the head: the bare eyes, then three versions with scruffy black fur tufts around and above the eyes."
        />
      </Wide>
      <Wide caption="The same tufts on the full figure. Seed 9783 (right) is canon.">
        <Shot
          name="lora-tufts"
          alt="Four full figures of the character, the last three with scruffy fur tufts on the head."
        />
      </Wide>

      <h3 className={h3}>8. Zones, not geometry</h3>
      <p className={para}>
        One worry about all this detail was consistency: a LoRA has to reproduce
        it in every image. The rule I settled on is that canon defines zones,
        not geometry. A green mottled eye surface, a brown cracked halo around a
        horizontal slit, and scruffy tufts on the head must always be there. The
        exact cracks and the exact tufts are organic and may differ from image
        to image, like strands of fur. That makes the design something a dataset
        can actually hold. It also leaves a cheap variant slot for other
        Cinnabarians: the tufts can differ from the body fur, while the green
        eye stays this character&apos;s own.
      </p>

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
        good frames, the two things that worked for the arms and the tail. The{" "}
        <a href="#pilot">pilot</a> at the end of this page does exactly that.
      </p>

      <h2 className={h2}>Canon v1: shape and eyes</h2>
      <p className={para}>
        Canon v1 settled the shape and the eyes; colour came next. Green mottled
        eyes with a brown cracked halo around a horizontal slit, lidless and
        unblinking. A strip of scruffy tufts down the top of the head. One
        tongue from the snout tip, the sealed throat pouch, four arms with the
        web fused into them, and the web running to a tail that is a thin ridge
        inside it, curving out to a free tuft. The soft, front-only smock.
      </p>
      <div className="mt-site-4 max-w-[28rem]">
        <Figure caption="The character, canon v1.">
          <Shot
            name="canon-v1"
            alt="The character with huge green slit-pupil eyes and scruffy fur tufts on his head, arms spread, the membrane following a thin curving tail to a tuft, in a charcoal and orange smock."
          />
        </Figure>
      </div>
      <p className={para}>
        It took six steps from the first page&apos;s locked design, and each did
        one job: a single-purpose edit or a step in code. That is the same
        component approach the design started with, applied to fixes instead of
        parts.
      </p>
      <div className="wide mt-site-4">
        <Figure caption="The lineage of canon v1. Each step changes one thing and keeps the rest.">
          <ol className="m-0 grid list-none gap-site-3 p-0 sm:grid-cols-4 lg:grid-cols-7">
            {LINEAGE.map((item, i) => (
              <li
                key={item.step}
                className="rounded-site border border-rule-strong px-site-3 py-site-3"
              >
                <p className="m-0 font-sans text-step-small text-ink-soft">
                  {i + 1} · seed {item.seed}
                </p>
                <p className="m-0 font-serif text-step-1 font-semibold">
                  {item.step}
                </p>
                <p className="mt-site-1 mb-0 font-sans text-step-small">
                  {item.job}
                </p>
              </li>
            ))}
          </ol>
        </Figure>
      </div>

      <h3 id="tongue" className={`${h3} scroll-mt-site-6`}>
        The tongue: colour from the inside, width pinned
      </h3>
      <p className={para}>
        The tongue is the one part of his insides you see, so I took its colour
        from the story&apos;s description of Cinnabarian muscle under a wound:
        &ldquo;bright orange muscle tissue flecked with purple and blue fibrous
        veins.&rdquo; That ties the outside of the design to the medical scenes.
        I tried two readings: blue-purple mottled with orange flecks, and orange
        threaded with purple-blue veins.
      </p>
      <p className={para}>
        The first blue-purple recolour fattened the thin tongue into a sausage.
        The colour words were the cause: &ldquo;glossy, mottled blotches&rdquo;
        carry volume, and the model made room for them. The fix was to pin the
        width to something visible in the image: exactly as slender as in image
        1, much narrower than the metal ring at the snout tip, tapering to a
        fine point, not thickened. That held on all four seeds, in both
        readings.
      </p>
      <Wide caption="Canon v1 (top left), the first blue-purple pass that thickened the tongue, and four slender versions with the width pinned to the snout ring.">
        <Shot
          name="lora-tongue"
          alt="Six close-ups of the head: the original thin red tongue, a thick blue-purple tongue, and four slender tongues in blue-purple with orange flecks or orange with purple veins."
        />
      </Wide>
      <p className={para}>
        When an edit changes a part&apos;s colour, check that it didn&apos;t
        change its size too, and pin the size to a landmark in the image. The
        pick is blue-purple with orange flecks, slender; both seeds work.
      </p>

      <h2 id="colour" className={`${h2} scroll-mt-site-6`}>
        Colour: from canon v1 to canon v3
      </h2>
      <p className={para}>
        Canon v1 has more colour zones than a creature usually does: body fur,
        membranes, throat pouch, the head tufts and a two-zone eye. I ran colour
        on two separate axes, each changing one thing. The body axis changed
        fur, membranes, tufts and pouch and held the eyes; the eye axis changed
        only the eyes. The uniform&apos;s charcoal and orange were named as
        fixed in every prompt: those colours belong to the service, not the
        species.
      </p>
      <Wide caption="The body axis: seven palettes on canon v1 (left). Shape, pose, tail, smock and eyes all held, and the head tufts took their own colour.">
        <Shot
          name="col-body"
          alt="Eight full figures in different palettes: black, oil-slick teal, red, slate blue, black with yellow stripes, sand, olive and pale pink."
        />
      </Wide>

      <h3 className={h3}>Name every zone, or they merge</h3>
      <p className={para}>
        Colour-only eye edits flattened the two-zone eye. Amber came out solid
        oxblood, teal came out solid teal, and violet recoloured only one eye.
        The fix was to name each zone by its position: &ldquo;the outer iris
        away from the slit is X; the cracked zone hugging the slit is Y; the
        colour shifts gradually through the same cracks&rdquo;. Every result
        then kept both zones. The accidental odd eye became a deliberate one:
        one canon eye and one violet-yellow eye works.
      </p>
      <Wide caption="First eye recolours: each eye collapses to one flat colour, and violet changes only one eye.">
        <Shot
          name="col-eye-merged"
          alt="Four close-ups: the canon two-zone eyes, then solid red, solid teal, and one violet eye beside one canon eye."
        />
      </Wide>
      <div className="mt-site-4">
        <Figure caption="The same recolours with each zone named by position. Every eye keeps its two zones and the cracked blend.">
          <Shot
            name="col-eye-zones"
            alt="Nine close-ups of two-zone eyes in amber, teal and violet, plus odd pairs with one canon eye and one violet eye."
          />
        </Figure>
      </div>

      <h3 className={h3}>A palette as a template</h3>
      <p className={para}>
        Next I mixed the traits I liked from the body sheet: the oil-slick
        sheen, lighter highlight streaks in the fur, a crimson-mustard pouch and
        rust tufts. I wrote the palette as one template with named slots (fur,
        streak, tufts, cape), so any mix is a fill-in, and so are other members
        of the species. Lighter fur and membranes made the green eyes pop. One
        trait went wrong: &ldquo;dark bottle-green bare skin on his arms&rdquo;
        spread over the arms, legs and even the snout. He has no bare arm skin,
        so the model had nowhere to put it except everywhere. A colour needs a
        place that exists.
      </p>
      <Wide caption="Four palette mixes from one template, two seeds each, after canon v1 (left).">
        <Shot
          name="col-mix"
          alt="Nine full figures: canon v1 and eight mixes with teal skin, rust tufts and dark or pale olive membranes."
        />
      </Wide>

      <h3 className={h3}>The outside echoes the inside</h3>
      <p className={para}>
        The mixes happened to match the story&apos;s insides, orange muscle and
        purple-blue veins, so I made it a rule: the exterior palette echoes the
        interior. I took the light-bodied &ldquo;ash&rdquo; mix&apos;s contrast
        into the dark &ldquo;rust&rdquo; one (a pale cape on the dark body, with
        mottled skin showing through thinner fur), and chose eye colours by
        value contrast: dark, saturated eyes on a light body, luminous eyes on a
        dark one. I also tried the pupil as a third colour zone. It barely
        registered: the slit is too thin for a colour to show at this size.
      </p>
      <div className="mt-site-4">
        <Figure caption="Round 3 bodies: ash, rust, and two seeds moving ash's contrast into rust. All carry the new tongue.">
          <Shot
            name="col-round3-bodies"
            alt="Four full figures with teal bodies, rust tufts and pale or dark olive membranes."
          />
        </Figure>
      </div>
      <Wide caption="Eye colours by value contrast. Top: dark eyes on the light body. Bottom: luminous eyes on the dark body.">
        <Shot
          name="col-round3-eyes"
          alt="Ten upper-body close-ups with two-zone eyes in violet, cobalt, blood orange, chartreuse and ice blue."
        />
      </Wide>
      <p className={para}>
        Each of these was a stack of one-zone edits. Rather than restart the
        batch when the tongue changed, I applied the picked tongue as a final
        edit to every finished sample.
      </p>

      <h3 className={h3}>Extend an artefact until it reads as a choice</h3>
      <p className={para}>
        One eye had a red smear at the iris edge that wouldn&apos;t go away. So
        I tried making it intentional: a gradient from blood red at the rim to
        near-black at the centre, or a whole iris of dried-blood red. Neither
        reached a true gradient, but both removed the smear. A gradient painted
        in code inside a mask would get there, but that is too much work per
        image for a dataset, so dark red stays an alternate look.
      </p>
      <Wide caption="The smeared eye (left), then two seeds each of a red gradient and a near-black red.">
        <Shot
          name="col-darkred"
          alt="Five close-ups: a yellow eye with a red smear at the rim, then four deep red eyes."
        />
      </Wide>

      <h3 className={h3}>Canon v2, and a hand pass</h3>
      <p className={para}>
        Canon v2 stacked single-zone edits on the rust body: the contrast fix,
        the slender blue-purple tongue, chartreuse eyes with a red slit zone,
        and finally the throat pouch restored to crimson-mustard after it had
        drifted green.
      </p>
      <div className="mt-site-4">
        <Figure caption="The pouch had drifted to green-ochre (left); a pouch-only edit restored crimson-mustard. Seed 9902 became canon v2.">
          <Shot
            name="col-pouch"
            alt="Three figures with chartreuse eyes; the right two have a red and mustard throat pouch."
          />
        </Figure>
      </div>
      <p className={para}>
        Two small things went to a hand paint-over in Photoshop instead of
        another edit: an intense glow on the iris edges that smeared whenever it
        was generated, and a streak of the snout&apos;s teal running up between
        the eyes. That is a division of labour I&apos;ll keep: the model does
        bulk and consistency, a hand pass does small precise effects, and doing
        it on the reference image fixes it once for everything downstream. The
        hand pass itself is <a href="#hand-pass">further down</a>.
      </p>

      <h3 className={h3}>Colour marks function</h3>
      <p className={para}>
        Revising v2, I put the oil-slick sheen back on the cape and recoloured
        the cape to the pouch&apos;s crimson-mustard. That led to a new rule: he
        inflates only where that mottled crimson-mustard tissue is. That means
        the throat pouch, a strip down the front of his body, and the glide
        membranes, which inflate as separate chambers divided by the middle arm.
        The colour now tells you what the tissue does. This replaces the earlier
        idea of his whole body puffing up like a pufferfish. One question it
        opens is costume: the front-only smock covers that strip, so it may need
        a vent or seam that shows it.
      </p>
      <Wide caption="Canon v2 (left), then the cape as a crimson-to-mustard gradient and as pouch-style mottling, two seeds each.">
        <Shot
          name="col-cape"
          alt="Five figures: one with a pale cape, then four with crimson and mustard membranes, two smooth and two mottled."
        />
      </Wide>
      <p className={para}>
        I also tried matching the tongue to the pouch. It stayed slender, but it
        blended into the pouch and cape behind it, and it broke the new rule:
        crimson-mustard should mean &ldquo;inflatable&rdquo;, and the tongue
        doesn&apos;t inflate. So the tongue stays blue-purple, a different organ
        in a different colour.
      </p>

      <h3 className={h3}>Canon v3</h3>
      <p className={para}>
        Canon v3 is canon v2 with the mottled crimson-mustard cape, the
        oil-slick sheen back over it, and the blue-purple tongue kept. From here
        it went to the hand pass.
      </p>
      <div className="mt-site-4 grid max-w-[44rem] gap-site-4 sm:grid-cols-2">
        <Figure caption="Canon v2.">
          <Shot
            name="canon-v2"
            alt="The character with a dark teal body, rust tufts, chartreuse eyes, a crimson-mustard pouch, a blue-purple tongue and pale olive membranes."
          />
        </Figure>
        <Figure caption="Canon v3.">
          <Shot
            name="canon-v3"
            alt="The same character with mottled crimson and mustard membranes carrying an oil-slick sheen, and a slender blue-purple tongue."
          />
        </Figure>
      </div>

      <h2 id="hand-pass" className={`${h2} scroll-mt-site-6`}>
        Canon v4 and v5: the vent and the hand pass
      </h2>

      <h3 className={h3}>A uniform cut around inflation</h3>
      <p className={para}>
        The inflation rule created a costume problem. The front-only smock
        covered the inflatable strip down his front, so it would hide that
        tissue and squeeze it when it swelled. So the smock gets a centre vent
        that shows the strip and lets it swell: the same logic as &ldquo;no hard
        shells&rdquo; on the first page, the uniform cut around how the species
        inflates. Then I shortened the strip, and the vent with it, to end on
        the lower belly, so the panel below can close into a proper crotch piece
        seamed to the thigh loops. Anatomy and garment changed together again.
      </p>
      <p className={para}>
        I made the vent two ways on purpose, generated and hand-painted, to
        compare them.
      </p>
      <Wide caption="Generated vents on canon v3, three seeds. The vent opens and the figure holds, but each seed handles the insignia differently; the right one cuts the round patch in half.">
        <Shot
          name="vent-generated"
          alt="Canon v3 and three versions with an orange-piped vent down the smock showing mottled skin."
        />
      </Wide>
      <div className="mt-site-4">
        <Figure caption="The vent shortened to end on the lower belly. Seed 9941 (middle) closes the panel into a solid crotch piece; it became the generated pick.">
          <Shot
            name="vent-generated-short"
            alt="Three figures; the right two have a shorter vent ending above a solid crotch piece."
          />
        </Figure>
      </div>

      <h3 className={h3}>The hand pass</h3>
      <p className={para}>
        Canon v3 went to Photoshop on the second PC. The &ldquo;hand&rdquo; pass
        was mostly not brushwork. Each fix is its own layer over the untouched,
        locked canon v3, so any fix can be hidden, compared or redone. The
        precise ones are pixel patches computed by script: colour masks inside
        polygons, mirrored or offset texture. Larger areas use Content-Aware
        Fill, and a script assembles the layered PSD, driving Photoshop over its
        COM interface. How jobs reach that PC is on{" "}
        <Link href="/technical-art/local-gpu-and-mcp">
          Local GPU and MCP job server
        </Link>
        .
      </p>
      <div className="mt-site-4 grid gap-site-4 sm:grid-cols-2">
        <Figure caption="Snout. The tongue ran up over the snout; that strip is now snout skin, so the tongue leaves only from the ring. The glossy, chrome-like snout is softened to organic, mottled skin, and the band at the tip gets a safety-orange enamel ridge and a small stone.">
          <Shot
            name="hand-snout"
            alt="Before and after close-ups of the snout: a blue strip over the snout disappears, the snout becomes matte teal, and the metal band gains an orange ridge."
          />
        </Figure>
        <Figure caption="Badge. Fake lettering around the cross is filled with smock black: readable text at this size would never survive.">
          <Shot
            name="hand-badge"
            alt="Before and after close-ups of the round badge: a ring of garbled lettering is replaced by plain black between two rings."
          />
        </Figure>
        <Figure caption="Claws. The upper hands had three claws. A neighbouring claw is copied and offset, written only onto background pixels, so the new one sits behind the others.">
          <Shot
            name="hand-claws-left"
            alt="Before and after close-ups of the upper left hand, with three claws and then four."
          />
        </Figure>
        <Figure caption="Brow. The snout's teal bled up between the eyes into the head tufts; that strip is recoloured rust, and the teal now ends at the base of the snout.">
          <Shot
            name="hand-brow"
            alt="Before and after close-ups between the eyes: green-teal strands become rust-orange tufts."
          />
        </Figure>
      </div>
      <p className={para}>
        The tail took two attempts. Content-Aware Fill replaced the thick
        in-membrane tail with new membrane texture, leaving a thin seam, but a
        dark smudge stayed at the root. Copying membrane from lower down only
        softened it, because that membrane was dark too. The fix worked row by
        row: find the dark run, keep a 4-pixel ridge at its middle, and fill
        each side by mirroring the clean membrane just outside it. The run edges
        jumped from row to row, so they are smoothed over neighbouring rows
        before filling.
      </p>
      <div className="mt-site-4 max-w-[30rem]">
        <Figure caption="Tail. The thick tail inside the membrane becomes a thin seam; only the tuft past the edge stays bushy.">
          <Shot
            name="hand-tail"
            alt="Before and after close-ups of the tail inside the membrane: a wide dark stripe becomes a thin line."
          />
        </Figure>
      </div>
      <p className={para}>
        The iris glow took three. A mask built from each row&apos;s iris pixels
        also glowed along the slit, where too few iris pixels left a hole.
        Fitted ellipses were smooth, but the right iris is egg-shaped and the
        glow drifted inside it. The final version traces each iris outline,
        smooths it, and lights every pixel by its distance from that outline, on
        a Screen layer whose opacity sets the strength.
      </p>
      <Wide caption="Iris edge glow: a thin yellow light along the outer edge of each iris, the effect that smeared every time a model generated it.">
        <Shot
          name="hand-glow"
          alt="Before and after close-ups of both eyes; after, the outer edge of each green iris glows yellow."
        />
      </Wide>

      <h3 className={h3}>The hand vent</h3>
      <p className={para}>
        The hand vent was built on top of the paint-over, so it carries every
        fix. The first try was one long opening with straps across it, and it
        read as a rigid ladder. The second pinches the opening at every anchor
        (collar, straps, chevron, belt) and lets the tissue bulge between them,
        which reads as something soft held in place. The chevron and the pouch
        belt pass over the vent rather than being cut, and the round badge moves
        to the left chest.
      </p>
      <div className="mt-site-4 max-w-[30rem]">
        <Figure caption="The paint-over (left) and the hand-painted vent: pinched at each anchor, bulging between, with the badge moved aside.">
          <Shot
            name="hand-vent"
            alt="Before and after close-ups of the smock front; after, a narrow orange-piped vent shows mottled red skin, and the badge sits to the left."
          />
        </Figure>
      </div>
      <Wide caption="Canon v3, the hand paint-over, the hand vent, and the generated vent (seed 9941).">
        <Shot
          name="vent-compare"
          alt="Four full figures side by side, the last two with a vent down the smock: one narrow and hand-painted, one wider and generated."
        />
      </Wide>
      <p className={para}>
        The comparison was clear. The generated vent is bold and readable at a
        glance, but it sits on the unpainted canon v3, so it has none of the
        hand fixes, and the model decided where the straps and insignia went.
        The hand vent is exact to the spec and carries every fix. Its weakness
        is width: at full-figure size it is so narrow it reads as a dotted line.
        I chose the hand vent, and that became canon v4. Then I widened it.
      </p>

      <h3 className={h3}>Widening it</h3>
      <p className={para}>
        Because the vent is drawn by a script, widening it was a matter of
        changing parameters: the opening about 2.4 times wider at every point,
        slightly heavier piping and straps, and the moved badge shrunk to keep a
        gap beside it. The width exposed two faults the narrow strip had hidden.
        The skin texture is sampled from the throat pouch, and its sample area
        reached into the teal snout, which left a teal patch at the top. Each
        column of the strip also always copied the same column of the pouch,
        which drew a yellow streak down every lobe. Moving the sample area fully
        inside the pouch, and letting the sampled column drift down the strip,
        fixed both.
      </p>
      <div className="mt-site-4 max-w-[30rem]">
        <Figure caption="The narrow hand vent and the wide one, from the same script with different settings.">
          <Shot
            name="hand-vent-wide"
            alt="Two close-ups of the smock front: a thin piped vent, then a much wider one showing bulging crimson and mustard skin between the anchors."
          />
        </Figure>
      </div>

      <h3 className={h3}>Two machines, one brief</h3>
      <p className={para}>
        The work crossed two PCs through a shared written brief and two folders:
        inputs go in, finished PNG and PSD files come out, and the main PC pulls
        them when a batch is ready. The station also keeps a journal of every
        fix, with coordinates, methods and failed attempts, which travels back
        with the files. One lesson came from the brief itself: it was updated
        while the paint-over was in progress, and the first pass missed three of
        those updates, including the vent. Now the brief is re-read before every
        job and every hand-back.
      </p>

      <h3 className={h3}>Two new canon notes</h3>
      <ul className="mt-site-3 list-disc pl-site-5">
        <li>
          Body parts read as organic. Metal appears only on jewelry or gear. The
          snout band is jewelry, so it stays metallic, and the orange enamel
          ridge marks it as made rather than grown.
        </li>
        <li>
          The dark horizontal slit can read as a closed lid at small sizes, and
          he has no lids. That is flagged for the dataset, not fixed yet.
        </li>
      </ul>

      <h3 className={h3}>Canon v4 and v5</h3>
      <p className={para}>
        Canon v4 is the narrow hand-painted vent on the hand paint-over of canon
        v3. Canon v5 is the same figure with the wide vent, kept as a layered
        PSD so every fix stays separate. Canon v5 is the current canon, and the
        figure the LoRA dataset starts from.
      </p>
      <div className="mt-site-4 grid max-w-[44rem] gap-site-4 sm:grid-cols-2">
        <Figure caption="Canon v3 after the hand paint-over.">
          <Shot
            name="canon-v3-paint"
            alt="The character after the paint-over: organic snout, four claws on each hand, a thin tail seam and glowing iris edges."
          />
        </Figure>
        <Figure caption="Canon v5, the current canon.">
          <Shot
            name="canon-v5"
            alt="The same character with a wide orange-piped vent down the smock showing mottled crimson-mustard skin, and the badge on the left chest."
          />
        </Figure>
      </div>

      <h2 id="pilot" className={`${h2} scroll-mt-site-6`}>
        The LoRA pilot
      </h2>
      <p className={para}>
        The plan is to train on Anima first. It is the base for the LoRAs I have
        already trained on this GPU, with a recipe that works. Then the same
        images go to Krea 2 for comparison: a stronger base, but never trained
        here, and training it in 12 GB is only reported anecdotally. The dataset
        itself doesn&apos;t depend on the model, so it is built once. Before the
        full set of about 60 images, a pilot of about 12 tests the whole route:
        views made by edits of canon v5, and poses made by warping it on the
        second PC.
      </p>

      <h3 className={h3}>Views: describe what the camera sees</h3>
      <p className={para}>
        The three-quarter views turned only slightly, and &ldquo;side&rdquo;
        came out as a solid three-quarter view. Both are usable, and the anatomy
        held. The back view failed on both seeds: the smock front stayed and
        only the head turned. The prompt was the cause. It described the smock
        front in detail, even if only as things to keep, and the model drew
        them. The retry described only what is visible from behind and named
        what isn&apos;t (the face, the smock front), and all three seeds became
        true rear views.
      </p>
      <Wide caption="Canon v5 and the first views: three-quarter left and right, side, and two back views where only the head turned.">
        <Shot
          name="pilot-views"
          alt="Nine figures: the canon front view, four slight three-quarter turns, two side-ish views, and two back views still showing the smock front."
        />
      </Wide>
      <div className="mt-site-4 grid gap-site-4 sm:grid-cols-2">
        <Figure caption="The back view, retried with only what the camera can see: a furred back, the back of the head, the collar and thigh loops.">
          <Shot
            name="pilot-back"
            alt="Three rear views of the character with a furred teal back, the membrane spread and the tail ridge down the middle."
          />
        </Figure>
        <Figure caption="From behind, the membrane between the ankles and the tail should hide the legs. A legs-only edit fixed it; seed 9981 (middle) is best.">
          <Shot
            name="pilot-backlegs"
            alt="Three rear views; in the right two, the membrane covers the legs and only the feet show."
          />
        </Figure>
      </div>
      <h3 className={h3}>Expressions and inflation</h3>
      <p className={para}>
        Expressions with no eye acting mostly worked. Speaking inflated the
        throat sac, but in gold instead of crimson-mustard: a colour has to be
        named in the prompt, not left to &ldquo;keep&rdquo;. One eye at the
        viewer and one swivelled away is too subtle at full-figure size, so it
        belongs in close-ups. &ldquo;Wary&rdquo; wrapped the membrane round him
        like a cloak, a readable pose with the membrane still attached.
        Inflation did not work: the chambers came out as many separate lumps,
        not two per side divided by the middle arm. Like the four arms, the
        chamber layout will need to be drawn, or painted by hand.
      </p>
      <Wide caption="Speaking (gold sac), split eyes, wary, upper chambers inflated, and full inflation, two seeds each. The inflated membranes break into lumps.">
        <Shot
          name="pilot-expr-infl"
          alt="Ten figures: two with a gold throat sac, two with one eye turned, two wrapped in the membrane, and four with lumpy swollen membranes."
        />
      </Wide>

      <h3 className={h3}>Poses: bend the picture, not the anatomy</h3>
      <p className={para}>
        Pose edits had lost the membrane, so the six pilot poses were made
        without the model. Each is one continuous warp of the whole canon image,
        a moving-least-squares rigid warp (Schaefer, McPhail and Warren, 2006).
        Pins along each arm, the legs and the tail move; pins on the head, torso
        and smock stay put. Every point of the picture follows the best rotation
        of the pins near it, so the picture rotates locally rather than
        shearing. Because the whole picture bends as one sheet, the membrane
        stays attached along all four arms and down to the tail in every pose,
        which is what generated poses never managed.
      </p>
      <p className={para}>
        Getting there took several fixes. Lowering the body against fixed border
        pins smeared the paper background, so now only the figure is warped,
        over a clean background plate. Dark blobs appeared beside the lower
        hands. Tracing them back showed claws beyond the last arm pin, where the
        warp extrapolated and stretched them about five times sideways, so each
        hand and foot got its own cluster of pins. The cling pose sheared the
        chest until the weights were made more local and the head and torso got
        denser pins. Swinging the tail right dragged it through a foot, so it
        swings left, through the gap between the feet.
      </p>
      <Wide caption="Canon v5 (labelled with its working name, &ldquo;wide vent&rdquo;) and six warped poses: glide, crouch, cling, sit, reach and tail swung. The membrane stays attached in all of them, but crouch, cling and reach bend the arms into curves.">
        <Shot
          name="pilot-poses"
          alt="Seven small figures: the canon and six poses with arms raised, crouched, clinging, sitting, reaching and with the tail swung."
        />
      </Wide>
      <p className={para}>
        Half of them failed review. In crouch, cling and reach the arms came out
        wavy: a smooth warp bends a whole limb into a curve, and an arm has
        bones. I kept glide, sit and the swung tail, and the other three are
        being redone with rigid limb segments that turn only at the joints. The
        second limit is that these are 2D bends of a front view: crouch and sit
        only suggest depth. Poses that need depth will be warped from the side,
        three-quarter and back views instead. A test of a dorsal crest is also
        under way: the rust head tufts continuing down the back as a short mane,
        to give the back view a focal point that mirrors the strip down the
        front.
      </p>

      <h2 id="training" className={`${h2} scroll-mt-site-6`}>
        The first LoRA
      </h2>

      <h3 className={h3}>Building the dataset</h3>
      <p className={para}>
        The full dataset took three rounds of generation and 113 candidates.
        Every candidate went into a manifest with its method, seed, status and
        the reason for any rejection, so every image can be traced and the
        counts per slot steered each round. The split between the machines held:
        the main PC made whatever a prompt can hold (expressions, settings,
        lighting), and the second PC made anything geometric or precise (poses
        with rigid limbs, the inflation chambers painted by hand).
      </p>
      <p className={para}>
        Judging was kept apart from generating. A separate review pass opened
        every candidate at full size against written acceptance rules, three
        times, and rejected about half: tongues gone thick, doubled or missing,
        eyelids invented by a look-away edit, figures floating above the floor,
        near-duplicates, and every attempt at a cockpit, which always came out
        as a capsule floating on grey. It caught faults I had waved through.
      </p>
      <p className={para}>
        One worry was that the arms would be stuck in a T-pose, since canon has
        them spread and edits keep the source pose. Drawing the pose didn&apos;t
        work: a four-armed skeleton as a reference image leaked into the render
        and left the pose unchanged. Asking the membrane to drape did:
        &ldquo;hangs in loose folds like a lowered sail&rdquo; brought the arms
        in on every seed with the membrane still attached. The final set has the
        arms in on about half the full-body images.
      </p>
      <p className={para}>
        The result was 51 training images and 6 held back for testing, one per
        kind of shot. Each caption starts with a trigger word that carries the
        fixed design, then names only what varies (view, arm pose, membrane,
        expression, inflation, setting, lighting, framing), and it always states
        the arm pose, so the model learns pose as a variable. The known gaps
        going in: only two close-ups and no cockpit.
      </p>
      <Wide caption="The 51 training images: views, rigid-limb and draped poses, expressions, inflation, settings, lighting and two close-ups.">
        <Shot
          name="train-dataset"
          alt="A grid of 51 images of the character in many poses, views, settings and lighting conditions."
        />
      </Wide>

      <h3 className={h3}>Training on Anima</h3>
      <p className={para}>
        The first LoRA used the recipe from my earlier character LoRAs,
        unchanged: Anima base, rank 32, 900 steps, with a checkpoint every 300.
        It trained in about 25 minutes on the 3080. The test renders used the
        six held-out captions, three prompts the dataset never showed (perched
        on a railing, running on all fours, holding a lantern), and a baseline
        with no LoRA and a plain description.
      </p>
      <Wide caption="Top row: no LoRA, from a plain description. Then checkpoints at 300 and 600 steps and the final one, on six held-out captions and three prompts the dataset never showed.">
        <Shot
          name="train-qa"
          alt="A grid of 36 renders. The top row shows generic winged creatures; the three rows below show the character in each test prompt."
        />
      </Wide>
      <p className={para}>
        Without the LoRA, the description gives generic pterosaurs and
        xenomorphs. Every row with the LoRA is recognisably him: the chartreuse
        unblinking eyes with the red slit zone and no lids, the rust tufts, the
        teal snout with its band, one slender blue-purple tongue, the smock with
        its vent and orange trim, and the mottled cape with its sheen. It also
        generalises: the three prompts it never saw all work. The final
        checkpoint is the strongest, though the 300-step one is already
        recognisable.
      </p>
      <Wide caption="The final checkpoint on four prompts: front view, holding a lantern, running on all fours, and arms folded in the med bay.">
        <Shot
          name="train-final"
          alt="Four renders of the character: standing with wings spread, holding a lantern in a dark corridor, running on all fours, and in a med bay with arms folded."
        />
      </Wide>

      <h3 className={h3}>What it missed</h3>
      <ul className="mt-site-3 list-disc pl-site-5">
        <li>
          <strong>Four arms mostly collapse to two.</strong> In front views one
          pair shows and the other is lost in the membrane. This is the most
          important miss.
        </li>
        <li>
          <strong>The close-up is weak:</strong> a floating head with the pouch
          not distended, which fits having only two close-ups in training.
        </li>
        <li>
          <strong>Context shots still float a little.</strong>
        </li>
        <li>
          <strong>The look is flatter.</strong> Anima&apos;s ink-line style is
          flatter than the painted Qwen images, and the membrane runs more
          orange than crimson-mustard.
        </li>
      </ul>

      <h3 className={h3}>What I learned</h3>
      <ul className="mt-site-3 list-disc pl-site-5">
        <li>
          Captions should name only what varies, with the trigger carrying the
          fixed design, and the arm pose stated every time.
        </li>
        <li>
          Keep judging apart from generating. A review against written rules
          rejected about half the candidates, including faults I had accepted.
        </li>
        <li>
          Anatomy the base model has no prior for has to be unmissable in many
          images, not just present. The lower pair of arms was often tucked into
          the membrane, and the model mostly learned two.
        </li>
      </ul>

      <h3 className={h3}>Krea 2: the same data on a stronger base</h3>
      <p className={para}>
        Next I trained Krea 2 on the same 51 images and captions, to compare
        base models. The first probe ran at about 62 seconds a step, pointing to
        a 14-hour run, and I nearly blamed the hardware. Two things were
        actually wrong. The probe had been launched twice, so two trainings were
        fighting over one GPU. And my settings differed from an earlier
        character project that had already trained Krea 2 on this PC in about 2
        hours: it moved more of the model off the GPU, read the model from a
        faster drive, and paused ComfyUI completely rather than only unloading
        its models. With that recipe the run took 2 hours, at under 9 seconds a
        step.
      </p>
      <Wide caption="The same test prompts and seeds. Top: the Anima LoRA. Then Krea 2 with no LoRA (it draws a real sugar glider), and Krea checkpoints at epochs 8 and 12 and the final one.">
        <Shot
          name="train-anima-vs-krea"
          alt="A grid of 45 renders in five rows: the Anima LoRA, real sugar gliders from Krea without a LoRA, and three rows of the character from the Krea LoRA."
        />
      </Wide>
      <p className={para}>
        Without the LoRA, Krea draws a real sugar glider for the description, a
        strong prior for those words, and the LoRA overrides it completely. Krea
        wins on fidelity. It matches the painted style where Anima&apos;s ink
        look was flatter, keeps the canon colours where Anima ran orange, and
        holds small details like the vent beads and the ridge on the snout band.
        Its close-up is strong (pouch, tongue and eye zones) where Anima&apos;s
        was weak, and the figures stand in their scenes. All three Krea
        checkpoints are usable; the final one is the most detailed.
      </p>
      <Wide caption="Krea's final checkpoint: front view, arms down, arms folded in the med bay, and holding a lantern.">
        <Shot
          name="train-krea-final"
          alt="Four renders of the character in a painted style: wings spread, arms down, arms folded in a med bay, and holding a lantern in a dark corridor."
        />
      </Wide>
      <p className={para}>
        Both models make the same big miss: the four arms mostly collapse to
        two. With the same data on two different bases giving the same gap, the
        gap is in the data, not the model. The trade-off between bases is clear:
        Krea for fidelity, Anima for fast iteration (25 minutes against 2
        hours).
      </p>
      <p className={para}>
        Three lessons came out of this round. Time a short probe before any long
        run. Check your own past runs before setting up a &ldquo;new&rdquo;
        trainer, because the answer was already in my notes. And launch a long
        job once, then check the running processes before launching it again.
      </p>

      <h3 className={h3}>Next</h3>
      <p className={para}>
        A v2 dataset aimed at the misses. The main fix for the four-arm gap is a
        set of 24 poses driven by a layered rig of the character, built on the
        second PC. A rig keeps all four hands separate and the membrane attached
        by construction, with the arms lowered and bent at the elbow so the set
        also fights the T-pose bias. Each pose then gets a light Qwen redraw of
        the membrane. Alongside that: captions that say &ldquo;four arms in two
        pairs, upper and lower&rdquo; every time, and more close-ups, including
        a distended pouch.
      </p>
    </>
  );
}
