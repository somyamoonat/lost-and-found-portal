import { useEffect, useState } from "react";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import { collegeConfig } from "./config/college";
import { isMockMode, supabase } from "./lib/supabase";

export interface User {
  id: string;
  email: string;
  name: string;
  role?: "student" | "admin";
}

interface AuthState {
  user: User | null;
  loading: boolean;
}

const listeners = new Set<(state: AuthState) => void>();
let state: AuthState = { user: null, loading: Boolean(supabase) };
let initialized = false;
let profileRequest = 0;

const publish = (nextState: AuthState) => {
  state = nextState;
  listeners.forEach((listener) => listener(state));
};

const fallbackName = (email: string) => {
  const handle = email.split("@")[0] || "University user";
  return handle
    .replace(/[._-]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
};

const mapAuthUser = (authUser: SupabaseUser): User => {
  const email = authUser.email || "";
  const metadataName = authUser.user_metadata?.full_name || authUser.user_metadata?.name;
  return {
    id: authUser.id,
    email,
    name: typeof metadataName === "string" && metadataName.trim() ? metadataName : fallbackName(email),
  };
};

/** Load non-authoritative display/profile data. Authorization remains enforced by RLS. */
const loadProfile = async (authUser: SupabaseUser) => {
  if (!supabase) return;
  const requestId = ++profileRequest;

  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("name, role")
      .eq("id", authUser.id)
      .maybeSingle();

    if (error) throw error;
    if (requestId !== profileRequest || state.user?.id !== authUser.id) return;

    publish({
      loading: false,
      user: data
        ? {
            ...state.user,
            name: data.name || state.user.name,
            role: data.role === "admin" ? "admin" : "student",
          }
        : state.user,
    });
  } catch (error) {
    // The auth session is still valid if the optional profile lookup fails.
    console.warn("Could not load the signed-in user's profile:", error);
    if (requestId === profileRequest && state.user?.id === authUser.id) {
      publish({ ...state, loading: false });
    }
  }
};

const applySessionUser = (authUser: SupabaseUser | null) => {
  profileRequest += 1;
  if (!authUser) {
    publish({ user: null, loading: false });
    return;
  }

  publish({ user: mapAuthUser(authUser), loading: true });
  // Avoid making another Supabase request inside onAuthStateChange's callback.
  window.setTimeout(() => void loadProfile(authUser), 0);
};

const initialize = () => {
  if (initialized) return;
  initialized = true;

  if (!supabase) {
    publish({ user: null, loading: false });
    return;
  }

  supabase.auth.onAuthStateChange((_event, session) => {
    applySessionUser(session?.user ?? null);
  });

  void supabase.auth.getSession().then(({ data: sessionData, error }) => {
    if (error) throw error;
    // The auth listener may already have delivered a newer session.
    if (state.loading || !state.user) {
      applySessionUser(sessionData.session?.user ?? null);
    }
  }).catch((error) => {
    console.error("Could not restore the Supabase session:", error);
    publish({ user: null, loading: false });
  });
};

/**
 * Supabase Auth-backed identity. Mock data mode deliberately does not simulate
 * sign-in: a demo session must never be mistaken for a verified identity.
 */
