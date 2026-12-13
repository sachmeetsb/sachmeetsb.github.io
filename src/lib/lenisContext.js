import { createContext, useContext } from "react";

export const LenisContext = createContext(null);

/** Access the live Lenis instance (e.g. for nav scrollTo). May be null. */
export function useLenis() {
  return useContext(LenisContext);
}
