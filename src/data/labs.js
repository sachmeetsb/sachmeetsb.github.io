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
        heading: "Experiments 11–15 · Checking proposed identities",
        facts: [
          ["11 · Check the model’s proposals", "Of 61 proposed identities, four survived tests for duplication and numerical disagreement and passed high-precision checks. All four still needed a formal proof. This gives us a shortlist for mathematical investigation."],
          ["12 · Find where equalities hold", "Complex logarithms can change value across a branch cut. Of 70 compiled candidate identities, 35 passed the final numerical checks. Recording their proposed domains helps prevent a local match being used outside its valid range."],
          ["13 · Scale the search", "A larger run evaluated over 44 million terms and retained 7,986 candidates under its checks. The output is a catalogue for closer study. The counts describe that search and its filters."],
          ["14 · Test the language across fields", "Can one representation handle operations from different branches of mathematics? We checked 17 typed identities numerically and used the same framework to test selected number-theory conjectures over explicit finite ranges. Their general cases remain open."],
          ["15 · Translate between mathematical notations", "The study checked 48 Clifford-algebra, 39 bra-ket and 52 quantum-gate identities under its tests. Writing their inputs and outputs in a common representation gives the compiler a way to compare equivalent calculations."],
        ],
      },
      {
        heading: "Experiments 16–20 · Turning formulas into algorithms",
        facts: [
          ["16 · Rediscover small quantum algorithms", "A search recovered query-saving circuits for four small oracle tasks and found shorter gate sequences. Counting oracle calls tests whether the algorithm needs less information. Hardware runtime would require a separate measurement."],
          ["17 · Search across physics and algebra", "The run recorded 25 results across differential equations, special functions, bilinear arithmetic and Lie algebra. Known relations provide checks on the search, while candidate formulas can be examined individually for their assumptions and cost."],
          ["18 · Look for small quantum query advantages", "For one three-bit Boolean function, the project found a two-query quantum circuit against a three-query deterministic classical bound and checked its numerical representation at high precision. The advantage concerns calls to that oracle."],
          ["19 · Test four applications", "We studied integration formulas for equations of motion, arithmetic kernels, simulated quantum error correction and quantum attention circuits. On a quartic oscillator the five-stage EML-5S integrator had about 58% lower maximum energy error than five-stage Suzuki-4. The liquid-argon study below asks whether the effect carries over to a material."],
          ["20 · Export the arithmetic", "We generated C99 and Verilog for five kernels. The C verifier passed 34,000 scalar-output comparisons on its integer test cases. One 3D cross-product formula uses five multiplications in place of six. Whether that saves time depends on the other operations and the target processor."],
        ],
      },
      {
        heading: "Other uses of the same representation",
        facts: [
          ["Sharing work across a dictionary", "The compiler translated 678 of 2,230 sampled Fungrim equalities. Reusing common subexpressions reduced 27,910 operations across the separate expressions to 5,014 shared gates."],
          ["Arithmetic in a transformer", "A compact representation of a 44-input transformer block used 1,967 EML gates. A separate 10,613-gate version that handles zero inputs agreed with float64 to a scaled error of 3.3 × 10⁻¹⁶ in five trials."],
          ["Fixed points", "Lean checked the fixed-point equations for small self-similar trees representing constants including the golden ratio and √2. These examples show how a repeated rule can describe a constant."],
          ["Encoding mathematical criteria", "A fixed-size program computes the quantity in Lagarias’s criterion for the Riemann hypothesis. The project formalised that representation. Proving that the inequality holds for every positive integer remains open."],
        ],
      },
      {
        heading: "Next experiment · Simulating liquid argon",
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
      "How much work can a chip do with its arithmetic or model built directly into the circuit? We routed two GF180 layouts, one for mathematical expressions and one for recognising handwritten digits. Both have passed local design checks.",
    image: {
      src: "/labs/hardwired-mnist-layout.webp",
      alt: "Routed GF180 layout of the hardwired MNIST classifier, showing dense standard-cell placement across a 3 by 4 Tiny Tapeout tile.",
      caption: "Routed layout of the hardwired MNIST classifier (tt_um_kartar_hardwired_mnist).",
    },
    sections: [
      {
        heading: "EML compute-in-memory unit",
        paragraphs: [
          "Can a small memory execute mathematical programs where their inputs already live? Our design reads two of its 16 words, computes exp(a) − ln(b) and writes the result back. Lookup tables implement the two functions. Each step rounds to bfloat16 precision, so checking a whole program matters even when its individual operations are accurate.",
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
          "Can a device recognise a handwritten digit without fetching thousands of model weights? We encoded the trained classifier into fixed logic. Changing the model would require a new implementation. Inputs are a 14 × 14 binarised image (196 bits) and every weight is −1, 0 or +1, so a neuron reduces to counting its +1 and −1 inputs and comparing. The 64 hidden neurons and 10 outputs become fixed logic: 13,184 weights with no weight memory at all. The exported integer model is the golden reference the silicon must match.",
        ],
        facts: [
          ["Process", "GF180, Tiny Tapeout 3×4 tiles, 1075.76 × 736.96 µm die"],
          ["Clock", "15 MHz; setup and hold passed at all nine corners (worst setup slack 9.19 ns)"],
          ["Size", "8,897 standard cells after synthesis"],
          ["Signoff", "Zero DRC, LVS, antenna, slew, capacitance and fanout violations; powered netlist passed the pin-level regression"],
        ],
      },
      {
        heading: "A processor lane for complex arithmetic",
        paragraphs: [
          "Measuring the EML experiment's real circuits showed that they need complex principal Log, mostly run as chains, and need about 24-bit significands; bfloat16 drifts by up to 10% on a transformer block. The next design is a GPU-style processor whose only arithmetic is a complex eml unit, with threads grouped into warps. One hardware lane matched its software model on 161,458 simulated operand sets, with a latency of 49 cycles. The next engineering test is sustained throughput and power on a board.",
        ],
      },
      {
        heading: "What remains open",
        paragraphs: [
          "The two layouts have local signoff and simulation records. Fabrication and physical measurements remain future milestones.",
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
      "Can an operator spot suspicious behaviour inside a running language model? In this co-authored sprint project, an internal-feature monitor flagged activity more often in a backdoored Llama 3.1 8B model than in the baseline.",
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
          "The 11.3 percentage-point gap measures how often the monitor raised a flag. An operator still needs to know how often a flag corresponds to harmful behaviour and how many cases the monitor misses. Those are separate measurements.",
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
      "Which patterns in elliptic-curve arithmetic reflect a genuine mathematical shortcut? Tests on small curves and an argument about maps of the curve identified where promising patterns stop applying.",
    sections: [
      {
        heading: "Why the distinction matters",
        paragraphs: [
          "Elliptic-curve cryptography relies on a gap between computing a point from a number and inferring the number from the point. Apparent patterns can arise because an experiment starts with labelled examples or leaves preparatory work out of its cost. We used small finite examples where each claim could be checked against the full answer.",
        ],
      },
      {
        heading: "A limit on one proposed map",
        paragraphs: [
          "We asked whether squaring the scalar behind a point could be expressed by a rational self-map of the algebraic curve. Such a map has structural constraints that contradict what scalar squaring would require. The argument applies to maps of the algebraic curve. A rule defined only on a finite collection of points has different assumptions.",
          "The small-curve experiments exposed the cost of several candidate shortcuts and produced counterexamples to proposed filters. A faster method for the full-range secp256k1 discrete logarithm remains open.",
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
      "Can a smooth, finite-energy fluid flow become singular in finite time? We used the Lean proof assistant to check a proposed geometric argument. It pinpoints why a candidate flow fails and which mathematical steps remain open.",
    sections: [
      {
        heading: "What is formalised",
        paragraphs: [
          "A singularity would mean the equations lose smoothness even when the flow starts smoothly. To test a proposed mechanism, the project formalises the first-order operator identities the argument relies on, proves that the geometric-algebra and classical momentum equations are equivalent, and gives an explicit spatially affine blow-up example. A localised wave built from a bivector potential has exact incompressibility, compact support and a quantitative cutoff-error bound.",
        ],
      },
      {
        heading: "What we have ruled out",
        paragraphs: [
          "A concrete shrinking-cutoff candidate fails: its residual has a strictly positive curl component that pressure cannot cancel. Each later step (coupled stress, wave realisation, background coupling) is written up with the gap it leaves.",
        ],
      },
      {
        heading: "What remains open",
        paragraphs: [
          "The explicit affine example has infinite energy. Establishing how localised waves evolve while satisfying the full fluid equation and finite-energy conditions remains an open part of the argument.",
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
