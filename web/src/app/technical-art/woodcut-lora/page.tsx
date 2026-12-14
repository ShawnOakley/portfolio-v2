import type { Metadata } from "next";
import Image from "next/image";
import { BackLink } from "@/components/site/BackLink";
import { Callout } from "@/components/ui/Callout";
import { Figure } from "@/components/ui/Figure";
import { Tldr } from "@/components/ui/Tldr";

export const metadata: Metadata = {
  title: "Training a woodcut style LoRA",
  description:
    "A LoRA for 15th- and 16th-century European book woodcuts on Anima: a public-domain dataset, two training runs, a same-seed check that showed the base model already knew most of it, and the protocol step that came out of it.",
};

const h2 = "mt-site-7 text-step-2";
const h3 = "mt-site-5 text-step-1";
const para = "mt-site-3";
const list = "mt-site-3 list-disc pl-site-5";

/** Web copies of the test sheets, in public/technical-art/woodcut/. */
const SHOTS = {
  "baseline-woodcut": [1050, 1584],
  "baseline-period": [1050, 1584],
  dataset: [1600, 1113],
  "v001-same-seed-pairs": [2000, 832],
  "v002-qa": [2400, 820],
  "control-check": [2400, 1334],
  "period-wording-combo": [2400, 1016],
  "strength-trigger-only": [1600, 889],
  "comparison-fox": [1600, 580],
} as const;

type ShotName = keyof typeof SHOTS;

