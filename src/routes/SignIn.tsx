import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence, animate, useMotionValue } from "motion/react";
import {
  Lock,
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Mail,
  User as UserIcon,
  CheckCircle2,
  MapPin,
} from "lucide-react";
import { collegeConfig } from "@/config/college";
import { auth, useAuth, getCollegeDomain, getAcceptedCollegeDomains } from "@/auth";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/motion/Toast";
import { InteractiveGridBg } from "@/motion/InteractiveGridBg";
import { durations, easings } from "@/motion/tokens";
import { cn } from "@/lib/utils";

/**
 * Generates an organic multi-harmonic liquid SVG wave path matching the
 * curtain-swap transition between Login (showcase left, form right) and
 * Register (form left, showcase right).
 *
 * wavePos: 0 = white showcase occupies left 50%
 *          1 = white showcase occupies right 50%
 * bulge:   0..1..0 intensity of the organic wave curve mid-sweep
 */
function buildWavePath(wavePos: number, bulge: number): string {
  const steps = 48;
  const leftBase = Math.max(0, (wavePos - 0.32) / 0.68) * 50;
  const rightBase = 50 + Math.min(1, wavePos / 0.68) * 50;

  const leftPts: string[] = [];
  const rightPts: string[] = [];

  for (let i = 0; i <= steps; i++) {
    const y = (i / steps) * 100;
    const ny = i / steps;

    // Subtle resting organic curve + dramatic mid-sweep multi-sine wave
    const restCurve = Math.sin(ny * Math.PI * 2 + 0.5) * 2.2;
    const dynamicWave =
      bulge *
      (Math.sin(ny * Math.PI * 2.4 + wavePos * 5.2) * 9.5 +
        Math.sin(ny * Math.PI * 4.5 - wavePos * 3.8) * 4.2);

    const lx =
      wavePos < 0.02
        ? 0
        : Math.max(0, Math.min(100, leftBase + (wavePos > 0.05 ? restCurve + dynamicWave : 0)));
    const rx =
      wavePos > 0.98
        ? 100
        : Math.max(0, Math.min(100, rightBase + (wavePos < 0.95 ? restCurve + dynamicWave : 0)));

    leftPts.push(`${lx.toFixed(2)},${y.toFixed(2)}`);
    rightPts.unshift(`${rx.toFixed(2)},${y.toFixed(2)}`);
  }

  return `M ${leftPts.join(" L ")} L ${rightPts.join(" L ")} Z`;
}

