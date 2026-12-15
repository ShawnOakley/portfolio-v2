import type { Metadata } from "next";
import Image from "next/image";
import { BackLink } from "@/components/site/BackLink";
import { Callout } from "@/components/ui/Callout";
import { Figure } from "@/components/ui/Figure";
import { Tldr } from "@/components/ui/Tldr";

export const metadata: Metadata = {
  title: "Training a chiaroscuro woodcut LoRA",
  description:
    "The first LoRA chosen by a concept probe: Renaissance chiaroscuro woodcuts on Anima, from 64 public-domain and CC0 prints. The probe's best wording was the control throughout, and the LoRA closed the gap it found.",
};

const h2 = "mt-site-7 text-step-2";
const para = "mt-site-3";
const list = "mt-site-3 list-disc pl-site-5";

const CIVITAI_URL =
  "https://civitai.com/models/3084801/proofsheet-chiaroscuro-woodcut-style-or-anima?modelVersionId=3518927";

/** Web copies of the test sheets, in public/technical-art/chiaroscuro/. */
const SHOTS = {
  "step0-comparison": [2000, 1139],
  dataset: [1600, 1490],
  "qa-grid": [2400, 797],
  strength: [2000, 873],
  colour: [1050, 1544],
  negative: [1840, 1280],
  comparison: [2000, 762],
  showcase: [750, 2444],
} as const;

type ShotName = keyof typeof SHOTS;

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
  const src = `/technical-art/chiaroscuro/${name}.webp`;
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

