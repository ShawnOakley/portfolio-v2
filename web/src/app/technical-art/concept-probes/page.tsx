import type { Metadata } from "next";
import Image from "next/image";
import { BackLink } from "@/components/site/BackLink";
import { Callout } from "@/components/ui/Callout";
import { Figure } from "@/components/ui/Figure";
import { Tldr } from "@/components/ui/Tldr";

export const metadata: Metadata = {
  title: "Concept Probes: Explanation and example",
  description:
    "Before training a LoRA, measure how much the base model already does from words alone. The method, and a worked example: twelve candidate LoRAs probed on Anima with no LoRA, ranked by how much a LoRA could still add.",
};

const h2 = "mt-site-7 text-step-2";
const h3 = "mt-site-5 text-step-1";
const para = "mt-site-3";

/** Web copies of the probe sheets, in public/technical-art/concept-probes/. */
const SHOTS = {
  "style-examples": [1750, 3772],
  copperplate: [2400, 825],
  chiaroscuro: [2400, 825],
  woodengraving: [2400, 825],
  mezzotint: [2400, 825],
  encyclopedie: [2400, 825],
  wormseye: [2400, 825],
  "expression-a": [2400, 1588],
  "expression-b": [1686, 2132],
  lighting: [2400, 974],
  "zoom-chiaroscuro": [1696, 420],
  "zoom-mezzotint": [1696, 420],
  "zoom-copperplate": [1152, 380],
  "zoom-woodengraving": [1212, 400],
  lithograph: [2400, 825],
  aquatint: [2400, 825],
  "zoom-lithograph": [2120, 420],
  "zoom-aquatint": [2120, 420],
  stipple: [2400, 825],
  cyanotype: [2400, 825],
  "zoom-stipple": [1820, 360],
  "zoom-cyanotype": [2120, 420],
} as const;

type ShotName = keyof typeof SHOTS;

