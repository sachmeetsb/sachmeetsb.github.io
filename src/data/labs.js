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
      "Can a computer discover a better way to do a calculation? We search for formulas, check them and run the resulting code. Our next materials test asks whether one of these methods can simulate moving atoms with fewer force calculations.",
    sections: [
      {
        heading: "A language for searching mathematics",
        paragraphs: [
          "Odrzywołek showed how to construct elementary functions from the constant 1 and a single operation, eml(a, b) = exp(a) − Log(b). For example, eml(x, 1) gives exp(x). Writing a formula as a tree of these operations gives a search program something concrete to propose, compare and check.",
        ],
      },
      {
        heading: "Experiments 1–5 · Representing and finding formulas",
        facts: [
          ["1 · Represent an expression", "How can a model read a formula without losing its structure? We built a tree evaluator and an encoder that turns a tree into a vector of 256 numbers. The original tree remains available for checking the model’s answer."],
          ["2 · Catalogue small trees", "How many small formulas behave differently? We evaluated 3,873 trees in a bounded search. They formed 3,540 groups on the test inputs and reproduced 11 of 14 reference functions. Other inputs can distinguish formulas that agreed in this test."],
          ["3 · Give each tree an address", "Can another program reconstruct exactly what we tested? We stored 3,540 representatives with integer IDs that decode back into their trees. This makes a result reusable even when the formula has no familiar name."],
          ["4 · Reach deeper formulas", "Larger trees repeatedly contain the same smaller formulas. Reusing those calculations let the depth-six search distinguish 261,876 numerical classes and recover expressions including x − 1."],
          ["5 · Work backwards from values", "Given a function’s outputs, can we recover a formula that produces them? We recovered a known depth-four target. Tests also exposed where integer storage for the tree IDs overflows as formulas grow."],
        ],
      },
      {
        heading: "Experiments 6–10 · Learning to search",
        facts: [
          ["6 · Match two halves", "Searching separately for two subexpressions produced a 13-operation construction of x + 1 and eight-operation constructions for multiplication and division on their stated domains. Short formulas give later searches smaller pieces to reuse."],
          ["7 · Test whether shorter formulas exist", "Lean checked the 13-operation construction of x + 1. Our numerical search found no shorter tree within its evaluation limits. A general minimality proof would have to cover the cases those filters cannot decide."],
          ["8 · Find reusable rules", "Different-looking trees can agree on the same inputs. For trees with up to six internal nodes over 1, x and y, 6,809 candidate identities survived the filters. Rule selection retained 116 rules, or 66 when patterned rules were allowed. The domain of each rule matters when complex logarithms are involved."],
          ["9 · Generate larger expressions", "A model trained to propose trees can focus the search on promising candidates. On held-out size-ten targets, generation followed by reranking solved 58% within 100 candidates, compared with 45% for ranking the whole candidate pool at that cutoff."],
          ["10 · Compare ways to generate a tree", "Six model configurations had the same 300-candidate budget on 120 unseen size-seven targets. The strongest residual decoder solved 65%, compared with 14% for the baseline transformer. The comparison measures performance on this specific search task."],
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
          "Calculating the forces between atoms costs computing time at every step of a materials simulation. Can EML-5S reach the same physical time with fewer force calculations while preserving both energy and the arrangement of the liquid?",
          "We plan to simulate a liquid-argon model from the same starting states with EML-5S, Verlet and Suzuki-4. We will set tolerances for energy error and for the distribution of distances between atoms, then compare the methods that meet both. The proposed target is at least 20% fewer force calculations than the best qualifying baseline and less elapsed time on the same machine. The oscillator result motivated this benchmark. Results on liquid argon are still to come.",
        ],
      },
    ],
    links: [
      { label: "Paper introducing the EML operator", href: "https://arxiv.org/abs/2603.21852" },
      { label: "OpenMM integration methods", href: "https://docs.openmm.org/latest/userguide/theory/04_integrators.html" },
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
