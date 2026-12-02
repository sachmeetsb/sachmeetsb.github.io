// Kartar Labs research entries: the single source for the homepage Labs
// section and the generated /labs/ pages (scripts/generate-static-pages.mjs).
//
// Every figure here is copied from the project's own records. Keep the
// evidence grades ("Lean-proved", "measured", "simulated") with the numbers:
// they are what makes each claim honest, and readers will check them.

export const labs = [
  {
    slug: "eml",
    title: "EML: one operator for elementary mathematics",
    shortTitle: "EML experiments",
    area: "Mathematics · Machine learning",
    status: "Active research",
    summary:
      "Every elementary function can be built from one binary operation, eml(a, b) = exp(a) − Log(b), and the constant 1. We index those expression trees with Gödel numbers, search them, prove results about them in Lean, and train models that write them.",
    sections: [
      {
        heading: "The question",
        paragraphs: [
          "Odrzywołek (2026) showed that eml(a, b) = exp(a) − Log(b), together with the constant 1, generates every elementary function. For example, eml(x, 1) is exp(x), because Log(1) = 0. We asked how far a mathematical language built on this single operator can go, and whether a model that speaks it can find new mathematics.",
          "Each tree gets a deterministic, decodable Gödel integer ID. A registry can store it, a search can reuse it, and a verifier can rebuild the exact expression that a claim is about.",
        ],
      },
      {
        heading: "What the experiments found",
        facts: [
          ["Exhaustive sweeps", "3,873 trees to depth four formed 3,540 numerical classes; reusing subtree evaluations reached 261,876 classes at depth six."],
          ["Minimal constructions", "x + 1 needs exactly 13 operations: no tree with 12 or fewer exists, and Lean checks the 13-operation construction."],
          ["Laws of the operator", "Through six internal nodes over {1, x, y}, 6,809 identities follow from 116 rules (66 with schemas). About 99% of rules say that exp and Log cancel modulo 2πi."],
          ["Constants as fixed points", "Ω = W(1), ln 2, 1/2, the golden ratio and √2 are fixed points of small self-similar trees. Lean proves each fixed-point equation."],
          ["Riemann hypothesis as a program", "A fixed-size EML program computes Lagarias's quantity L_n exactly for every n ≥ 1. Lean proves that \"every L_n ≥ 0\" is equivalent to Lagarias's criterion for RH."],
          ["A math dictionary as one circuit", "678 of 2,230 Fungrim equalities compile to EML circuits. Sharing subtrees reduces 27,910 separate gates to 5,014."],
          ["Transformers in EML", "A whole transformer block compiles to 1,967 eml gates and matches float64 to 3e-16."],
          ["Language model", "A four-token decoder trained on trees of size ≤ 6 solves 92% of unseen size-7 functions within 10,000 candidates, and 74% of size-8 functions after two generate-verify-retrain rounds."],
        ],
      },
      {
        heading: "How we grade a claim",
        paragraphs: [
          "Every result carries its evidence grade. Lean means a kernel-checked theorem with no gaps. Exhaustive means every tree up to the stated size was examined. Probe-true means the identity passed numerical probes at 50 and 100 digits. Measured means a count produced by a stated procedure and budget. A probe match is evidence, not a proof.",
        ],
      },
      {
        heading: "What it is not",
        paragraphs: [
          "This is a research corpus, not a finished mathematical language model. The RH program is equivalent to Lagarias's criterion, and Lagarias's own equivalence with RH is not formalised. Nothing here proves or disproves the Riemann hypothesis.",
        ],
      },
    ],
    links: [],
  },
  {
    slug: "chip-design",
    title: "Chip design experiments",
    shortTitle: "Chip design",
    area: "Hardware · Silicon",
    status: "Layouts signed off locally",
    summary:
      "Two GF180 chip layouts: an EML compute-in-memory unit that runs eml programs in place, and a digit classifier whose 13,184 neural-network weights are fixed logic gates rather than memory.",
    image: {
      src: "/labs/hardwired-mnist-layout.webp",
      alt: "Routed GF180 layout of the hardwired MNIST classifier, showing dense standard-cell placement across a 3 by 4 Tiny Tapeout tile.",
      caption: "Routed layout of the hardwired MNIST classifier (tt_um_kartar_hardwired_mnist).",
    },
    sections: [
      {
        heading: "EML compute-in-memory unit",
        paragraphs: [
          "A 16-word bfloat16 memory whose one operation runs in place: mem[d] ← eml(mem[a], mem[b]). Word 0 is fixed at 1.0, so the chip evaluates any elementary function as a short list of (d, a, b) steps. exp and ln are lookup tables built into the logic. There is no multiplier and no iterative algorithm.",
        ],
        facts: [
          ["Process", "GF180, Tiny Tapeout 2×2 tile, 711.20 × 325.36 µm die"],
          ["Clock", "20 MHz; setup and hold passed at all nine corners (worst setup slack 3.50 ns)"],
          ["Signoff", "Zero DRC, LVS, antenna, slew, capacitance and fanout violations; all 12 local Tiny Tapeout prechecks passed"],
          ["Accuracy", "exp and ln alone are within 1 ulp of correctly rounded bfloat16 for every input, and exact for over 99%"],
        ],
      },
      {
        heading: "Hardwired MNIST classifier",
        paragraphs: [
          "A ternary-weight, binary-activation digit classifier shaped for hardwiring. Inputs are a 14 × 14 binarised image (196 bits) and every weight is −1, 0 or +1, so a neuron reduces to counting its +1 and −1 inputs and comparing. The 64 hidden neurons and 10 outputs become fixed logic: 13,184 weights with no weight memory at all. The exported integer model is the golden reference the silicon must match.",
        ],
        facts: [
          ["Process", "GF180, Tiny Tapeout 3×4 tiles, 1075.76 × 736.96 µm die"],
          ["Clock", "15 MHz; setup and hold passed at all nine corners (worst setup slack 9.19 ns)"],
          ["Size", "8,897 standard cells after synthesis"],
          ["Signoff", "Zero DRC, LVS, antenna, slew, capacitance and fanout violations; powered netlist passed the pin-level regression"],
        ],
      },
      {
        heading: "Next: EML-SIMT",
        paragraphs: [
          "Measuring the EML experiment's real circuits showed that they need complex principal Log, mostly run as chains, and need about 24-bit significands; bfloat16 drifts by up to 10% on a transformer block. The next design is a GPU-style processor whose only arithmetic is a complex eml unit, with threads grouped into warps. The first lane is in RTL, bit-exact with its model, and is targeted at an FPGA prototype before silicon.",
        ],
      },
      {
        heading: "What it is not",
        paragraphs: [
          "Both layouts passed local signoff and prechecks. Neither has been fabricated or measured on silicon yet.",
        ],
      },
    ],
    links: [],
  },
  {
    slug: "modx",
    title: "MODX: inference-time detection of anomalous behaviour using sparse autoencoders",
    shortTitle: "MODX",
    area: "AI safety · Interpretability",
    status: "Apart Research sprint paper, November 2025",
    summary:
      "A co-authored AI safety project that watches a model's internal features while it runs, using sparse autoencoders on Llama 3.1 8B to flag backdoor-like behaviour in real time.",
    authors: "Nipun Katyal, Rahul Tiwari, Sachmeet Singh Bhatia, Bhuvesh Gupta",
    sections: [
      {
        heading: "The problem",
        paragraphs: [
          "Open-source models are increasingly wired into agents and automated workflows. A backdoored model can pass safety training and still behave harmfully when an attacker supplies a trigger. Checking outputs alone can miss it.",
        ],
      },
      {
        heading: "The approach",
        paragraphs: [
          "MODX applies sparse autoencoders (SAEs) to Llama 3.1 8B for mechanistic anomaly detection. It monitors a pre-trained set of quarantined features and raises an alert when the model's internals move towards harmful patterns, giving an interpretable trace of which features fired.",
        ],
      },
      {
        heading: "Result",
        facts: [
          ["Quarantine flag rate, baseline model", "20.7%"],
          ["Quarantine flag rate, backdoored model", "32.0%"],
        ],
        paragraphs: [
          "The paper reports this difference as statistically significant, and argues that interpretability can serve as a live defence layer against supply-chain attacks.",
        ],
      },
      {
        heading: "Context",
        paragraphs: [
          "Submitted to the Apart Research Defensive Acceleration Hackathon (21–23 November 2025). Apart notes that sprint projects are early-stage work by participants, not Apart Research publications. Reviewers suggested comparing against non-SAE detectors, more trigger types and more architectures.",
        ],
      },
    ],
    links: [
      { label: "Project on Apart Research", href: "https://apartresearch.com/project/modx-inference-time-detection-of-anomalous-behavior-using-sparse-autoencoders-1nfc" },
      { label: "Read the paper (PDF)", href: "https://pys8vc40ox3z7qxp.public.blob.vercel-storage.com/files/b760016ee63a53bb-e8d80bd3-e361-44c2-a523-ca9801c07f33-modx-paper.pdf" },
      { label: "Code on GitHub", href: "https://github.com/ba11b0y/modx" },
      { label: "Video walkthrough", href: "https://www.tella.tv/video/modx-inference-time-detection-of-anomalous-behavior-using-sparse-auto-encoders-47jt" },
    ],
  },
  {
    slug: "discrete-log",
    title: "Discrete logarithms on secp256k1",
    shortTitle: "Discrete log",
    area: "Mathematics · Cryptography",
    status: "Research notes and toy-scale experiments",
    summary:
      "Which operations on an elliptic curve keep information about the secret scalar k in Q = [k]G? Exact experiments on secp256k1 and toy curves, with every speed-up measured against its full cost.",
    sections: [
      {
        heading: "The question",
        paragraphs: [
          "Recovering k from Q = [k]G on secp256k1 is the discrete logarithm problem that protects Bitcoin keys. The best known generic attacks need about √n group operations. We tested which geometric and algebraic structures on the curve could prune that search, and measured each idea against the cost it adds.",
        ],
      },
      {
        heading: "What the experiments found",
        facts: [
          ["Orbit symmetry", "secp256k1's sixfold symmetry represents 384 candidate points with 64 keys. Normalising by orbit cut random-walk additions by 2.05× to 2.48× on three toy curves, a constant factor."],
          ["Exact local pruning", "Near the identity, the curve's order-three symmetry and negation leave only every sixth term of the local integral. Through degree 59 this visits 10 of 60 coefficient slots and returns identical field elements."],
          ["Inverse search trees", "Quotient lookups accepted the correct branch for all 22,029 targets on toy groups up to order 16,693."],
          ["A negative result", "No rational self-map of the curve can compute scalar squaring, [k]G ↦ [k²]G, even on the three inputs G, 2G and 3G."],
          ["Pruning audit", "A parent node that misses the leaf table cannot safely be discarded: on the largest toy group a single target is a counterexample for all four filters tested."],
        ],
      },
      {
        heading: "What it is not",
        paragraphs: [
          "No experiment improves the full-range square-root exponent, and nothing here recovers a real private key. Speed-ups are constant factors on toy curves, reported as operation counts unless timings are stated.",
        ],
      },
    ],
    links: [],
  },
  {
    slug: "navier-stokes",
    title: "Navier–Stokes in geometric algebra, checked in Lean",
    shortTitle: "Navier–Stokes in Lean",
    area: "Mathematics · Formal verification",
    status: "Formalisation in progress",
    summary:
      "We are writing the Navier–Stokes momentum equation in Mathlib's Euclidean Clifford algebra and checking each step of a candidate blow-up argument in Lean, recording exactly where the argument stops.",
    sections: [
      {
        heading: "What is formalised",
        paragraphs: [
          "The project formalises the first-order operator identities the argument relies on, proves that the geometric-algebra and classical momentum equations are equivalent, and gives an explicit spatially affine blow-up example. A localised wave built from a bivector potential has exact incompressibility, compact support and a quantitative cutoff-error bound.",
        ],
      },
      {
        heading: "What we have ruled out",
        paragraphs: [
          "A concrete shrinking-cutoff candidate fails: its residual has a strictly positive curl component that pressure cannot cancel. Each later step (coupled stress, wave realisation, background coupling) is written up with the gap it leaves.",
        ],
      },
      {
        heading: "What it is not",
        paragraphs: [
          "This does not prove finite-time singularity formation for finite-energy Navier–Stokes data. The affine example has infinite energy, and time evolution of the localised waves is still open.",
        ],
      },
    ],
    links: [],
  },
];
