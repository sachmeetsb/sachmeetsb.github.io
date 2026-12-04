// Kartar Labs research entries: the single source for the homepage Labs
// section and the generated /labs/ pages (scripts/generate-static-pages.mjs).
//
// Every figure here is copied from the project's own records. Keep the
// evidence grades ("Lean-proved", "measured", "simulated") with the numbers:
// they are what makes each claim honest, and readers will check them.

export const labs = [
  {
    slug: "eml",
    title: "EML: one operator from mathematical discovery to verified hardware",
    shortTitle: "EML platform",
    area: "Mathematics · Formal verification · Hardware",
    status: "v1.0.1 released · Zenodo DOI",
    summary:
      "A closed discovery and verification engine built on one binary operator, eml(a, b) = exp(a) − Log(b), proving 3,853 Lean 4 theorems with zero sorry and compiling verified integrators, bilinear RTL kernels, interval verifiers, and quantum circuits.",
    sections: [
      {
        heading: "The foundation",
        paragraphs: [
          "Every elementary function compiles into a tree of one operator, eml(a, b) = exp(a) − Log(b), and the constant 1. We built a complete pipeline from GPU discovery through 256-bit Arb interval certification and Lean 4.19.0 kernel verification directly to C99, Verilog-2001, Stim, and OpenQASM 3.0.",
          "Every claim carries an explicit epistemic grade in TRUST_BOUNDARY.md, and every bug caught during development is logged openly in ERRATA.md.",
        ],
      },
      {
        heading: "What we built and verified",
        facts: [
          ["Formal proof corpus", "3,853 Lean 4 declarations across 116 modules with zero sorry and zero custom axioms, paired with 44.2M evaluated EML terms and 7,961 Arb-certified identities."],
          ["eml-certify (Interval Verifier)", "256-bit DualArb continuum verifier and minimax synthesizer that certifies worst-case error across [a, b], catches hidden poles and unitary breaches, and emits C99 and Triton kernels."],
          ["eml-fast-bilinear (RTL & FHE)", "11 depth-1 fast bilinear kernels in C99, Verilog-2001, and finite-field Python cutting DSP48 multipliers and R1CS constraints by up to 67% across Cl(3,0), Dual Quaternions, Complex 2×2, and Sym_3."],
          ["eml-integrators (Symplectic & Trotter)", "Drop-in Python and C99 splitting schemes where EML-5S achieves 8.84× lower 2D TFIM error than Suzuki-4 and 100% 20D HMC acceptance, and EML-RKN-4S beats PEFRL by 1.35× on Kepler orbits."],
          ["eml-qec-scheduler (105q Willow QEC)", "Dropout-aware rotated surface code verifier and Stim/PyMatching multi-round compiler delivering 12× to 34× lower logical error than naive schedules up to 105 qubits."],
          ["eml-quantum-circuits (Exact Speedups)", "9 Arb-certified exact quantum query speedups including NAE_3 in 1 CZ and 4-bit 2.0× speedup in 3 CZs, plus an ancilla-free Bell Attention kernel (-87.5% CNOTs) and 64-qubit QSVT Attention."],
        ],
      },
      {
        heading: "How we grade a claim",
        paragraphs: [
          "Every result carries its evidence grade: PROVED_LEAN4 for kernel-checked Lean theorems, CERTIFIED_ARB_256B for 256-bit interval enclosures, VERIFIED_EXACT_CLIFFORD for binary symplectic stabilizer checks, and STIM_PYMATCHING_CIRCUIT_NOISE for multi-round depolarizing Monte Carlo.",
        ],
      },
      {
        heading: "What it is not",
        paragraphs: [
          "This is an open, auditable discovery and verification toolchain rather than a black-box oracle. Finite-horizon conjecture checks are never presented as universal proofs, and full quantum attention remains hardware-limited by classical state preparation.",
        ],
      },
    ],
    links: [
      { label: "GitHub Repository (v1.0.1)", href: "https://github.com/kartar-sachmeet/ExperimentEML" },
      { label: "Zenodo DOI (10.5281/zenodo.24827580)", href: "https://doi.org/10.5281/zenodo.24827580" },
      { label: "Live EML Atlas", href: "https://eml-atlas.exe.xyz" },
    ],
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

// Executive 4-tab structure for the interactive homepage Labs showcase.
// EML sits first and selected by default; every block carries one executive
// sentence, one verified metric, and a bespoke Three.js formation mode.
export const labTabs = [
  {
    id: "eml",
    label: "EML Platform",
    kicker: "One operator from formal proof to silicon",
    headline: "Verified mathematical discovery compiled into production kernels.",
    executiveSummary:
      "Built on a single binary operator, our discovery engine proves results in 256 bit Arb intervals and Lean 4 before emitting C99, Verilog, Stim, and OpenQASM 3.",
    defaultScene: "substrate",
    href: "/labs/eml/",
    externalLinks: [
      { label: "GitHub v1.0.1", href: "https://github.com/kartar-sachmeet/ExperimentEML" },
      { label: "Zenodo DOI", href: "https://doi.org/10.5281/zenodo.24827580" },
      { label: "Live Atlas", href: "https://eml-atlas.exe.xyz" },
    ],
    blocks: [
      {
        id: "substrate",
        scene: "substrate",
        tag: "PROVED LEAN 4",
        title: "Single operator atlas and formal corpus",
        metric: "3,853 Lean theorems · 0 sorry",
        sentence:
          "Over 44.2M expression trees distilled into 7,961 certified identities and a machine checked Lean 4 library with zero custom axioms.",
      },
      {
        id: "certify",
        scene: "certify",
        tag: "CERTIFIED ARB 256B",
        title: "Continuous interval verifier for ML kernels",
        metric: "8 ML & QSVT kernels certified",
        sentence:
          "DualArb interval proofs guarantee exact worst case error across entire real intervals, catching hidden poles and emitting C99 and Triton code.",
      },
      {
        id: "bilinear",
        scene: "bilinear",
        tag: "CERTIFIED ARB 256B",
        title: "Fast bilinear kernels for FPGA and FHE",
        metric: "11 depth 1 kernels · up to 67% fewer mults",
        sentence:
          "Exact algebraic reductions cut DSP48 multipliers and ZK R1CS constraints across Clifford algebra, dual quaternions, complex matrices, and symmetric tensors.",
      },
      {
        id: "integrators",
        scene: "integrators",
        tag: "CERTIFIED ARB 256B",
        title: "Symplectic and quantum Trotter integrators",
        metric: "8.84x lower TFIM error · 100% HMC accept",
        sentence:
          "Drop in 4th and 6th order splitting schemes outperform standard Suzuki, Yoshida, and PEFRL baselines at equal force and gate budgets.",
      },
      {
        id: "qec",
        scene: "qec",
        tag: "STIM & PYMATCHING",
        title: "Dropout aware 105 qubit surface code QEC",
        metric: "12x to 34x lower logical error",
        sentence:
          "Automated hook error auditing and orthogonal stabilizer scheduling preserve code distance across 17 to 105 qubit grids, including dead qubit dropouts.",
      },
      {
        id: "quantum",
        scene: "quantum",
        tag: "CERTIFIED ARB 256B",
        title: "Shallow exact quantum speedups and QSVT",
        metric: "9 certified speedups · 3 CZ at 2.0x",
        sentence:
          "Exact zero error quantum query circuits and an ancilla free Bell attention kernel compile to native hardware depths runnable on cloud QPUs today.",
      },
    ],
  },
  {
    id: "chips",
    label: "Silicon & Chips",
    kicker: "GF180 layouts signed off locally",
    headline: "Fixed function silicon that computes without memory bottlenecks.",
    executiveSummary:
      "Two complete GF180 Tiny Tapeout chip layouts translate mathematical operators and ternary neural weights directly into standard cell logic.",
    defaultScene: "chips",
    href: "/labs/chip-design/",
    externalLinks: [],
    blocks: [
      {
        id: "eml-cim",
        scene: "chips",
        tag: "LOCAL SIGNOFF",
        title: "EML compute in memory unit",
        metric: "20 MHz · 0 DRC / LVS violations",
        sentence:
          "A 16 word bfloat16 array evaluates elementary functions in place through lookup table logic with no multiplier and 99% exact rounding.",
      },
      {
        id: "hardwired-mnist",
        scene: "bilinear",
        tag: "LOCAL SIGNOFF",
        title: "Hardwired ternary digit classifier",
        metric: "13,184 weights · 8,897 cells",
        sentence:
          "Every neural network weight compiles directly into fixed GF180 logic gates at 15 MHz, eliminating weight memory access altogether.",
      },
      {
        id: "eml-simt",
        scene: "substrate",
        tag: "FPGA RTL",
        title: "Complex EML SIMT warp processor",
        metric: "24 bit significand · bit exact RTL",
        sentence:
          "Our next warp architecture executes complex principal branch EML chains natively in RTL, targeting FPGA prototyping ahead of silicon.",
      },
    ],
  },
  {
    id: "safety",
    label: "AI Safety",
    kicker: "Mechanistic interpretability at inference time",
    headline: "Watching model internals to catch backdoors before output.",
    executiveSummary:
      "MODX monitors sparse autoencoder features inside Llama 3.1 8B during live inference to flag anomalous trajectories that output filters miss.",
    defaultScene: "safety",
    href: "/labs/modx/",
    externalLinks: [
      { label: "Paper (PDF)", href: "https://pys8vc40ox3z7qxp.public.blob.vercel-storage.com/files/b760016ee63a53bb-e8d80bd3-e361-44c2-a523-ca9801c07f33-modx-paper.pdf" },
      { label: "GitHub", href: "https://github.com/ba11b0y/modx" },
    ],
    blocks: [
      {
        id: "sae-monitor",
        scene: "safety",
        tag: "APART SPRINT",
        title: "Sparse autoencoder feature quarantine",
        metric: "20.7% baseline → 32.0% backdoored",
        sentence:
          "Live monitoring of quarantined internal features yields a statistically significant alert lift against hidden backdoor triggers.",
      },
      {
        id: "traceable-defense",
        scene: "certify",
        tag: "INTERPRETABLE",
        title: "Auditable feature level defense trace",
        metric: "Llama 3.1 8B · real time",
        sentence:
          "Every alert exposes the exact internal features that fired, turning opaque supply chain attacks into inspectable runtime signals.",
      },
    ],
  },
  {
    id: "math",
    label: "Frontier Math",
    kicker: "Cryptography and fluid dynamics in Lean 4",
    headline: "Exact structural experiments on open mathematical problems.",
    executiveSummary:
      "We test concrete algebraic symmetries on secp256k1 and formalize geometric algebra Navier Stokes operators in Lean, recording exact boundaries.",
    defaultScene: "math",
    href: "/labs/discrete-log/",
    externalLinks: [
      { label: "Discrete Log", href: "/labs/discrete-log/" },
      { label: "Navier Stokes", href: "/labs/navier-stokes/" },
    ],
    blocks: [
      {
        id: "secp256k1",
        scene: "math",
        tag: "EXACT BENCHMARK",
        title: "Sixfold orbit symmetry on secp256k1",
        metric: "2.05x to 2.48x fewer additions",
        sentence:
          "Normalizing random walks by elliptic curve symmetry cuts constant factor group operations on toy curves while proving rational squaring impossible.",
      },
      {
        id: "navier-stokes",
        scene: "integrators",
        tag: "LEAN 4 FORMAL",
        title: "Navier Stokes in Euclidean Clifford algebra",
        metric: "Operator equivalence proved",
        sentence:
          "Formalizing candidate blowup steps in Mathlib proves momentum equivalence and rules out concrete shrinking cutoff residuals with curl obstructions.",
      },
    ],
  },
];