/** A sheet that opens full size when clicked. */
function Shot({ name, alt }: { name: ShotName; alt: string }) {
  const [width, height] = SHOTS[name];
  const src = `/technical-art/woodcut/${name}.webp`;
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

/** Step 0 of the per-LoRA protocol, added after this LoRA. */
const PROBE_STEPS = [
  "Write the best prompt-only wording I can: the medium, the period or school, technique words, and negatives for the usual drift. Try at least 3 wordings and keep the strongest.",
  "Render it with no LoRA on fixed seeds (at least 3), over the subjects the dataset will contain and the subjects people will actually prompt, modern and off-domain ones included.",
  "Also render the bare class word, so the gap between no effort and best effort is on record.",
  "List the gaps as things I can point to in the image, such as “colour leaks through” or “hatching is fine etching, not gouged”.",
  "Decide, and write it down: go ahead; narrow or change the subject; or go ahead as a convenience LoRA, but only as a deliberate choice, and say so on the model page.",
  "The best wording becomes the control column for every later QA grid.",
];

export default function WoodcutLoraPage() {
  return (
    <>
      <BackLink href="/technical-art" label="Back to Technical Art" />
      <h1>Training a woodcut style LoRA</h1>
      <p className="lede">
        A style LoRA for 15th- and 16th-century European book woodcuts, trained
        on Anima from 35 public-domain and CC0 prints, with 5 held out. It
        works, but not the way I first thought. The base model already knew most
        of the look, and the LoRA turned out to be most useful as a
        reinforcement of careful period wording, not as a replacement for it.
      </p>
      <div className="mt-site-4">
        <Callout kind="note">
          A build log from 13 and 14 December 2026, written from my daily
          journal. The release folder and model page are final; the model is not
          uploaded yet.
        </Callout>
      </div>

      <Tldr
        summary={[
          "A style LoRA for 15th- and 16th-century European book woodcuts, trained on Anima from 35 public-domain and CC0 prints, with 5 more held out for testing.",
          "Two training runs beat the bare words “woodcut print” easily, but the LoRA alone doesn't clearly beat careful period wording.",
          "With period wording at 0.8 to 1.0, it keeps images black and white, draws chronicle towns and holds the look from seed to seed. The release is final (v002, epoch 30); the model isn't uploaded yet.",
        ]}
        lessons={[
          "Run a concept-strength probe before choosing the subject: render the best prompt-only wording with no LoRA. If words get most of the way there, pick a different subject or call the LoRA a shortcut to consistency.",
          "Judge against the strong control, that best wording on the same seeds, not the bare class word. Against the bare word every LoRA looked like a clear win.",
          "Compare same-seed pairs image by image. A whole sheet of black-and-white line art looked convincing and hid how little the LoRA changed.",
          "More training can't create a gap the base model has already closed. Twice the steps and 2.5 times the learning rate didn't change how modern subjects look.",
        ]}
      />

      <h2 className={h2}>The goal, and a baseline first</h2>
      <p className={para}>
        Before training a style, I render it without any LoRA on fixed seeds. If
        the base model already does it, there&apos;s nothing to train. I used 5
        prompts (a figure, a close-up face, a harbor scene, a robot in a
        greenhouse, a fox in snow) on 3 seeds, each asking for &ldquo;woodcut
        print, black ink on white paper, bold carved lines&rdquo;. The settings
        were Anima base, the er_sde sampler with the beta schedule, 30 steps,
        CFG 4.
      </p>
      <p className={para}>
        Anima already does woodcut well. The figures, faces and the fox read as
        real relief prints, with gouged lines and solid blacks following the
        form. It wasn&apos;t perfect: wide scenes drift toward pen-and-ink line
        drawing, the look changes from seed to seed (modern linocut, traditional
        woodcut, book illustration), and two close-ups came out on cream paper.
        A general &ldquo;woodcut&rdquo; LoRA would have to beat a strong
        baseline, and might only win on consistency.
      </p>

      <h2 className={h2}>Narrowing to early book woodcuts</h2>
      <p className={para}>
        So I narrowed the target to one historical tradition: 15th- and
        16th-century European book woodcuts. Their hatching, framing and printed
        type are distinctive, and public-domain sources are plentiful. A second
        baseline kept the same subjects and seeds and changed only the wording:
        &ldquo;early 16th century German woodcut book illustration&rdquo; (a
        &ldquo;late 15th century woodcut from an illustrated chronicle&rdquo;
        for the harbor), plus &ldquo;thick black outlines, simple parallel
        hatching, black ink on laid paper&rdquo;, with &ldquo;modern linocut,
        screentone&rdquo; added to the negative prompt.
      </p>
      <p className={para}>
        What came back looked to me like an &ldquo;old print&rdquo; pastiche:
        aged cream paper, ruled frames, now and then period costume, with modern
        drawing underneath. The faces read more like 19th-century engraving, the
        harbor was fine dense etching rather than the bold stacked-roof cities
        of chronicle woodcuts, and the fox was orange on all 3 seeds even with
        &ldquo;color&rdquo; in the negative. I read that as a real gap, which
        was what I wanted. As it turned out, I read it as bigger than it was.
      </p>
      <Wide caption="The same 5 subjects on the same 3 seeds, no LoRA. Left: “woodcut print”. Right: the period wording. Each row is one subject, each column one seed.">
        <div className="grid grid-cols-2 gap-site-3">
          <Shot
            name="baseline-woodcut"
            alt="A grid of 15 black-and-white relief prints: a fisherman on a jetty, an old woman in a headscarf, a harbor town, a robot in a greenhouse and a fox among pine trees."
          />
          <Shot
            name="baseline-period"
            alt="The same 15 subjects as old-looking prints on cream paper with ruled frames. The fox is orange in all three."
          />
        </div>
      </Wide>

      <h2 className={h2}>The dataset</h2>
      <p className={para}>
        I read Wikimedia Commons&apos; terms and policies before downloading
        anything. Each file carries its own licence, so I checked them file by
        file, and automated access has to identify itself and go one request at
        a time. My small Commons client still got &ldquo;429 Too Many
        Requests&rdquo; at one request a second, so it now waits 2.5 seconds
        between requests and backs off for a minute or more on a 429.
      </p>
      <p className={para}>
        I listed metadata for about 730 files from five sets of the period: the
        Nuremberg Chronicle town views (1493), Holbein&apos;s Dance of Death,
        the Gart der Gesundheit herbal (1485), the Ship of Fools woodcuts (1494)
        and Gesner&apos;s Historiae animalium (1551). A few dozen scans carried
        CC BY or CC BY-SA, and I left those out to keep the set strictly public
        domain and CC0. From the eligible files I drew a seeded random shortlist
        of 101, then screened them by eye. Out went hand-coloured copies, book
        spreads and text-heavy pages, and any print depicting a real historical
        person. Many prints from these books show named popes, kings and saints,
        so I favoured town views, herbal plants, animals, genre scenes and
        allegorical figures.
      </p>
      <p className={para}>
        Duplicates were harder than I expected. Among the 101 downloads were 7
        real duplicate pairs, mostly different scans of one woodblock or print:
      </p>
      <Table
        head={["Method", "Real pairs found (of 7)", "False positives"]}
        rows={[
          ["Plain perceptual hash (distance 12 or less)", "4", "0"],
          ["imagededup PHash", "4, the same ones", "0"],
          ["imagededup CNN (similarity 0.90 or more)", "4", "5"],
          ["Only found by eye on a large preview sheet", "2", "—"],
        ]}
      />
      <p className={para}>
        On scans of old prints no single method is enough. I run both, review
        the union of what they flag, then check a preview sheet by eye.
      </p>
      <p className={para}>
        The set is 40 prints: 35 for training and 5 held out, one per group. 31
        are public domain and 9 are CC0. Every image&apos;s page URL, licence,
        author and date is recorded in the dataset manifest.
      </p>
      <Table
        head={["Group", "Prints", "Source"]}
        rows={[
          ["Town views", "5", "Nuremberg Chronicle, 1493"],
          ["Figure scenes", "15", "Holbein's Dance of Death; Ship of Fools"],
          ["Herbal plants", "14", "Gart der Gesundheit, 1485"],
          [
            "Animals",
            "6",
            "Gesner; three from an 1895 line reproduction, labelled as such",
          ],
        ]}
      />
      <p className={para}>
        The known imbalance is town views, only 5 of 40, because uncoloured
        copies are scarce on Commons. Each caption started with the trigger{" "}
        <code>ewoodcut</code>, the group and &ldquo;woodcut print&rdquo;, then
        described the subject. Nothing about line, hatching, paper or borders.
      </p>
      <Wide caption="Dataset v001: 35 training prints and 5 held out (labelled in red), one per group.">
        <Shot
          name="dataset"
          alt="A contact sheet of 40 black-and-white woodcuts: town views, Dance of Death and Ship of Fools scenes, herbal plants, and animals including a stag, snails, a flamingo and a salamander."
        />
      </Wide>

      <h2 className={h2}>v001: training and QA</h2>
      <p className={para}>
        I train with kohya&apos;s sd-scripts on an RTX 3080 with 12 GB. v001
        used rank 32, alpha 32, learning rate 2e-5 and AdamW8bit, carried over
        from my character LoRAs, at 1024 px buckets for the fine line work. It
        ran 20 epochs (700 steps) with a checkpoint every 4 epochs, and finished
        in 26 minutes 11 seconds at 2.24 seconds a step.
      </p>
      <p className={para}>
        The QA grid was 108 images: the five baseline subjects plus a row with
        no trigger, on the same three seeds, with no LoRA and then each of the
        five checkpoints. Epochs 12 and 16 gave clean black and white, heavy
        outlines, simple parallel hatching and period clothes on the fisherman.
        I picked epoch 16. Two limits went in the notes: the harbor town looked
        like a 19th-century etched panorama in every column, and the trigger was
        effectively optional, because the no-trigger row showed the full style
        from epoch 8 on.
      </p>
      <p className={para}>
        That second limit had three causes. The LoRA changes the image model
        itself, so it applies to every image while it&apos;s loaded. The trigger
        and &ldquo;woodcut print&rdquo; always appeared together in the
        captions, so training couldn&apos;t tell them apart. And the trigger
        wasn&apos;t a new word: Anima&apos;s two tokenizers split{" "}
        <code>ewoodcut</code> into &ldquo;ewood&rdquo; + &ldquo;cut&rdquo; and
        &ldquo;e&rdquo; + &ldquo;wood&rdquo; + &ldquo;cut&rdquo;, so it stays a
        close neighbour of &ldquo;woodcut&rdquo;.
      </p>
      <p className={para}>
        A near-copy check compared every QA image with all 35 training images by
        perceptual hash and by imagededup&apos;s CNN. The LoRA images came no
        closer to the training set than the no-LoRA images did: 0 flagged.
      </p>

      <h2 className={h2}>The catch: same-seed pairs</h2>
      <p className={para}>
        Next I rendered ten modern subjects the cutters never saw (a bicycle
        courier, a barista, an astronaut, a skateboarder, a skyline, delivery
        drones, two friends gaming, a cat on a laptop, a corgi in headphones, a
        houseplant) with and without the LoRA, on two new seeds. The whole sheet
        looked convincing. I built the release folder, drafted the model page
        and started a strength sweep.
      </p>
      <p className={para}>
        Then I went back and asked a plain question: are these really that
        different? I put the same-seed images side by side, and the honest
        answer was: mostly not.
      </p>
      <Wide caption="v001 on modern subjects, same prompt and seed, without and with the LoRA. Most pairs differ by a border and some hatching.">
        <Shot
          name="v001-same-seed-pairs"
          alt="Nine pairs of black-and-white line drawings: barista, astronaut, skater, skyline, gamers, drones, cat, corgi and houseplant. Within each pair the two images are similar, except the corgi and houseplant, which are in colour without the LoRA."
        />
      </Wide>
      <Table
        head={["Subjects", "Without the LoRA", "What the LoRA adds"]}
        rows={[
          [
            "Barista, astronaut, skater, skyline, drones, gamers",
            "Already black-and-white ink line art",
            "A ruled border and somewhat more even hatching. Neither looks like a 1500s print",
          ],
          [
            "Cat, corgi",
            "Line art",
            "Hatching on the fur that looks carved. A real difference",
          ],
          [
            "Houseplant",
            "Colour clip art",
            "A herbal page. Partly just the base model ignoring “color” in the negative",
          ],
        ]}
      />
      <p className={para}>
        With &ldquo;woodcut print&rdquo; in the prompt, the base model got most
        of the way on its own. The houseplant pair, which I had picked as the
        comparison image for the model page, flattered the LoRA more than it
        deserved. The lesson is about method: judge a LoRA by same-seed pairs,
        not by browsing a whole sheet. The full sheet looked convincing because
        every cell was black-and-white line art, so nothing stood out as
        missing.
      </p>
      <p className={para}>
        I put the release on hold. The strength sweep showed the effect still
        growing at 1.2 rather than levelling off, which pointed to an
        undertrained LoRA, and the learning-rate figures I could find for Anima
        style LoRAs (from search summaries I couldn&apos;t verify) suggested far
        more epochs than my 16.
      </p>

      <h2 className={h2}>v002: a made-up trigger and longer training</h2>
      <p className={para}>
        v002 is a new, immutable dataset export with the same 40 images and file
        names; only the captions changed. The trigger became <code>zxbk</code>,
        which neither tokenizer splits into a style word, and the captions lost
        &ldquo;woodcut print&rdquo; entirely, so they read{" "}
        <code>zxbk, &lt;group&gt;, &lt;subject&gt;</code>.
      </p>
      <Table
        head={["Setting", "v001", "v002"]}
        rows={[
          ["Learning rate", "2e-5", "5e-5"],
          ["Length", "20 epochs (700 steps)", "40 epochs (1,400 steps)"],
          ["Checkpoints", "Every 4 epochs", "Every 5 epochs"],
          ["Trigger", "ewoodcut", "zxbk"],
          ["Class phrase in captions", "“woodcut print”", "None"],
          ["Training time", "26 min 11 s", "51 min 2 s"],
        ]}
      />
      <p className={para}>
        One new trap before the run: ComfyUI was still holding about 7 GB of
        models on the card, and training at 1024 px needs about 6 GB more.
        Unloading them through ComfyUI&apos;s own <code>/free</code> call is now
        a standard step before every training run.
      </p>
      <p className={para}>
        The style changed. v002 is mostly outline, with open contours and
        sparse, short hatching, closer to the Holbein, Ship of Fools and herbal
        prints in the dataset. Its town views finally looked like the Nuremberg
        Chronicle in the trainer samples. On the QA grid, epochs 30 and 40 were
        strongest, the fisherman picked up modern clothes in the later epochs,
        and the style now applied with no trigger and no medium word at all. The
        near-copy check again flagged nothing.
      </p>
      <Wide caption="QA grid v002. Columns: no LoRA with the bare words “woodcut print”, v001 at epoch 16, then v002 at epochs 10, 20, 30 and 40, three seeds each. The bottom row has no trigger.">
        <Shot
          name="v002-qa"
          alt="A wide grid of six rows. The first three columns are in colour; every LoRA column is black-and-white line work."
        />
      </Wide>
      <p className={para}>
        On the modern subjects as same-seed pairs, v002 didn&apos;t fix the
        problem. It looked about the same as v001: modern pen-and-ink
        illustration with a border, a bit cleaner and more outline-led, but
        never a period print. And the photograph leak test got slightly worse: a
        &ldquo;photograph of a red fox&rdquo; stayed a photo, but came out a
        little more saturated and painted. More training hadn&apos;t been the
        answer, so &ldquo;undertrained&rdquo; wasn&apos;t the main cause.
      </p>

      <h2 className={h2}>Re-checking against the strong control</h2>
      <p className={para}>
        The QA grids had used wording with the bare words &ldquo;woodcut
        print&rdquo; as the no-LoRA column, and every LoRA column beat it
        easily. But I already had a stronger control: the period wording from
        the second baseline. I compared that wording without the LoRA against
        v002 at epoch 30 with the trigger alone, as same-seed pairs.
      </p>
      <Table
        head={["", "Period wording, no LoRA", "v002 epoch 30, trigger only"]}
        rows={[
          [
            "Overall",
            "Period costume, carved hatching, a framed print on cream paper",
            "—",
          ],
          [
            "Fisherman",
            "Looks more like the 1500s",
            "A modern cap and work shirt",
          ],
          ["Colour", "The fox is orange on all 3 seeds", "Black and white"],
          ["Town views", "Sparser", "Denser"],
        ]}
      />
      <p className={para}>
        The LoRA on its own wins only on staying black and white and on denser
        town views. It doesn&apos;t clearly beat the best wording. The gap I had
        called &ldquo;real&rdquo; after the second baseline was much smaller
        than I wrote, and I never carried that wording forward as the QA
        control.
      </p>
      <Wide caption="Same seeds. Left: “woodcut print”, no LoRA. Middle: the period wording, no LoRA. Right: v002 at epoch 30 with the trigger only.">
        <Shot
          name="control-check"
          alt="Three groups of three columns. The first group is in bright colour, the second shows old-looking prints on cream paper, the third is clean black-and-white line work."
        />
      </Wide>

      <h2 className={h2}>The useful combination</h2>
      <p className={para}>
        Then I ran v002 at epoch 30 together with the period wording, at
        strengths 0.6, 0.8 and 1.0, on the same seeds with the same negative. At
        0.8 and 1.0 it beats the period wording alone on all 5 subjects and all
        3 seeds:
      </p>
      <ul className={list}>
        <li>black and white throughout, with no orange fox;</li>
        <li>
          the harbor becomes a stacked-roof chronicle city, the limit both
          earlier grids couldn&apos;t fix;
        </li>
        <li>fur, cloth and foliage get gouged parallel hatching;</li>
        <li>
          the off-domain robot in a greenhouse is drawn as a carved period
          figure;
        </li>
        <li>the look holds from seed to seed.</li>
      </ul>
      <Wide caption="The period wording with no LoRA (first three columns), then with v002 at epoch 30 at strengths 0.6, 0.8 and 1.0. Same seeds throughout.">
        <Shot
          name="period-wording-combo"
          alt="A grid of five rows: fisherman, old woman, harbor, robot in a greenhouse, fox. The no-LoRA columns are on cream paper with an orange fox; the LoRA columns are black-and-white woodcuts with dense hatching."
        />
      </Wide>
      <p className={para}>
        A sweep with the trigger alone showed that at 0.6, colour and modern
        cartoon styles come back on some seeds. From 0.8 to 1.2 the style holds.
        The copy check on these new renders flagged nothing.
      </p>
      <Wide caption="v002 at epoch 30 with the trigger only, at 0.6, 0.8 and 1.2. At 0.6, colour and cartoon styles return on some seeds.">
        <Shot
          name="strength-trigger-only"
          alt="A grid of five rows at three strengths. Several images in the 0.6 columns are in colour, including a cartoon robot; the 0.8 and 1.2 columns are black-and-white line work."
        />
      </Wide>
      <Table
        head={["Prompt", "Tested", "Recommended"]}
        rows={[
          ["Trigger plus period wording", "0.6–1.0", "0.8–1.0"],
          ["Trigger only", "0.6–1.2", "—"],
        ]}
      />

      <h2 className={h2}>The release</h2>
      <p className={para}>
        I released v002 at epoch 30 (step 1,050) as the first model in a series
        I&apos;m calling Proofsheet: &ldquo;Proofsheet &middot; Early Woodcut
        Print Style | Anima&rdquo;. The model page tells people to use the
        trigger together with period wording, says plainly that Anima already
        knows woodcut, and lists what the LoRA adds on top: reliable black and
        white, chronicle towns, gouged hatching, a consistent border, and the
        look carried onto subjects no period print had. It also states the
        limits:
      </p>
      <ul className={list}>
        <li>modern subjects stay modern;</li>
        <li>the trigger is optional, since the style applies without it;</li>
        <li>photograph prompts shift slightly;</li>
        <li>with the trigger alone, figures often wear modern clothes.</li>
      </ul>
      <p className={para}>
        Anima is under the CircleStone Labs Non-Commercial License v1.2, which
        counts a LoRA as a derivative, so the release carries a copy of the
        licence, a notice with CircleStone&apos;s attribution text, a statement
        that the model was modified, and a &ldquo;Built on NVIDIA Cosmos&rdquo;
        line. A release log records the dataset version, config commit and
        checkpoint for every release. The page is ready to upload.
      </p>
      <Wide caption="The comparison image on the model page: the same prompt (period wording) and seed, no LoRA and with the LoRA at 1.0.">
        <Shot
          name="comparison-fox"
          alt="Two woodcuts of a fox among pine trees. Left: a red fox on cream paper. Right: a black-and-white fox with gouged hatching."
        />
      </Wide>

      <h2 className={h2}>Conclusion</h2>
      <p className={para}>
        The main lesson of this LoRA: measure how much the base model already
        knows before choosing what to train, and keep that measurement as the
        control.
      </p>
      <p className={para}>
        Anima already knew woodcut. &ldquo;Woodcut print&rdquo; alone gave
        convincing relief prints, and careful period wording gave a passable
        1500s book woodcut. I did run a baseline, but I read it as a bigger gap
        than it was. Then I tested against the weakest control, the bare word,
        and every LoRA looked like a clear win. So I spent two training runs
        chasing a difference that was mostly already there: v001, then v002 with
        twice the steps and 2.5 times the learning rate. More training
        couldn&apos;t create a gap that the base model had mostly closed.
      </p>
      <p className={para}>
        Two things separate a LoRA that helps from one that only looks like it
        helps. The first is the subject: pick one where the base model&apos;s
        best wording still misses something you can point to. The second is the
        control: compare against that best wording, on the same seeds, image by
        image.
      </p>
      <p className={para}>
        Once I did that, the LoRA&apos;s real value showed. It doesn&apos;t
        replace the base model&apos;s woodcut; it reinforces it. Used with
        period wording, it keeps images black and white, draws chronicle towns,
        gives gouged hatching, and holds the look from seed to seed. That&apos;s
        a narrower model than I set out to make, and an honest one.
      </p>

      <h3 className={h3}>A new step 0: the concept-strength probe</h3>
      <p className={para}>
        From now on, every LoRA in the series starts with a probe before I
        choose the subject. If words get most of the way there, I pick a
        different subject, or I call the LoRA what it is: a shortcut to
        consistency.
      </p>
      <ol className="mt-site-3 list-decimal pl-site-5">
        {PROBE_STEPS.map((step) => (
          <li key={step} className="mt-site-1">
            {step}
          </li>
        ))}
      </ol>
    </>
  );
}