export const SignIn: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const { user, isAuthenticated, isLoading: isAuthLoading, signOut } = useAuth();
  const pageRef = useRef<HTMLDivElement>(null);

  const redirectPath = searchParams.get("redirect") || "/my-reports";
  const collegeDomain = getCollegeDomain();
  const authConfigured = auth.isConfigured();
  const acceptedDomains = getAcceptedCollegeDomains();

  // "login" (showcase left, form right) vs "register" (form left, showcase right)
  const [mode, setMode] = useState<"login" | "register">("login");
  const wavePathRef = useRef<SVGPathElement>(null);
  const waveProgress = useMotionValue(0);

  // Form fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string }>({});
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Drive the organic wave SVG path via direct DOM ref (0 React re-renders -> silky 60fps)
  useEffect(() => {
    const target = mode === "register" ? 1 : 0;
    const controls = animate(waveProgress, target, {
      duration: 1.15,
      ease: [0.42, 0, 0.2, 1],
      onUpdate: (latest) => {
        const bulge = Math.sin(latest * Math.PI);
        if (wavePathRef.current) {
          wavePathRef.current.setAttribute("d", buildWavePath(latest, bulge));
        }
      },
    });
    return () => controls.stop();
  }, [mode, waveProgress]);

  const switchMode = (nextMode: "login" | "register") => {
    if (nextMode === mode) return;
    setErrors({});
    setInfoMessage(null);
    setMode(nextMode);
  };

  const validate = () => {
    const errs: { name?: string; email?: string; password?: string } = {};
    const trimmedEmail = email.trim().toLowerCase();

    if (mode === "register" && !name.trim()) {
      errs.name = "Full name is required.";
    }

    if (!trimmedEmail) {
      errs.email = "Campus email is required.";
    } else if (!acceptedDomains.some((d) => trimmedEmail.endsWith(`@${d}`))) {
      errs.email = `Use your institutional email ending with @${acceptedDomains.join(" or @")}.`;
    }

    if (!password) {
      errs.password = "Password is required.";
    } else if (password.length < 6) {
      errs.password = "Password must be at least 6 characters.";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleDomainAppend = (domain: string) => {
    const trimmed = email.trim();
    const localPart = trimmed.includes("@") ? trimmed.split("@")[0] : trimmed;
    setEmail(`${localPart || "student"}@${domain}`);
    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInfoMessage(null);
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      if (mode === "login") {
        const res = await auth.signIn(email, password);
        if (!res.success) {
          setErrors((prev) => ({ ...prev, email: res.error || "Authentication failed." }));
          return;
        }
        showToast({
          title: "Signed in",
          description: `Signed in as ${res.user?.name || res.user?.email}.`,
        });
        navigate(redirectPath);
      } else {
        const res = await auth.signUp(name, email, password);
        if (!res.success) {
          setErrors((prev) => ({ ...prev, email: res.error || "Registration failed." }));
          return;
        }
        if (res.needsConfirmation) {
          setInfoMessage(
            "Verification email sent. Check your Bosscoder inbox to activate your account, then sign in."
          );
          switchMode("login");
          return;
        }
        showToast({
          title: "Account created",
          description: `Welcome, ${res.user?.name || res.user?.email}.`,
        });
        navigate(redirectPath);
      }
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        email: error instanceof Error ? error.message : "An unexpected network error occurred.",
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const isLogin = mode === "login";

  return (
    <div
      ref={pageRef}
      className="relative overflow-hidden bg-paper min-h-[calc(100vh-68px)] py-10 sm:py-14 flex items-center"
    >
      <InteractiveGridBg containerRef={pageRef} />

      <div className="relative z-10 w-full max-w-[1060px] mx-auto px-4 sm:px-6 lg:px-8">
        {isAuthLoading ? (
          <div
            role="status"
            className="bg-surface border border-line rounded-[12px] p-10 text-center text-[14px] text-ink-muted shadow-elevated"
          >
            Restoring your session…
          </div>
        ) : isAuthenticated && user ? (
          /* Signed-in Card */
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: durations.step, ease: easings.out }}
            className="max-w-[540px] mx-auto bg-surface border border-line rounded-[12px] p-8 shadow-elevated space-y-6"
          >
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-green-tint text-campus-green font-semibold flex items-center justify-center shrink-0 border border-campus-green/25">
                {user.name.charAt(0) || "U"}
              </div>
              <div className="space-y-0.5 min-w-0">
                <div className="font-semibold text-ink text-[16px] truncate">{user.name}</div>
                <div className="text-[13px] text-ink-muted truncate">{user.email}</div>
                <div className="inline-flex items-center gap-1.5 text-[12px] text-campus-green font-medium pt-1">
                  <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>
                    Verified account{user.role === "admin" ? " · Campus administrator" : ""}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-line">
              <Button
                variant="primary"
                onClick={() => navigate(redirectPath)}
                rightIcon={<ArrowRight className="w-4 h-4" strokeWidth={1.5} />}
              >
                Continue to reports
              </Button>
              <Button
                variant="secondary"
                onClick={() =>
                  void signOut().catch((error) => console.error("Supabase sign-out failed:", error))
                }
              >
                Sign out
              </Button>
            </div>
          </motion.div>
        ) : (
          /* =================================================================
             UNIFIED LIQUID-WAVE SPLIT AUTH CARD (Inspired by Login Form Animation)
             ================================================================= */
          <div className="relative bg-[#141413] rounded-[16px] border border-line shadow-elevated overflow-hidden min-h-[590px] grid grid-cols-1 md:grid-cols-2">
            {/* Desktop Organic Liquid-Wave Curtain Overlay (updated via ref for 60fps) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="hidden md:block pointer-events-none absolute inset-0 w-full h-full z-10"
            >
              <path ref={wavePathRef} d={buildWavePath(0, 0)} fill="#FFFFFF" />
            </svg>

            {/* LIGHT CAMPUS SHOWCASE PANEL */}
            <div
              className={cn(
                "relative z-20 flex flex-col justify-between p-7 sm:p-10 bg-surface md:bg-transparent text-ink",
                isLogin ? "md:order-1" : "md:order-2"
              )}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`showcase-${mode}`}
                  initial={{ opacity: 0, x: isLogin ? -14 : 14 }}
                  animate={{
                    opacity: 1,
                    x: 0,
                    transition: { duration: 0.45, ease: easings.out, delay: 0.38 },
                  }}
                  exit={{
                    opacity: 0,
                    x: isLogin ? -10 : 10,
                    transition: { duration: 0.22, ease: easings.out },
                  }}
                  className="flex flex-col justify-between h-full space-y-6"
                >
                  {/* Top BST Badge */}
                  <div className="flex items-center justify-between">
                    <img
                      src="/bst-logo.svg"
                      alt={collegeConfig.institution.name}
                      className="h-6 w-auto object-contain"
                    />
                    <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted bg-paper px-2.5 py-1 rounded-full border border-line">
                      Tower C · Desk
                    </span>
                  </div>

                  {/* Campus Visual Frame */}
                  <div className="space-y-4">
                    <div className="relative aspect-[16/10] rounded-[10px] overflow-hidden border border-line bg-paper">
                      <img
                        src="/bst-campus.jpg"
                        alt="Bosscoder School of Technology Campus"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <h2 className="font-display text-[32px] leading-[0.95] text-ink uppercase">
                        {isLogin ? "Campus custody portal" : "Join the campus registry"}
                      </h2>
                      <p className="text-[13px] text-ink-muted leading-relaxed">
                        {isLogin
                          ? "Track your lost property reports, submit ownership verification, and collect verified items at Tower C."
                          : "Create your verified student or staff account using your official Bosscoder email address."}
                      </p>
                    </div>
                  </div>

                  {/* Bottom Address Caption */}
                  <div className="pt-4 border-t border-line flex items-center gap-2 text-[12px] text-ink-muted">
                    <MapPin className="w-3.5 h-3.5 text-campus-green shrink-0" strokeWidth={1.5} />
                    <span className="truncate">
                      {collegeConfig.contact.deskLocation} · {collegeConfig.institution.campus}
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* DARK AUTH FORM PANEL */}
            <div
              className={cn(
                "relative z-20 flex flex-col justify-center p-7 sm:p-10 bg-[#141413] md:bg-transparent text-white",
                isLogin ? "md:order-2" : "md:order-1"
              )}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`form-${mode}`}
                  initial={{ opacity: 0, x: isLogin ? 14 : -14 }}
                  animate={{
                    opacity: 1,
                    x: 0,
                    transition: { duration: 0.45, ease: easings.out, delay: 0.38 },
                  }}
                  exit={{
                    opacity: 0,
                    x: isLogin ? 10 : -10,
                    transition: { duration: 0.22, ease: easings.out },
                  }}
                  className="space-y-6"
                >
                  <div className="space-y-1">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#1371FF] block">
                      {isLogin ? "Identity Access" : "New Account"}
                    </span>
                    <h1 className="font-display text-[40px] sm:text-[46px] leading-[0.95] text-white uppercase">
                      {isLogin ? "Login" : "Register"}
                    </h1>
                  </div>

                  {!authConfigured && (
                    <div
                      role="status"
                      className="bg-[#1E1E1C] border border-[#33322E] rounded-[6px] px-3.5 py-2.5 text-[12px] text-[#C8C4BC] leading-relaxed"
                    >
                      Supabase env vars are not configured on this host yet. Set{" "}
                      <code className="font-mono text-white">VITE_SUPABASE_URL</code>,{" "}
                      <code className="font-mono text-white">VITE_SUPABASE_ANON_KEY</code>, and{" "}
                      <code className="font-mono text-white">VITE_USE_MOCK=false</code>.
                    </div>
                  )}

                  {infoMessage && (
                    <div
                      role="status"
                      className="bg-[#1371FF]/15 border border-[#1371FF]/40 rounded-[6px] px-3.5 py-2.5 text-[12px] text-[#CBE0FF] leading-relaxed"
                    >
                      {infoMessage}
                    </div>
                  )}

                  <form onSubmit={handleSubmit} data-testid="signin-form" className="space-y-4">
                    {/* Name (Register only) */}
                    {mode === "register" && (
                      <div className="space-y-1.5">
                        <label
                          htmlFor="register-name"
                          className="block text-[12px] font-medium text-[#D6D3CB]"
                        >
                          Full name
                        </label>
                        <div
                          className={cn(
                            "flex items-center h-11 px-3.5 rounded-full bg-[#1C1C1A] border transition-colors",
                            errors.name
                              ? "border-brick"
                              : "border-[#2F2E2A] focus-within:border-[#1371FF]"
                          )}
                        >
                          <UserIcon
                            className="w-4 h-4 text-[#8E8A81] shrink-0 mr-2.5"
                            strokeWidth={1.5}
                          />
                          <input
                            id="register-name"
                            type="text"
                            autoComplete="name"
                            placeholder="Enter your full name"
                            value={name}
                            onChange={(e) => {
                              setName(e.target.value);
                              if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                            }}
                            className="w-full h-full text-[13px] text-white placeholder:text-[#78746C] bg-transparent outline-none focus-visible:outline-none"
                          />
                        </div>
                        {errors.name && (
                          <p className="flex items-center gap-1.5 text-[12px] text-[#FF7B47] pl-1">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>{errors.name}</span>
                          </p>
                        )}
                      </div>
                    )}

                    {/* Campus Email */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="signin-email"
                        className="block text-[12px] font-medium text-[#D6D3CB]"
                      >
                        Campus email
                      </label>
                      <div
                        className={cn(
                          "flex items-center h-11 px-3.5 rounded-full bg-[#1C1C1A] border transition-colors",
                          errors.email
                            ? "border-brick"
                            : "border-[#2F2E2A] focus-within:border-[#1371FF]"
                        )}
                      >
                        <Mail className="w-4 h-4 text-[#8E8A81] shrink-0 mr-2.5" strokeWidth={1.5} />
                        <input
                          id="signin-email"
                          autoComplete="username"
                          required
                          type="email"
                          data-testid="signin-email-input"
                          placeholder={`student@${collegeDomain}`}
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                          }}
                          className="w-full h-full text-[13px] text-white placeholder:text-[#78746C] bg-transparent outline-none focus-visible:outline-none"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5 pl-1">
                        {acceptedDomains.map((domain) => (
                          <button
                            key={domain}
                            type="button"
                            onClick={() => handleDomainAppend(domain)}
                            className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-[#1E1E1C] border border-[#2F2E2A] text-[#A8A49B] hover:text-white hover:border-[#1371FF] transition-colors cursor-pointer"
                          >
                            @{domain}
                          </button>
                        ))}
                      </div>

                      <AnimatePresence>
                        {errors.email && (
                          <motion.div
                            data-testid="signin-email-error"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: durations.uiExit }}
                            className="flex items-center gap-1.5 text-[12px] text-[#FF7B47] pl-1"
                          >
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>{errors.email}</span>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Password */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="signin-password"
                        className="block text-[12px] font-medium text-[#D6D3CB]"
                      >
                        Password
                      </label>
                      <div
                        className={cn(
                          "flex items-center h-11 px-3.5 rounded-full bg-[#1C1C1A] border transition-colors",
                          errors.password
                            ? "border-brick"
                            : "border-[#2F2E2A] focus-within:border-[#1371FF]"
                        )}
                      >
                        <Lock className="w-4 h-4 text-[#8E8A81] shrink-0 mr-2.5" strokeWidth={1.5} />
                        <input
                          id="signin-password"
                          autoComplete={isLogin ? "current-password" : "new-password"}
                          required
                          type={showPassword ? "text" : "password"}
                          data-testid="signin-password-input"
                          placeholder="Enter your password"
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
                          }}
                          className="w-full h-full text-[13px] text-white placeholder:text-[#78746C] bg-transparent outline-none focus-visible:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          className="p-1 text-[#8E8A81] hover:text-white transition-colors cursor-pointer shrink-0"
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                          ) : (
                            <Eye className="w-4 h-4" strokeWidth={1.5} />
                          )}
                        </button>
                      </div>

                      <AnimatePresence>
                        {errors.password && (
                          <motion.div
                            data-testid="signin-password-error"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: durations.uiExit }}
                            className="flex items-center gap-1.5 text-[12px] text-[#FF7B47] pl-1"
                          >
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>{errors.password}</span>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Submit CTA */}
                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        data-testid="signin-submit-btn"
                        className="w-full h-11 rounded-full bg-white text-[#141413] text-[13px] font-semibold hover:bg-[#1371FF] hover:text-white transition-colors cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        <span>
                          {isSubmitting
                            ? isLogin
                              ? "Signing in..."
                              : "Creating account..."
                            : isLogin
                            ? "Login"
                            : "Create account"}
                        </span>
                        <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  </form>

                  {/* Mode Switcher */}
                  <div className="pt-2 text-center text-[12px] text-[#9A968E]">
                    {isLogin ? (
                      <>
                        Don&apos;t have an account?{" "}
                        <button
                          type="button"
                          data-testid="switch-to-register"
                          onClick={() => switchMode("register")}
                          className="text-white font-semibold hover:text-[#1371FF] underline underline-offset-4 transition-colors cursor-pointer"
                        >
                          Create account
                        </button>
                      </>
                    ) : (
                      <>
                        Already have an account?{" "}
                        <button
                          type="button"
                          data-testid="switch-to-login"
                          onClick={() => switchMode("login")}
                          className="text-white font-semibold hover:text-[#1371FF] underline underline-offset-4 transition-colors cursor-pointer"
                        >
                          Sign in
                        </button>
                      </>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