export const auth = {
  isConfigured(): boolean {
    return Boolean(supabase) && !isMockMode;
  },

  getState(): AuthState {
    return state;
  },

  subscribe(listener: (nextState: AuthState) => void): () => void {
    listeners.add(listener);
    listener(state);
    initialize();
    return () => {
      listeners.delete(listener);
    };
  },

  async signIn(email: string, password: string): Promise<{ success: boolean; user?: User; error?: string }> {
    if (!supabase || isMockMode) {
      return {
        success: false,
        error: "Authentication is not configured. Add valid Supabase credentials and set VITE_USE_MOCK=false.",
      };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (error) return { success: false, error: error.message };
    if (!data.user) return { success: false, error: "Supabase did not return an authenticated user." };

    applySessionUser(data.user);
    return { success: true, user: mapAuthUser(data.user) };
  },

  async signUp(
    name: string,
    email: string,
    password: string
  ): Promise<{ success: boolean; user?: User; needsConfirmation?: boolean; error?: string }> {
    if (!supabase || isMockMode) {
      return {
        success: false,
        error: "Registration is not configured. Add valid Supabase credentials and set VITE_USE_MOCK=false.",
      };
    }

    const trimmedEmail = email.trim().toLowerCase();
    const acceptedDomains = getAcceptedCollegeDomains();
    if (!acceptedDomains.some((d) => trimmedEmail.endsWith(`@${d}`))) {
      return {
        success: false,
        error: `Please use your institutional email ending with @${acceptedDomains.join(" or @")}.`,
      };
    }

    const { data, error } = await supabase.auth.signUp({
      email: trimmedEmail,
      password,
      options: {
        data: { name: name.trim() },
        emailRedirectTo: `${window.location.origin}/sign-in`,
      },
    });

    if (error) return { success: false, error: error.message };
    if (!data.user) return { success: false, error: "Supabase did not create an account." };

    if (data.session) {
      applySessionUser(data.user);
      return { success: true, user: mapAuthUser(data.user) };
    }

    return { success: true, needsConfirmation: true };
  },

  async resendConfirmation(email: string): Promise<{ success: boolean; error?: string }> {
    if (!supabase || isMockMode) {
      return { success: false, error: "Authentication is not configured." };
    }

    const { error } = await supabase.auth.resend({
      type: "signup",
      email: email.trim().toLowerCase(),
      options: {
        emailRedirectTo: `${window.location.origin}/sign-in`,
      },
    });

    if (error) return { success: false, error: error.message };
    return { success: true };
  },

  async signInWithGoogleIdToken(
    idToken: string,
    nonce: string
  ): Promise<{ success: boolean; user?: User; error?: string }> {
    if (!supabase || isMockMode) {
      return {
        success: false,
        error: "Google sign-in is not configured. Add valid Supabase credentials and set VITE_USE_MOCK=false.",
      };
    }

    // Check institutional domain client-side first so users see a clear message instead of
    // Supabase's generic "Database error saving new user" when a personal Gmail is selected.
    try {
      const payloadPart = idToken.split(".")[1];
      if (payloadPart) {
        const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
        const parsed = JSON.parse(atob(base64)) as { email?: string };
        const googleEmail = parsed.email?.trim().toLowerCase();
        const acceptedDomains = getAcceptedCollegeDomains();
        if (googleEmail && !acceptedDomains.some((d) => googleEmail.endsWith(`@${d}`))) {
          return {
            success: false,
            error: `Please select your campus Google account (@${acceptedDomains.join(" or @")}). Personal accounts like ${googleEmail} are not permitted.`,
          };
        }
      }
    } catch {
      // Ignore JWT decode issues and let Supabase validate the token directly.
    }

    const { data, error } = await supabase.auth.signInWithIdToken({
      provider: "google",
      token: idToken,
      nonce,
    });

    if (error) {
      const msg = error.message.includes("Database error saving new user")
        ? `Only official @${getAcceptedCollegeDomains().join(", @")} accounts can register.`
        : error.message;
      return { success: false, error: msg };
    }
    if (!data.user) return { success: false, error: "Supabase did not return an authenticated user." };

    applySessionUser(data.user);
    return { success: true, user: mapAuthUser(data.user) };
  },

  async signInWithGoogle(redirectPath = "/my-reports"): Promise<{ success: boolean; error?: string }> {
    if (!supabase || isMockMode) {
      return {
        success: false,
        error: "Google sign-in is not configured. Add valid Supabase credentials and set VITE_USE_MOCK=false.",
      };
    }

    const safeRedirect = redirectPath.startsWith("/") ? redirectPath : "/my-reports";
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}${safeRedirect}`,
        queryParams: {
          prompt: "select_account",
        },
      },
    });

    if (error) return { success: false, error: error.message };
    return { success: true };
  },

  async signOut(): Promise<void> {
    if (!supabase || isMockMode) {
      applySessionUser(null);
      return;
    }

    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    applySessionUser(null);
  },
};

export const getCollegeDomain = (): string => {
  return collegeConfig.institution.emailDomain.toLowerCase();
};

export const getAcceptedCollegeDomains = (): string[] => {
  return collegeConfig.institution.acceptedEmailDomains.map((d) => d.toLowerCase());
};

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>(() => auth.getState());

  useEffect(() => auth.subscribe(setAuthState), []);

  return {
    user: authState.user,
    isAuthenticated: !!authState.user,
    isLoading: authState.loading,
    signIn: auth.signIn,
    signInWithGoogle: auth.signInWithGoogle,
    signOut: auth.signOut,
  };
}
