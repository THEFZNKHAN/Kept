/**
 * Which Trakt app (Client ID) Kept talks to. Pure, so it can be tested.
 *
 * Kept can ship one built-in Trakt app so new users connect with one click instead of creating their own app. The
 * Client ID is public (sign-in uses PKCE, and no client secret ships), but sign-in only works where the redirect URI
 * matches the one registered on that app: the URI is https://<extension id>.chromiumapp.org/trakt, so the built-in app
 * can sign in only on the install whose extension ID it was registered for. Everywhere else, the user pastes the
 * Client ID of their own app, as before. Public reads (ratings, related titles) need no redirect and work everywhere.
 *
 * A Client ID the user pasted always wins over the built-in one.
 */
import { cleanClientId } from "./trakt-auth.js";

export interface BuiltInTraktApp {
  /** The Client ID from the maintainer's Trakt app page. Empty means no built-in app. */
  clientId: string;
  /** The extension ID its redirect URI was registered for (fixed by the "key" in manifest.json). */
  extensionId: string;
}

/** Fill both in once the app is registered on developer.trakt.tv. Empty: every user brings their own app. */
export const BUILT_IN_TRAKT_APP: BuiltInTraktApp = {
  clientId: "",
  extensionId: "",
};

export interface TraktClient {
  clientId: string;
  /** "own": the user pasted it. "built-in": Kept's shared app. */
  source: "own" | "built-in";
  /** Sign-in can work with this Client ID on this install. */
  canSignIn: boolean;
}

/** An extension ID as Chrome makes them: 32 letters a to p. */
export function isExtensionId(value: unknown): value is string {
  return typeof value === "string" && /^[a-p]{32}$/.test(value);
}

/** The Client ID to use, or undefined when there is none at all (no own one and no usable built-in one). */
export function resolveTraktClient(own: unknown, extensionId: unknown, builtIn: BuiltInTraktApp = BUILT_IN_TRAKT_APP): TraktClient | undefined {
  const ownId = cleanClientId(own);
  if (ownId) return { clientId: ownId, source: "own", canSignIn: true };
  const builtInId = cleanClientId(builtIn.clientId);
  if (!builtInId) return undefined;
  const canSignIn = isExtensionId(builtIn.extensionId) && builtIn.extensionId === extensionId;
  return { clientId: builtInId, source: "built-in", canSignIn };
}