export default function ChiaroscuroLoraPage() {
  return (
    <>
      <BackLink href="/technical-art" label="Back to Technical Art" />
      <h1>Training a chiaroscuro woodcut LoRA</h1>
      <p className="lede">
        The second LoRA in the Proofsheet series, and the first chosen by a{" "}
        <a href="/technical-art/concept-probes">concept probe</a>. Renaissance
        chiaroscuro woodcuts build form from overlapping blocks of tone, with
        highlights cut out as bare paper. Anima knows the look of these prints
        but not the technique, and this LoRA, trained on 64 public-domain and
        CC0 prints, supplies it.
      </p>
      <div className="mt-site-4">
        <Callout kind="note">
          A build log from 14 and 15 December 2026, written from my project
          notes. The model is published on{" "}
          <a href={CIVITAI_URL}>CivitAI</a>.
        </Callout>
      </div>

      <Tldr
        summary={[
          "Chiaroscuro woodcut ranked second of twelve candidates in the concept probe: the best prompt-only wording drew black hatching over a flat tint, where real prints model form with tone blocks.",
          "One training run on 64 prints (5 more held out), with the probe's best wording as the control column. Every checkpoint closed that gap; I released epoch 30.",
          "The tone colour can be chosen by naming it in the prompt. Known weaknesses: more hatching than an Italian print, a mottled texture, and an optional trigger.",
        ]}
        lessons={[
          "Pick the subject from a probe, not a plan. The gap the probe found was the gap the LoRA closed, on old and modern subjects alike.",
          "Use the probe's best wording as the control from the first QA grid on. Against it the LoRA's gain was clear on every row; against the bare words it would have looked bigger than it is.",
          "Write the rules down before screening a dataset. Several exclusions I carried over from the woodcut set turned out to be habits, not rules.",
          "Name what varies in the captions. Tone colours in every caption made colour steerable from the prompt.",
          "Don't fix a style flaw with the negative prompt without testing new subjects. Suppressing texture cleaned up one figure and removed the style from cats and cyclists.",
        ]}
      />

      <h2 className={h2}>Why this subject</h2>
      <p className={para}>
        The <a href="/technical-art/woodcut-lora">woodcut LoRA</a> taught me
        to measure what the base model already knows before choosing what to
        train. The <a href="/technical-art/concept-probes">concept probe</a>{" "}
        that came out of it ranked twelve candidates by how much a LoRA could
        still add. Chiaroscuro woodcut came second, with a gap I could point
        to in every image, and it can be learned from public-domain prints, so
        it came next.
      </p>
      <p className={para}>
        The best of three wordings, &ldquo;Renaissance chiaroscuro print,
        &hellip; two-tone woodblock print in sepia and olive green, flat tone
        areas, crisp white highlights, bold dark contour lines, looks like a
        wash drawing&rdquo;, reached the subject matter and the palette: period
        costume, classical poses and architecture, two colours. It didn&apos;t
        reach the technique:
      </p>
      <ul className={list}>
        <li>
          <strong>How form is built.</strong> Real prints model bodies and
          drapery with overlapping flat blocks: a mid tone, a darker key block,
          and highlights cut away to paper. The renders drew every fold with
          dense black and white lines.
        </li>
        <li>
          <strong>Tone.</strong> Real prints are mostly mid-tone and low
          contrast, almost like wash drawings. The renders were hard black
          against cream or olive.
        </li>
        <li>
          <strong>What the colour does.</strong> In the prints, the tone block
          is part of the modelling. In the renders, the colour was a flat fill
          behind the linework.
        </li>
      </ul>
      <p className={para}>
        Modern subjects such as a cyclist and a cat on a sofa came out the same
        way: hatched line art on a coloured ground. So the LoRA had one job,
        the technique itself, and that wording became the control column for
        every QA grid that followed.
      </p>
      <Wide caption="Top: real chiaroscuro woodcuts of the 16th and 17th centuries, from Wikimedia Commons. Bottom: Anima with no LoRA and the best wording, on the same kinds of subject (a seated allegory and a reclining river god), fixed seeds.">
        <Shot
          name="step0-comparison"
          alt="Top row: four soft brown and ochre prints of seated and reclining figures, modelled in a few flat tones. Bottom row: four renders of similar figures drawn in dense black hatching over olive and cream."
        />
      </Wide>

      <h2 className={h2}>The dataset</h2>
      <p className={para}>
        All the prints come from Wikimedia Commons, through the same small
        client as the woodcut set: it identifies itself, makes one request at a
        time and waits 2.5 seconds between requests. Listing seven chiaroscuro
        categories (metadata only, no images) gave 744 files, 707 of them CC0
        or public domain and large enough, in 416 distinct prints. Files under
        CC BY or CC BY-SA were left out.
      </p>
      <p className={para}>
        The first version had 40 prints, 35 for training and 5 held out. To get
        there I filtered titles and then screened at full size, and I cut a lot:
        portraits of named rulers, religious scenes, and several subjects I had
        excluded from the woodcut set. When I reviewed the contact sheet, most
        of those exclusions turned out to be my habits, not rules. The real
        rule is about the LoRA, not the dataset: a style LoRA mustn&apos;t be
        trained to depict a specific person, and one equestrian portrait among
        64 prints doesn&apos;t do that. Religious scenes are most of what
        survives in this medium, so leaving them out threw away good prints.
      </p>
      <p className={para}>
        The second version added back 15 of the excluded prints and 14
        religious scenes, about a fifth of the set, enough to keep the LoRA
        from learning &ldquo;Madonna layouts&rdquo; as part of the style.
        Prints still left out were left out for quality: duplicate impressions,
        a faded sheet, a low-resolution scan, a pencilled number inside the
        crop, and a black-and-white reproduction of a colour print.
      </p>
      <Table
        head={["Group", "Training", "Held out"]}
        rows={[
          ["Figure (one figure)", "32", "3"],
          ["Group (two or more)", "24", "1"],
          ["Landscape", "6", "1"],
          ["Other", "2", "0"],
          ["Total", "64", "5"],
        ]}
      />
      <p className={para}>
        The 69 prints are 60 CC0 and 9 public domain, mostly Rijksmuseum scans,
        with others from the Cleveland Museum of Art and the Metropolitan
        Museum. They run from about 1508 to 1630: Ugo da Carpi, Antonio da
        Trento, Niccol&ograve; Boldrini, Hans Burgkmair, Lucas Cranach, Hans
        Baldung Grien, Hans Wechtlin, Niklaus Manuel, Hendrick Goltzius and
        Ludolph B&uuml;sinck. Two of the held-out prints are the real prints in
        the comparison above, so that image stays free of training data.
      </p>
      <p className={para}>
        Captions read <code>qvtz, &lt;group&gt;, &lt;subject&gt;, &lt;tone
        colours&gt;</code>. The trigger is a made-up word that neither of
        Anima&apos;s tokenizers splits into a style word, and the captions
        contain no medium or technique words at all. The tone colours are
        named in every caption because the prints come in olive, salmon, red,
        blue-grey and green, not only sepia.
      </p>
      <Wide caption="Dataset v002: 64 training prints and 5 held out.">
        <Shot
          name="dataset"
          alt="A contact sheet of 69 chiaroscuro woodcuts in brown, ochre, olive, green, salmon and blue-grey: classical figures, religious scenes, allegories, horsemen and a few landscapes."
        />
      </Wide>

      <h2 className={h2}>Training</h2>
      <p className={para}>
        I reused the recipe from the second woodcut run unchanged: kohya&apos;s
        sd-scripts, rank 32, alpha 32, AdamW8bit, learning rate 5e-5 with 20
        warmup steps, buckets up to 1024 px, batch 1, 40 epochs with a
        checkpoint every 5. That was 2,560 steps in 1 hour 44 minutes on one
        RTX 3080, about 2.45 seconds a step, ending at an average loss of
        0.0776. Only one run was needed.
      </p>

      <h2 className={h2}>QA against the probe&apos;s wording</h2>
      <p className={para}>
        The QA grid used the four probe subjects (the allegory, the river god,
        the cyclist and the cat) plus a landscape, on the probe&apos;s three
        seeds, so every cell has a same-seed partner. A sixth row repeated the
        allegory with the LoRA loaded but no trigger. The columns were the best
        wording with no LoRA, the bare words &ldquo;chiaroscuro woodcut&rdquo;
        with no LoRA, and the checkpoints at epochs 10, 20, 30 and 40.
      </p>
      <Wide caption="QA grid. Columns, three seeds each: the probe's best wording with no LoRA, the bare words with no LoRA, then epochs 10, 20, 30 and 40. Rows: allegory, river god, landscape, cyclist, cat, and the allegory with no trigger.">
        <Shot
          name="qa-grid"
          alt="A wide grid of six rows. The first three columns are black hatching over olive and cream; the next three are pen drawings, colour cartoons and one photograph; every LoRA column is a soft tan and sepia tone print."
        />
      </Wide>
      <p className={para}>
        Every checkpoint did what the best wording couldn&apos;t. The wording
        gave a linocut: heavy carved black lines over olive and yellow. The
        LoRA columns have a tinted ground, form built from flat tone areas,
        white highlights cut out of the tone, and Mannerist drawing of figures
        and drapery. The cyclist and the cat took the style and stayed
        recognisable.
      </p>
      <Table
        head={["Epoch", "Look"]}
        rows={[
          ["10", "Soft and tonal, little contour, slightly washed out"],
          [
            "20",
            "The strongest outlines and the most hatching; nearer the German prints in the set",
          ],
          [
            "30",
            "The cleanest flat tone blocks, closest to the Italian prints. The first epoch with colour beyond sepia",
          ],
          ["40", "Much like 30, with the line work starting to come back"],
        ]}
      />
      <p className={para}>
        Two things showed up that I&apos;d seen before. The no-trigger row looks
        the same as the triggered one: loading the LoRA applies the style, as
        it did with the woodcut. And with no colour asked for, the LoRA mostly
        gave tan and sepia, a narrower range than the dataset. A near-copy check
        compared every image with all 64 training prints, by perceptual hash and
        by imagededup&apos;s CNN, and flagged nothing.
      </p>
      <p className={para}>
        I chose epoch 30. Epoch 40 was close, but its line work was starting to
        come back, and the tone blocks are the point of this LoRA.
      </p>

      <h2 className={h2}>Release checks on epoch 30</h2>
      <p className={para}>
        <strong>Colour.</strong> Because the captions name the tone colours,
        naming one in the prompt should choose it. I tested sepia, olive,
        salmon, blue and red on one figure and three seeds: the named colour
        took on all 15 images, and the drawing stayed the same kind of print.
      </p>
      <Wide caption="Epoch 30 with a tone colour named in the prompt: sepia, olive, salmon, blue and red, three seeds each.">
        <div className="mx-auto max-w-[32rem]">
          <Shot
            name="colour"
            alt="Fifteen prints of a bearded man with a staff seated on rocks, in five rows: sepia, olive green, salmon pink, slate blue and red."
            sizes="32rem"
          />
        </div>
      </Wide>
      <p className={para}>
        <strong>Strength.</strong> At 0.8 the style held on all 12 images, with
        the crispest line work. At 1.2 it still held. At 0.6 it was
        unreliable: one landscape came out as a photograph and two cats as
        colour cartoons. The recommended range is 0.8 to 1.0.
      </p>
      <Wide caption="Epoch 30 at strengths 0.6, 0.8 and 1.2, three seeds each. At 0.6 a photograph and colour cartoons return.">
        <Shot
          name="strength"
          alt="A grid of four rows: allegory, landscape, cyclist, cat. The 0.6 columns include a photograph of a castle landscape and colour cartoon cats; the 0.8 and 1.2 columns are tone prints."
        />
      </Wide>
      <p className={para}>
        <strong>A negative prompt for the texture.</strong> Flat areas often
        carry a fine mottle, coarser than in the real prints, and the LoRA
        hatches more than an Italian print would. I tried suppressing both by
        adding &ldquo;cross-hatching, hatching, grainy texture, noise,
        speckles, mottled&rdquo; to the negative prompt. The allegory came out
        cleaner and more tonal. But the cats and cyclists collapsed into flat
        modern cartoons, and one landscape into a photograph. On new subjects,
        the texture and hatching are what carry the style, so this has to be
        fixed in the data, not the prompt.
      </p>
      <Wide caption="Each pair: the standard negative prompt, then with texture and hatching words added. Three seeds. The allegory improves; the cyclist and the cat lose the style.">
        <Shot
          name="negative"
          alt="Pairs of images on three seeds. The allegory pairs are both tone prints. In the landscape, cyclist and cat pairs, the second image is often a photograph or a flat colour cartoon."
        />
      </Wide>
      <p className={para}>
        The near-copy check covered all 151 test images made with the LoRA. The
        closest perceptual-hash distance to any training print was 14 (I flag
        10 or less), and the highest CNN similarity was 0.889 (I flag 0.94 or
        more).
      </p>

      <h2 className={h2}>The release</h2>
      <p className={`${para} text-step-1`}>
        The model is published on CivitAI:{" "}
        <a href={CIVITAI_URL}>
          Proofsheet &middot; Chiaroscuro Woodcut Style | Anima
        </a>
        .
      </p>
      <p className={para}>
        The release is &ldquo;Proofsheet &middot; Chiaroscuro Woodcut Style |
        Anima&rdquo;, v1.0, epoch 30 (step 1,920). The model page explains the
        gap it fills, how to prompt it (<code>qvtz</code>, a group word, the
        subject, then the tones), the strength range, and its limits:
      </p>
      <ul className={list}>
        <li>
          it hatches more than an Italian print, because the set mixes the
          Italian tone-block prints with German and Dutch key-block prints;
        </li>
        <li>flat areas carry a mottled texture;</li>
        <li>the trigger is optional, since the style applies without it;</li>
        <li>
          modern subjects stay modern: an astronaut becomes a toned print of a
          modern astronaut, not a Renaissance figure.
        </li>
      </ul>
      <p className={para}>
        Anima is under the CircleStone Labs Non-Commercial License v1.2, which
        counts a LoRA as a derivative, so the download carries the licence, a
        notice with CircleStone&apos;s attribution text and the &ldquo;Built
        on NVIDIA Cosmos&rdquo; line. A release log records the dataset
        version, config commit, checkpoint and file hash.
      </p>
      <Wide caption="The comparison image on the model page: the same prompt and seed with the probe's best wording, without and with the LoRA.">
        <Shot
          name="comparison"
          alt="Two pairs. Left pair: a seated woman in black hatching over olive, then the same pose as a tan tone print. Right pair: a cyclist in a street drawn in black lines over cream, then a toned print of the same scene."
        />
      </Wide>

      <h2 className={h2}>What&apos;s next</h2>
      <p className={para}>
        The hatching problem has a cause I can fix in the data. The set mixes
        two traditions: Italian prints that are almost all tone, and Northern
        prints with a black key block and hatching. The next version will tag
        each print by tradition in its caption, so the two looks can be asked
        for separately, and will be trained for other base model families as
        well as Anima. Two checks were not run for this release: a comparison
        against the five held-out prints, and a test of whether the mottle
        comes from particular scans.
      </p>
      <p className={para}>
        The same dataset also trained a Wan 2.2 video LoRA, and a photo can be
        turned into a moving print with start and end frames. That is in{" "}
        <a href="/technical-art/chiaroscuro-wan">
          Animating a photo into a chiaroscuro woodcut with Wan 2.2
        </a>
        .
      </p>

      <Wide caption="The showcase subjects at epoch 30, two seeds each, with the tone colour named in each prompt.">
        <div className="mx-auto max-w-[24rem]">
          <Shot
            name="showcase"
            alt="Sixteen tone prints in pairs: an olive knight on horseback, a sepia lute player, a blue coast with a lighthouse and a ship, a brown owl, a salmon market square, a black and white astronaut on the moon, a grey-green fox in snowy pines, and a red violinist."
            sizes="24rem"
          />
        </div>
      </Wide>

    </>
  );
}
