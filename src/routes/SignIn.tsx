import React, { useState, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  Lock,
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Mail,
  MapPin,
  CheckCircle2,
} from "lucide-react";
import { collegeConfig } from "@/config/college";
import { auth, useAuth, getCollegeDomain, getAcceptedCollegeDomains } from "@/auth";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/motion/Toast";
import { InteractiveGridBg } from "@/motion/InteractiveGridBg";
import { durations, easings, transitions } from "@/motion/tokens";
import { cn } from "@/lib/utils";

const accessBenefits = [
  {
    num: "01",
    title: "Live status timeline",
    desc: "Follow every report from intake logging through verification and desk release.",
  },
  {
    num: "02",
    title: "Verified ownership claims",
    desc: "Submit private identifying details and proof directly to Student Services.",
  },
  {
    num: "03",
    title: "Instant match alerts",
    desc: "Receive notifications the moment matching property is handed in at Tower C.",
  },
  {
    num: "04",
    title: "Digital custody pass",
    desc: "Present your LF reference pass with your BST ID for fast counter pickup.",
  },
];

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

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const errs: { email?: string; password?: string } = {};
    const trimmed = email.trim().toLowerCase();

    if (!trimmed) {
      errs.email = "Campus email is required.";
    } else if (!acceptedDomains.some((d) => trimmed.endsWith(`@${d}`))) {
      errs.email = `Please use your institutional email ending with @${acceptedDomains.join(" or @")}.`;
    }

    if (!password) {
      errs.password = "Password is required.";
    } else if (password.length < 4) {
      errs.password = "Password must be at least 4 characters.";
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

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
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
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        email: error instanceof Error ? error.message : "An unexpected network error occurred.",
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      ref={pageRef}
      className="relative overflow-hidden bg-paper min-h-[calc(100vh-68px)] py-12 sm:py-16"
    >
      <InteractiveGridBg containerRef={pageRef} />

      <div className="relative z-10 max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Top Editorial Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-8 mb-8 border-b border-line font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
          <span className="inline-flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-campus-green" />
            {collegeConfig.institution.shortName} Lost & Found / Identity Access
          </span>
          <span>{collegeConfig.institution.campus}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left 6 Columns: Crisp Gallery Sign-In Card */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: durations.step, ease: easings.out }}
            className="lg:col-span-6 bg-surface border border-line rounded-[8px] p-6 sm:p-9 shadow-elevated flex flex-col justify-between space-y-6"
          >
            <div className="space-y-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-campus-green block">
                Student & Staff Portal
              </span>
              <h1 className="font-display text-[40px] sm:text-[48px] leading-[0.94] text-ink uppercase">
                Campus sign in
              </h1>
              <p className="text-[14px] text-ink-muted leading-relaxed">
                Sign in with your Bosscoder campus email and password to manage reports and claims.
              </p>
            </div>

            {!authConfigured && (
              <div
                role="status"
                className="bg-paper border border-line rounded-[6px] px-4 py-3 text-[13px] text-ink-muted leading-relaxed"
              >
                <span className="font-semibold text-ink">Supabase not connected:</span>{" "}
                Configure <code className="font-mono text-[12px] text-ink">VITE_SUPABASE_URL</code>,{" "}
                <code className="font-mono text-[12px] text-ink">VITE_SUPABASE_ANON_KEY</code>, and{" "}
                <code className="font-mono text-[12px] text-ink">VITE_USE_MOCK=false</code> to enable live sign-in.
              </div>
            )}

            {isAuthLoading ? (
              <div
                role="status"
                className="bg-paper border border-line rounded-[6px] p-6 text-[14px] text-ink-muted"
              >
                Restoring your session…
              </div>
            ) : isAuthenticated && user ? (
              /* Already signed in state */
              <div className="bg-paper border border-line rounded-[6px] p-6 space-y-5">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-green-tint text-campus-green font-semibold flex items-center justify-center shrink-0 border border-campus-green/25">
                    {user.name.charAt(0) || "U"}
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <div className="font-semibold text-ink text-[15px] truncate">{user.name}</div>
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
                      void signOut().catch((error) =>
                        console.error("Supabase sign-out failed:", error)
                      )
                    }
                  >
                    Sign out
                  </Button>
                </div>
              </div>
            ) : (
              /* Sign in form */
              <form
                onSubmit={handleSignIn}
                data-testid="signin-form"
                className="space-y-5"
              >
                {/* Campus Email */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="signin-email"
                    className="block text-[13px] font-medium text-ink select-none"
                  >
                    Campus email address <span className="text-brick">*</span>
                  </label>
                  <div
                    className={cn(
                      "flex items-center h-11 px-3.5 bg-paper rounded-[4px] border transition-colors",
                      errors.email
                        ? "border-brick bg-surface"
                        : "border-line focus-within:border-ink focus-within:bg-surface"
                    )}
                  >
                    <Mail className="w-4 h-4 text-ink-muted shrink-0 mr-2.5" strokeWidth={1.5} />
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
                        if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      className="w-full h-full text-[14px] text-ink placeholder:text-ink-muted/60 bg-transparent outline-none focus-visible:outline-none"
                    />
                  </div>

                  {/* Quick domain helper pills */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[11px] text-ink-muted mr-1">Accepted:</span>
                    {acceptedDomains.map((domain) => (
                      <button
                        key={domain}
                        type="button"
                        onClick={() => handleDomainAppend(domain)}
                        className="font-mono text-[11px] px-2 py-0.5 rounded-[4px] bg-paper border border-line text-ink-muted hover:text-ink hover:border-ink/40 transition-colors cursor-pointer"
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
                        className="flex items-center gap-1.5 text-[12px] text-brick pt-1"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{errors.email}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Portal Password */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="signin-password"
                    className="block text-[13px] font-medium text-ink select-none"
                  >
                    Portal password <span className="text-brick">*</span>
                  </label>
                  <div
                    className={cn(
                      "flex items-center h-11 px-3.5 bg-paper rounded-[4px] border transition-colors",
                      errors.password
                        ? "border-brick bg-surface"
                        : "border-line focus-within:border-ink focus-within:bg-surface"
                    )}
                  >
                    <Lock className="w-4 h-4 text-ink-muted shrink-0 mr-2.5" strokeWidth={1.5} />
                    <input
                      id="signin-password"
                      autoComplete="current-password"
                      required
                      type={showPassword ? "text" : "password"}
                      data-testid="signin-password-input"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                      }}
                      className="w-full h-full text-[14px] text-ink placeholder:text-ink-muted/60 bg-transparent outline-none focus-visible:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="p-1 text-ink-muted hover:text-ink transition-colors cursor-pointer shrink-0"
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
                        className="flex items-center gap-1.5 text-[12px] text-brick pt-1"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{errors.password}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                  <Button
                    type="submit"
                    data-testid="signin-submit-btn"
                    variant="primary"
                    size="lg"
                    className="w-full justify-center"
                    isLoading={isSubmitting}
                    rightIcon={<ArrowRight className="w-4 h-4" strokeWidth={1.5} />}
                  >
                    Sign in to portal
                  </Button>
                </div>
              </form>
            )}
          </motion.div>

          {/* Right 6 Columns: Dark Architectural Identity & Benefits Panel */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: durations.step, ease: easings.out, delay: 0.08 }}
            className="lg:col-span-6 bg-[#141413] text-[#F5F3EE] rounded-[8px] p-6 sm:p-9 flex flex-col justify-between space-y-8"
          >
            <div className="space-y-6">
              <div className="space-y-2 pb-5 border-b border-[#2A2926]">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#8E8A81] block">
                  Account capabilities
                </span>
                <h2 className="font-display text-[32px] sm:text-[36px] leading-[0.95] text-white uppercase">
                  One campus account. Full custody access.
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {accessBenefits.map((item) => (
                  <motion.div
                    key={item.num}
                    whileHover={{ y: -2 }}
                    transition={transitions.microOut}
                    className="p-4 rounded-[6px] bg-[#1C1C1A] border border-[#2A2926] space-y-1.5"
                  >
                    <span className="font-mono text-[11px] text-campus-green block">
                      {item.num}
                    </span>
                    <h3 className="text-[14px] font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="text-[12px] text-[#A8A49B] leading-relaxed">
                      {item.desc}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="pt-5 border-t border-[#2A2926] flex items-start gap-3 text-[12px] text-[#A8A49B] leading-relaxed">
              <MapPin className="w-4 h-4 text-campus-green shrink-0 mt-0.5" strokeWidth={1.5} />
              <div>
                <span className="font-semibold text-white block mb-0.5">
                  Physical pickup verification
                </span>
                <span>
                  Collections at {collegeConfig.contact.deskLocation} ({collegeConfig.contact.room}) require a valid BST student ID or government photo ID along with your claim reference.
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
