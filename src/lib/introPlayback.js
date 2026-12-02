// The branded loader is a first-impression intro, not a page transition.
// Someone coming back from a Labs, product or privacy page (or reloading in
// the same tab) has already met the site, so they go straight to content.

const INTRO_SEEN_KEY = "kartar:intro-seen";

function cameFromThisSite(referrer, origin) {
  if (!referrer) return false;
  try {
    return new URL(referrer).origin === origin;
  } catch {
    return false;
  }
}

function hasSeenIntro(storage) {
  try {
    return storage?.getItem(INTRO_SEEN_KEY) === "1";
  } catch {
    // Storage can throw in privacy modes; treat it as a first visit.
    return false;
  }
}

/** Pure decision, so it can be tested without a browser. */
export function shouldPlayIntro({ referrer, origin, storage }) {
  return !cameFromThisSite(referrer, origin) && !hasSeenIntro(storage);
}

export function rememberIntroSeen(storage) {
  try {
    storage?.setItem(INTRO_SEEN_KEY, "1");
  } catch {
    // Not remembering only means the intro may play again; nothing breaks.
  }
}

let cachedDecision;

/**
 * Decided once per page load so the loader and the navbar logo agree, even
 * though the loader marks the intro as seen as soon as it starts.
 */
export function introPlaysOnThisLoad() {
  if (cachedDecision === undefined) {
    cachedDecision = shouldPlayIntro({
      referrer: document.referrer,
      origin: window.location.origin,
      storage: window.sessionStorage,
    });
  }
  return cachedDecision;
}