/** A sheet that opens full size when clicked. */
function Shot({ name, alt }: { name: ShotName; alt: string }) {
  const [width, height] = SHOTS[name];
  const src = `/technical-art/concept-probes/${name}.webp`;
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

const SHEET_KEY =
  "Columns: the bare class word, then three wordings, three seeds each. Rows 1–2 are subjects typical of the style; rows 3–4 are modern or off-domain subjects people would actually prompt. Anima base, no LoRA.";

export default function ConceptProbesPage() {
  return (
    <>
      <BackLink href="/technical-art" label="Back to Technical Art" />
      <h1>Concept Probes: Explanation and example</h1>
      <p className="lede">
        A concept probe measures how much a base model already does from words
        alone, before I spend a dataset and a training run on a LoRA. It came
        out of the woodcut LoRA, where the base model turned out to know most of
        the look. Here is the method, and the first full use of it: twelve
        candidates for the next LoRA, probed on Anima and ranked by how much a
        LoRA could still add.
      </p>
      <div className="mt-site-4">
        <Callout kind="note">
          Run on 14 December 2026 on one RTX 3080, from my project notes. No
          LoRA was trained for this page; choosing which one to train is what
          the probe is for.
        </Callout>
      </div>

      <Tldr
        summary={[
          "A concept probe renders the best prompt-only wording I can write, with no LoRA, on fixed seeds, next to the bare class word, over the subjects a dataset would hold and the modern subjects people would actually prompt.",
          "I probed twelve candidates for my next LoRAs: nine historical print techniques, an expression pack, a worm's-eye viewpoint and a lighting slider. Each got 48 renders: 4 subjects, the bare word plus 3 wordings, and 3 seeds.",
          "Five have a real gap a LoRA could fill: the lighting slider, chiaroscuro woodcut, etching with aquatint, mezzotint and crayon lithograph. Four are narrow, and three are convenience only. The planned next LoRA, copperplate engraving, came out narrow.",
        ]}
        lessons={[
          "The bare class word is a weak control. For most print styles it gave colour anime or clip-art; careful wording closed most of the gap. Measure against the best wording, not the bare word.",
          "Write gaps as things you can point to in the image (“tone comes from black hatching, not from tone blocks”). A sheet that looks convincing as a whole can hide that every cell misses the same thing.",
          "Look at full-resolution crops next to real references. Several of the decisive gaps (crayon grain, rocked mezzotint texture, engraving density) don't show at sheet size.",
          "A style the base model already knows can still be worth a LoRA, but only as a convenience, and only if the model page says so.",
        ]}
      />

      <h2 className={h2}>Why probe first</h2>
      <p className={para}>
        My first style LoRA was for 15th- and 16th-century book woodcuts (see{" "}
        <a href="/technical-art/woodcut-lora">Training a woodcut style LoRA</a>
        ). I judged it against the bare words &ldquo;woodcut print&rdquo;, and
        every checkpoint won easily. Against careful period wording on the same
        seeds, it didn&apos;t clearly win: the base model already gave period
        costume, carved hatching and a framed print. Two training runs
        couldn&apos;t open a gap the base model had mostly closed.
      </p>
      <p className={para}>
        So every LoRA in the series now starts with a probe, before the subject
        is chosen. It costs about 20 minutes of GPU time per candidate, against
        a day or more for a dataset and training runs.
      </p>

      <h2 className={h2}>The method</h2>
      <ol className="mt-site-3 list-decimal pl-site-5">
        <li className="mt-site-1">
          Write the best prompt-only wording I can: the medium, the period or
          school, technique words, and negatives for the usual drift. Write at
          least three versions (a period description, a technique description,
          and a short tag-style one) and keep the strongest.
        </li>
        <li className="mt-site-1">
          Render each wording with no LoRA on three fixed seeds, over two
          subject sets: subjects typical of the target, and modern or off-domain
          subjects people would actually prompt (a person in a hoodie, a sports
          car, a pug on a skateboard).
        </li>
        <li className="mt-site-1">
          Render the bare class word on the same seeds, so the distance between
          no effort and best effort is on record.
        </li>
        <li className="mt-site-1">
          Compare against real references, at full resolution, and list the gaps
          as things visible in the image.
        </li>
        <li className="mt-site-1">
          Decide and write it down. <strong>Go</strong>: the best wording misses
          something a dataset can teach, on both subject sets.{" "}
          <strong>Narrow</strong>: words get most of the way, so probe a
          narrower target. <strong>Convenience only</strong>: a LoRA would only
          save wording and add consistency, and the model page has to say so.
        </li>
        <li className="mt-site-1">
          The best wording becomes the control column in every later QA grid.
        </li>
      </ol>
      <p className={para}>
        Each grid here is 4 subjects × 4 wordings × 3 seeds, 48 images. Settings
        were the ones I use for QA: Anima base, the er_sde sampler with the beta
        schedule, 30 steps, CFG 4, 1024 × 1024, seeds 20261213 to 20261215. A
        small script writes the specs, renders them through ComfyUI&apos;s HTTP
        API one job at a time, and waits if the GPU is busy with training or
        another queue.
      </p>

      <h2 className={h2}>The references</h2>
      <p className={para}>
        For the print styles I pulled a handful of real examples from Wikimedia
        Commons, public domain and CC0 only, with each file&apos;s page, licence
        and artist recorded. A few downloads didn&apos;t qualify as examples (a
        photo of a soldier holding a Dürer print, a book binding, a marbled
        endpaper, hand-coloured copies) and stayed off the sheet. The thumbnails
        are 500 px wide, so fine-line comparisons against them are approximate.
      </p>
      <Wide caption="Real examples of the candidate print techniques, from Wikimedia Commons (public domain and CC0). One row per technique.">
        <Shot
          name="style-examples"
          alt="A tall sheet of historical prints in rows: Dürer engravings, brown and ochre chiaroscuro woodcuts, Bewick wood engravings, dark mezzotint portraits, Encyclopédie technical plates, Daumier lithographs, Goya aquatints, stipple engravings, and blue cyanotypes of algae."
        />
      </Wide>

      <h2 className={h2}>The example: twelve candidates</h2>
      <p className={para}>
        The candidates came from my course plan. Unit 1 is a constrained print
        style, where copperplate engraving was planned next; the rest of Unit 1
        are alternatives. Unit 2 is an expression pack, Unit 4 a camera
        viewpoint from my own Unreal renders, and Unit 5 a slider.
      </p>
      <p className={para}>
        Each sheet has four groups of columns, three seeds each. Only the
        wording changes; the subject, seeds and settings stay fixed, and no LoRA
        is loaded. The prompts below are the knight row of the copperplate
        sheet.
      </p>
      <Table
        head={["Column", "What it is", "Example"]}
        rows={[
          [
            "bare",
            "The class word and the subject; a quality-only negative",
            "copperplate engraving, a knight in armour on horseback in a forest",
          ],
          [
            "w1",
            "A long description of the period and medium, plus negatives against the usual drift (colour, anime, 3D, the wrong medium)",
            "…, early 16th century German copperplate engraving, burin engraving, fine swelling lines, dense cross-hatching, …",
          ],
          [
            "w2",
            "A second long description, centred on the technique",
            "Northern Renaissance old master print, …, engraved with a burin on copper, fine parallel hatching and cross-hatching, …",
          ],
          [
            "w3",
            "Short tags, the way Anima's training captions are written",
            "…, engraving, etching, monochrome, greyscale, hatching (texture), traditional media, old master print, 1510s",
          ],
        ]}
      />
      <p className={para}>
        No single wording wins everywhere, which is why there are three. The
        expression and lighting sheets vary the layout; their captions say how.
      </p>

      <h3 className={h3}>Where a LoRA has something real to add</h3>

      <p className={para}>
        <strong>Lighting slider.</strong> Three ways of asking for five steps
        from dark to bright: adjectives, photographic terms, and weighted tokens
        (I checked that ComfyUI applies token weights for Anima). None of them
        holds the scene. Every step is a different picture: the pose, the
        armchair, the room and the car model all change. The dark side is an
        on/off switch, the bright side barely moves, and &ldquo;high-key&rdquo;
        turned two renders into night scenes. A slider trained on paired images
        holds the composition by construction, which is exactly what words
        can&apos;t do. The open risk is the method: I haven&apos;t yet verified
        a slider training method for Anima.
      </p>
      <Wide caption="Lighting sweep, no LoRA. Columns: five steps from very dark to very bright (the middle step has no lighting words), three seeds each. Rows: two subjects × three wording families.">
        <Shot
          name="lighting"
          alt="A grid of a woman reading in an armchair and a red vintage car on cobblestones. Dark columns are nearly black; middle and bright columns look alike, and every column shows a different composition."
        />
      </Wide>

      <p className={para}>
        <strong>Chiaroscuro woodcut.</strong> The bare words gave
        black-and-white line drawings and anime cats. Good wording gave a
        limited ochre, sepia or olive palette on 12 of 12 images, but the image
        underneath was the wrong kind of print. The base model draws the form
        with dense black hatching and puts the colour behind it as a flat tint.
        Real chiaroscuro woodcuts model the form with overlapping tone blocks
        and cut-out highlights, with almost no hatching; they read like wash
        drawings. The defining technique is missing on both subject sets, and it
        can be learned from a public-domain dataset.
      </p>
      <Wide caption={SHEET_KEY}>
        <Shot
          name="chiaroscuro"
          alt="A grid of allegorical figures, a river god, a cyclist and a cat. Bare-word columns are black-and-white or anime; wording columns are hatched line drawings over ochre, olive or brown backgrounds."
        />
      </Wide>
      <Wide caption="Full-resolution crops. Left two: the best wordings, form drawn in black hatching over a tint. Right two: real chiaroscuro woodcuts (Coriolano, Ugo da Carpi), form built from tone blocks.">
        <Shot
          name="zoom-chiaroscuro"
          alt="Four crops side by side. The first two are dense black line hatching on drapery over flat colour; the last two are soft, wash-like tonal prints with few lines."
        />
      </Wide>

      <p className={para}>
        <strong>Mezzotint.</strong> The base model doesn&apos;t know the word:
        &ldquo;mezzotint&rdquo; alone gave colour oil portraits and flat anime.
        The best wording got the layout (a dark plate on cream paper, a lettered
        caption) on every render, but not the surface. Real mezzotints have a
        rocked grain in the half-tones and a velvety black; the probe gave
        airbrush-smooth tone, pink cheeks and gold tints. That&apos;s a real
        gap, but a texture gap, so any LoRA for it has to be judged at full
        resolution.
      </p>
      <Wide caption={SHEET_KEY}>
        <Shot
          name="mezzotint"
          alt="A grid of a wigged gentleman, a lady in a turban, a young man with headphones and a cat at a night window. Bare-word columns are colour paintings and anime; wording columns are dark sepia portraits or prints with script captions."
        />
      </Wide>
      <Wide caption="Full-resolution crops. Left two: the best wording, smooth painted tone with a pink cheek. Right two: real mezzotints, with grainy rocked half-tones.">
        <Shot
          name="zoom-mezzotint"
          alt="Four portrait crops. The first two are smooth, glossy and painterly; the last two have a visible grainy texture."
        />
      </Wide>

      <p className={para}>
        <strong>Etching with aquatint.</strong> The bare word gave colour anime
        on every render. All three wordings gave the same wrong print: a black
        ground covered in dense parallel white lines, like scratchboard or a
        white-line wood engraving. Goya&apos;s plates in <em>Los Caprichos</em>{" "}
        are the opposite: mostly light paper, sparse etched line, and flat areas
        of grainy grey tone from the resin grain. The probe has no grain tone
        anywhere; every tone is made of lines. As with chiaroscuro, the base
        model substitutes hatching for a tonal process.
      </p>
      <Wide caption={SHEET_KEY}>
        <Shot
          name="aquatint"
          alt="A grid of two women whispering, a hooded rider on a donkey, a teenager gaming in a dark bedroom and a night train. Bare-word columns are colour anime; wording columns are black grounds with dense cream line work."
        />
      </Wide>
      <Wide caption="Full-resolution crops. Left three: the wordings, tone built from parallel lines on black. Right two: Goya, Los Caprichos, with flat grainy grey tone and little line.">
        <Shot
          name="zoom-aquatint"
          alt="Five crops. The first three are high-contrast cream line work on black; the last two are soft grey prints with grainy flat tones."
        />
      </Wide>

      <p className={para}>
        <strong>Crayon lithograph.</strong> The bare word gave colour
        illustrations on most renders. The best wording, &ldquo;19th century
        French crayon lithograph, drawn with greasy lithographic crayon on
        stone&rdquo;, got the layout right on every render: monochrome, cream
        paper, a caption line, 1840s costume. It also redrew the subway and the
        scooter as period scenes. The drawing underneath is mostly pen or
        engraving hatching, though. Daumier&apos;s prints are soft grey crayon
        over the grain of the stone, with mid-greys carrying the image and
        loose, repeated contours; only about 3 of 12 renders showed anything
        like crayon grain. A real gap, and partly a texture one, like mezzotint.
      </p>
      <Wide caption={SHEET_KEY}>
        <Shot
          name="lithograph"
          alt="A grid of a lawyer in a courtroom, two men in top hats, a man on a phone on a subway platform and a dog chasing a scooter. Bare-word columns are mostly in colour; wording columns are black-and-white period drawings with captions."
        />
      </Wide>
      <Wide caption="Full-resolution crops. Left three: the wordings, from grainy black to clean engraved line. Right two: Daumier, soft grey crayon over the stone's grain.">
        <Shot
          name="zoom-lithograph"
          alt="Five crops of men in robes and top hats. The first three are crisp black ink line work; the last two are soft, grey, sketchy crayon drawings."
        />
      </Wide>

      <h3 className={h3}>Narrow: words get most of the way</h3>

      <p className={para}>
        <strong>Worm&apos;s-eye viewpoint.</strong> I counted renders that show
        a true worm&apos;s-eye view: camera at ground level, tilted up,
        verticals converging. The bare words managed about 1 in 12; the best
        wording about 9 in 12. The failures cluster on the indoor, small subject
        (a cat on a kitchen floor), where the camera drops to the floor but
        keeps looking straight ahead. Literal wording also backfired:
        &ldquo;camera on the ground&rdquo; drew a camera in three images, and
        &ldquo;lying on the ground&rdquo; drew the photographer in six. A
        viewpoint LoRA is still worth it, but aimed at interiors, small subjects
        and stronger convergence, which my Unreal renders can supply.
      </p>
      <Wide caption={SHEET_KEY}>
        <Shot
          name="wormseye"
          alt="A grid of a cathedral, a woman in a red coat, a cat in a kitchen and an oak tree. Most wording columns look steeply up at the subject; the cat row mostly stays at floor level looking ahead."
        />
      </Wide>

      <p className={para}>
        <strong>Expression pack.</strong> Eight common expressions on one face,
        with four ways of asking: the bare tag, a sentence, a description of the
        face (&ldquo;puffed cheeks, pushed-out lower lip&rdquo;), and tag plus
        description. On an anime face the bare tag read correctly about 14 times
        in 24; tag plus description about 23 in 24, with the character held
        steady. A second, painterly older man confirmed it: about 7 in 24 bare,
        about 20 in 24 with the best wording. What words don&apos;t give is a
        subtle register: everything comes out as comic exaggeration, with tear
        streams and wobble lines. For these eight expressions a pack would only
        be a convenience. The next probe should try harder ones, like a forced
        smile, trying not to laugh, or contempt versus smugness.
      </p>
      <Wide caption="Eight expressions on one anime face. Columns: bare tag, a sentence, a facial description, tag plus description; three seeds each.">
        <Shot
          name="expression-a"
          alt="A grid of a girl with a black bob and green eyes. In the right-hand columns each row clearly shows its expression: smug, pouting, disgusted, blushing, crying with tear streams, scared, yawning, determined."
        />
      </Wide>
      <Wide caption="The same eight expressions on a painterly older man. Columns: bare tag, then the best wording, three seeds each.">
        <Shot
          name="expression-b"
          alt="A grid of a grey-bearded man in round glasses and a brown sweater. Bare-tag columns stay nearly neutral; best-wording columns show each expression, often cartoonishly."
        />
      </Wide>

      <p className={para}>
        <strong>Copperplate line engraving.</strong> This was the planned next
        LoRA. The bare words gave a full-colour knight and bold woodcut-like
        ink. The best wording (&ldquo;early 16th century German copperplate
        engraving, burin engraving, fine swelling lines, dense
        cross-hatching&rdquo;) gave monochrome engravings on cream paper on 12
        of 12 images, with hatching that follows the form and period costume.
        Next to Dürer, the hatching is too open, with bare paper inside the
        faces, and the lines don&apos;t swell. The modern sports car also turned
        into a 1930s car on every seed. A LoRA would add density and keep modern
        subjects modern, which is the same narrow gain the woodcut LoRA had.
      </p>
      <Wide caption={SHEET_KEY}>
        <Shot
          name="copperplate"
          alt="A grid of a knight on horseback, an old scholar, a woman with a phone at a bus stop and a sports car. Bare-word knights are in full colour; wording columns are monochrome engravings, and the car becomes vintage."
        />
      </Wide>
      <Wide caption="Full-resolution crops. Left: the best wording, open hatching. Middle: the tag wording, bold and woodcut-like. Right: a real engraving (portrait medallion of Dürer), dense cross-hatching.">
        <Shot
          name="zoom-copperplate"
          alt="Three face crops. The first has light, open parallel hatching; the second heavy black cuts; the third dense, curling engraved lines."
        />
      </Wide>

      <p className={para}>
        <strong>Stipple engraving.</strong> The bare words gave line engravings
        in oval frames. The best wording (&ldquo;tone built entirely from tiny
        dots, no outlines, printed in red-brown sanguine ink, oval frame&rdquo;)
        gave sanguine oval prints on 12 of 12, the laptop and the puppy
        included, and up close the faces really are made of dots. The dots are
        coarser and harder than in the real prints, though, and they mix with
        line hatching and long flick strokes, with contours still drawn. A LoRA
        would refine the technique; the look is already there.
      </p>
      <Wide caption={SHEET_KEY}>
        <Shot
          name="stipple"
          alt="A grid of a young woman with a ribbon, a cherub with a garland, a woman with a laptop and a puppy, mostly in oval frames. The first wording gives red-brown dotted prints on cream; the last gives saturated red."
        />
      </Wide>
      <Wide caption="Full-resolution crops. Left three: the best wording, dots mixed with line and flick strokes. Right two: real stipple engravings, finer and softer dot fields.">
        <Shot
          name="zoom-stipple"
          alt="Five crops. The first three are red-brown dot and line textures on a face, a cherub and dog fur; the last two are soft stippled portraits."
        />
      </Wide>

      <h3 className={h3}>Convenience only: words already get there</h3>

      <p className={para}>
        <strong>Wood engraving, Bewick-style.</strong> Even the bare words gave
        the medium: white-line cutting in the foliage, ruled skies and oval
        vignettes that fade into the page, on the pug and the skyline too. The
        tooling is coarser than Bewick&apos;s, with long scratchboard strokes
        where he used tiny flicks and dots. That&apos;s the whole gap.
      </p>
      <Wide caption={SHEET_KEY}>
        <Shot
          name="woodengraving"
          alt="A grid of a barn owl, a farmhouse by a stream, a city skyline and a pug on a skateboard, all black-and-white engravings in fading oval vignettes."
        />
      </Wide>
      <Wide caption="Full-resolution crops. Left two: the best wording. Right: a Bewick barn owl.">
        <Shot
          name="zoom-woodengraving"
          alt="Three crops: a boldly cut owl, a tree with white-line foliage, and Bewick's owl with much finer texture."
        />
      </Wide>

      <p className={para}>
        <strong>Encyclopédie technical plates.</strong> The bare words gave
        anime blacksmiths and clip-art. One careful sentence (&ldquo;a small
        workshop scene vignette across the top, below it the parts and tools
        drawn separately in plan, elevation and cutaway with small figure
        numbers&rdquo;) gave the whole plate layout on 12 of 12 images, espresso
        machine and bicycle included. What&apos;s missing is object logic: the
        parts in the lower half are generic tools that don&apos;t belong to the
        machine, and a LoRA trained on 18th-century plates is unlikely to learn
        what belongs inside an espresso machine.
      </p>
      <Wide caption={SHEET_KEY}>
        <Shot
          name="encyclopedie"
          alt="A grid of a forge, a water mill, an espresso machine and a bicycle. Bare-word columns are colour cartoons; the first wording gives full engraved plates with a scene on top and numbered parts below."
        />
      </Wide>

      <p className={para}>
        <strong>Cyanotype photogram.</strong> The base model doesn&apos;t know
        the bare word: &ldquo;cyanotype&rdquo; gave green ferns, a photo of
        foliage and colour clip-art. One sentence describing the process
        (&ldquo;object laid directly on sensitised paper, crisp white silhouette
        with translucent pale-blue inner detail on a deep Prussian blue ground,
        uneven brushed edges&rdquo;) gave the whole look on 12 of 12,
        translucency included. What it misses is Anna Atkins&apos; delicacy: her
        algae are small, hair-fine and surrounded by faded blue page, where the
        probe gives big, bold leaf shapes in saturated blue.
      </p>
      <Wide caption={SHEET_KEY}>
        <Shot
          name="cyanotype"
          alt="A grid of a fern, seaweed, a woman in a sun hat and scissors with a key and a feather. Bare-word columns are green or colour; wording columns are white silhouettes on deep blue."
        />
      </Wide>
      <Wide caption="Full-resolution crops. Left three: the best wording, bold silhouettes with translucent inner tones. Right two: Anna Atkins, small filament-fine algae on faded blue.">
        <Shot
          name="zoom-cyanotype"
          alt="Five crops. The first three are large white leaf and head silhouettes on saturated blue; the last two are tiny, delicate white algae on pale blue."
        />
      </Wide>

      <h2 className={h2}>The ranking</h2>
      <p className={para}>
        Ranked by how much a LoRA could add over the best wording, judged from
        the gaps above:
      </p>
      <Table
        head={[
          "Rank",
          "Candidate",
          "What the best wording still misses",
          "Call",
        ]}
        rows={[
          [
            "1",
            "Lighting slider",
            "A fixed scene; even steps from dark to bright",
            "Go",
          ],
          [
            "2",
            "Chiaroscuro woodcut",
            "Form built from tone blocks instead of black hatching",
            "Go",
          ],
          [
            "3",
            "Etching with aquatint",
            "Grainy flat tone on light paper instead of lines on black",
            "Go",
          ],
          [
            "4",
            "Mezzotint",
            "Rocked grain and velvet black; no colour leaks",
            "Go, modest",
          ],
          [
            "5",
            "Crayon lithograph",
            "Grey crayon over stone grain instead of pen line",
            "Go, modest",
          ],
          [
            "6",
            "Worm's-eye viewpoint",
            "Interiors and small subjects; stronger convergence",
            "Narrow",
          ],
          [
            "7",
            "Expression pack",
            "A subtle register; harder expressions",
            "Narrow",
          ],
          [
            "8",
            "Copperplate engraving",
            "Dense cross-hatching and swelling lines; modern subjects kept modern",
            "Narrow",
          ],
          [
            "9",
            "Stipple engraving",
            "Fine, soft dot fields without line",
            "Narrow",
          ],
          [
            "10",
            "Cyanotype photogram",
            "Small, filament-fine specimens; faded blue",
            "Convenience only",
          ],
          [
            "11",
            "Encyclopédie plate",
            "Parts that belong to the object; true sections",
            "Convenience only",
          ],
          [
            "12",
            "Wood engraving",
            "Bewick's finer tooling",
            "Convenience only",
          ],
        ]}
      />

      <h2 className={h2}>What I take from it</h2>
      <p className={para}>
        The planned next LoRA, copperplate engraving, would have repeated the
        woodcut lesson. The probe moved it down the list in an afternoon. The
        strongest style candidates share a pattern: the base model knows the
        look of the print but not the process, so it substitutes line hatching
        for a tonal technique (tone blocks in chiaroscuro, resin grain in
        aquatint). That kind of gap is visible on every subject, and a dataset
        of real prints shows it plainly, so it is the kind worth training. The
        next step is to pick one, and to use its best wording from this probe as
        the control column in every QA grid.
      </p>
      <p className={para}>
        I picked chiaroscuro woodcut. How that went, with this probe&apos;s
        best wording as the control, is in{" "}
        <a href="/technical-art/chiaroscuro-lora">
          Training a chiaroscuro woodcut LoRA
        </a>
        .
      </p>
      <p className={para}>
        The limits of this probe are worth stating. Counts are my own eye counts
        from sheets and crops. Three seeds catch a style that fails often, not
        one that fails rarely. The references are small thumbnails. And it
        measures one base model: a LoRA that is only a convenience on Anima
        might be a real gain on another.
      </p>
    </>
  );
}
