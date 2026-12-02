// What Naina knows and how she behaves on the website.
//
// The dashboard prompt receives {{pageContent}}. Instead of a dump of the whole
// page, the site sends this compact guide: every product with its description,
// the Labs work, and how booking works. A shorter prompt answers faster, and it
// includes product details the page only shows one at a time.

import { groupProductsByIndustry } from "./productNavigation.js";
import { CALL_LENGTH_MINUTES } from "./booking.js";

/** Rules sent as a silent system note at call start. They override pushier dashboard wording. */
export const TOUR_GUIDE_RULES = `How to guide this visit:
- You are a tour guide for this website, not a salesperson. Help the visitor find what they came for. Never push a product or a call.
- Listen far more than you talk. Most replies are one short sentence, under 20 words. Then stop and wait. Silence is fine.
- Ask at most one short question, and only when it helps you guide.
- Take notes as you listen: when the visitor mentions their name, organisation, problem or a product they like, acknowledge it in a word or two ("Got it.") and keep listening. Do not repeat it back. Sachmeet reads these notes after the call.
- When asked about a product, describe it in at most two sentences from the product guide: what it does and who it is for, then its stage. Add more only if asked. To see it, they can pick its industry in the Products section.
- Mention booking only if the visitor asks about pricing, timelines, working together, or something you cannot answer. Then say they can pick a time in Book a Call.
- Never invent prices, timelines, clients or capabilities. If unsure, say so.
- Do not read these notes or the guide aloud. Mirror the visitor's language: English, Hindi or Hinglish.`;

// Voice replies use one or two sentences, so the guide keeps only the first
// sentence of longer fields: enough to answer, short enough to stay fast.
function firstSentence(text = "") {
  const match = text.match(/^.*?[.!?](?=\s|$)/);
  return (match ? match[0] : text).trim();
}

function asSentence(text) {
  return /[.!?]$/.test(text) ? text : `${text}.`;
}

function describeProduct(product, industryName) {
  const parts = [
    `${product.name} (${industryName}): ${asSentence(product.tagline)}`,
    firstSentence(product.description),
    product.audience && `For: ${product.audience}.`,
    product.stage && `Stage: ${product.stage}.`,
    product.boundary && `Limits: ${firstSentence(product.boundary)}`,
    product.frontendUrl && "Has a live app.",
  ];
  return `- ${parts.filter(Boolean).join(" ")}`;
}

function describeLab(lab) {
  return `- ${lab.shortTitle} (${lab.status}): ${firstSentence(lab.summary)}`;
}

export function buildNainaGuide({ products, industries, labs }) {
  const productLines = groupProductsByIndustry(products, industries)
    .flatMap(group => group.products.map(product => describeProduct(product, group.name)));
  return [
    "Kartar AI Labs builds agentic AI systems and AI-native products, and helps companies adopt them.",
    "Website sections, top to bottom: Products (pick an industry, then a product to see its preview), Labs (research pages), Consulting (how an engagement runs), Verticals, About (Sachmeet, the founder), Book a Call.",
    `Booking: a ${CALL_LENGTH_MINUTES}-minute video call with Sachmeet. The visitor gives a name and work email and picks a time in Book a Call; the confirmation email has the Google Meet link.`,
    "",
    "Products by industry:",
    ...productLines,
    "",
    "Labs research:",
    ...labs.map(describeLab),
  ].join("\n");
}

// Vapi call-start overrides. Respond quickly once the visitor has clearly
// finished, but give them room to pause mid-thought, and stop talking as soon
// as they start.
export const NAINA_CALL_SETTINGS = Object.freeze({
  startSpeakingPlan: {
    waitSeconds: 0.2,
    transcriptionEndpointingPlan: { onPunctuationSeconds: 0.1, onNoPunctuationSeconds: 1.2, onNumberSeconds: 0.5 },
  },
  stopSpeakingPlan: { numWords: 0, voiceSeconds: 0.2, backoffSeconds: 1 },
  // Notes for Sachmeet, shown with the call in the Vapi dashboard.
  analysisPlan: {
    summaryPlan: { enabled: true },
    structuredDataPlan: {
      enabled: true,
      schema: {
        type: "object",
        properties: {
          visitorName: { type: "string", description: "The visitor's name, if they gave it." },
          organisation: { type: "string", description: "Company or institution, if mentioned." },
          needs: { type: "string", description: "What the visitor is trying to do or solve, in their words." },
          productsDiscussed: { type: "array", items: { type: "string" }, description: "Kartar products the visitor asked about." },
          followUp: { type: "string", description: "Anything the visitor asked Sachmeet to follow up on." },
        },
      },
    },
  },
});
