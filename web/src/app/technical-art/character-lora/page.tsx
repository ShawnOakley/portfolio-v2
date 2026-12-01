import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BackLink } from "@/components/site/BackLink";
import { Callout } from "@/components/ui/Callout";
import { Figure } from "@/components/ui/Figure";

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
        locked design. This one is about keeping him on-model across every pose
        and expression a game needs, which means training a LoRA, which means
        first deciding exactly what he is.
      </p>
      <div className="mt-site-4">
        <Callout kind="note">
          A running log, updated as the work happens. Last updated 1 December
          2026: shape and eyes locked as canon v1, then{" "}
          <a href="#colour">colour, through canon v2 to canon v3</a>, the
          current canon. No LoRA has been trained yet.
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

      <h2 className={h2}>Canon v1: shape and eyes</h2>
      <p className={para}>
        Canon v1, locked on 1 December 2026, settled the shape and the eyes.
        Colour came after it, below. Green mottled eyes with a brown cracked
        halo around a horizontal slit, lidless and unblinking. A strip of
        scruffy tufts down the top of the head. One tongue from the snout tip,
        the sealed throat pouch, four arms with the web fused into them, and the
        web running to a tail that is a thin ridge inside it, curving out to a
        free tuft. The soft, front-only smock.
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
        Update, 1 December 2026: the tongue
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
        reached a true gradient, but both removed the smear. Dark red stays an
        alternate look; a LoRA learns eye colour from its training images, so
        only the reference images need it.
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
        it on the reference image fixes it once for everything downstream.
      </p>

      <h3 className={h3}>Colour marks function</h3>
      <p className={para}>
        Revising v2, I put the oil-slick sheen back on the cape and recoloured
        the cape to the pouch&apos;s crimson-mustard. That led to a new rule: he
        inflates only where that mottled crimson-mustard tissue is. That means
        the throat pouch, a strip down the front from neck to crotch, and the
        glide membranes, which inflate as separate chambers divided by the
        middle arm. The colour now tells you what the tissue does. This replaces
        the earlier idea of his whole body puffing up like a pufferfish. One
        question it opens is costume: the front-only smock covers that strip, so
        it may need a vent or seam that shows it.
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
        oil-slick sheen back over it, and the blue-purple tongue kept. This is
        the current canon and the figure the LoRA dataset will start from. It is
        going through the hand paint-over next.
      </p>
      <div className="mt-site-4 grid max-w-[44rem] gap-site-4 sm:grid-cols-2">
        <Figure caption="Canon v2.">
          <Shot
            name="canon-v2"
            alt="The character with a dark teal body, rust tufts, chartreuse eyes, a crimson-mustard pouch, a blue-purple tongue and pale olive membranes."
          />
        </Figure>
        <Figure caption="Canon v3, the current canon.">
          <Shot
            name="canon-v3"
            alt="The same character with mottled crimson and mustard membranes carrying an oil-slick sheen, and a slender blue-purple tongue."
          />
        </Figure>
      </div>
    </>
  );
}
