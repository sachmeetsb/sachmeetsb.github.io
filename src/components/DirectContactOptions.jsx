import React from "react";
import { FaWhatsapp } from "react-icons/fa";
import { HiMail } from "react-icons/hi";
import { CONTACT_EMAIL } from "./EmailContact";

// wa.me needs the number in international format with no "+", spaces or dashes.
const WHATSAPP_NUMBER = "919009787867";
const WHATSAPP_GREETING = "Hi Sachmeet, I found you through the Kartar.ai website.";
const WHATSAPP_CHAT_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_GREETING)}`;

const buttonClassName =
  "inline-flex min-h-11 items-center justify-center gap-2.5 rounded-pill border border-white/25 bg-white/[0.06] px-6 py-3 font-display text-[16px] font-semibold text-white transition-colors hover:border-white/60 hover:bg-white/[0.12]";

export default function DirectContactOptions() {
  return (
    <div className="mt-10 border-t border-white/15 pt-8">
      <p className="mb-4 text-[15px] font-medium text-white/75">Not looking for a meeting immediately?</p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <a href={WHATSAPP_CHAT_URL} target="_blank" rel="noopener noreferrer" className={buttonClassName}>
          <FaWhatsapp aria-hidden="true" className="text-[20px] text-[#25D366]" />
          Chat on WhatsApp
        </a>
        <a href={`mailto:${CONTACT_EMAIL}`} className={buttonClassName}>
          <HiMail aria-hidden="true" className="text-[20px] text-saffron-core" />
          Email the founder
        </a>
      </div>
    </div>
  );
}
