"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, KeyRound, Mail, RefreshCw } from "lucide-react";

import PasswordStrengthFeedback from "@/components/PasswordStrengthFeedback";
import {
  isStrongPassword,
  PASSWORD_REQUIREMENTS,
  STRONG_PASSWORD_PATTERN,
} from "@/lib/passwordValidation";
import { supabase } from "@/lib/supabase-client";

type RecoveryMode = "request" | "update" | "complete";

export default function ForgotPasswordPage() {
  const [mode, setMode] = useState<RecoveryMode>("request");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [feedback, setFeedback] = useState("");
  const [feedbackType, setFeedbackType] = useState<"error" | "success">(
    "success"
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") {
        setEmail(session?.user.email ?? "");
        setFeedback("");
        setMode("update");
      }
    });

    const query = new URLSearchParams(window.location.search);
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const hasRecoveryMarker =
      query.has("code") ||
      query.get("type") === "recovery" ||
      hash.get("type") === "recovery";

    if (hasRecoveryMarker) {
      void supabase.auth.getSession().then(({ data, error }) => {
        if (!active) return;

        if (error) {
          console.error("Unable to verify password recovery session.", error);
          setFeedbackType("error");
          setFeedback("This reset link could not be verified. Request a new link.");
          return;
        }

        if (data.session) {
          setEmail(data.session.user.email ?? "");
          setFeedback("");
          setMode("update");
          return;
        }

        setFeedbackType("error");
        setFeedback("This reset link is invalid or expired. Request a new link.");
      });
    }

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback("");

    if (mode === "request") {
      setIsSubmitting(true);

      try {
        const { error } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          {
            redirectTo: `${window.location.origin}/home/forget`,
          }
        );

        if (error) throw error;

        setFeedbackType("success");
        setFeedback(
          "If an account exists for that email, a password reset link will be sent."
        );
      } catch (error) {
        console.error("Unable to request password reset.", error);
        setFeedbackType("error");
        setFeedback(
          error instanceof Error
            ? error.message
            : "Unable to send a password reset link."
        );
      } finally {
        setIsSubmitting(false);
      }

      return;
    }

    if (!isStrongPassword(password)) {
      setFeedbackType("error");
      setFeedback(PASSWORD_REQUIREMENTS);
      return;
    }

    if (password !== confirmPassword) {
      setFeedbackType("error");
      setFeedback("The passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;

      setPassword("");
      setConfirmPassword("");
      setFeedbackType("success");
      setFeedback("Your password has been updated.");
      setMode("complete");
    } catch (error) {
      console.error("Unable to update account password.", error);
      setFeedbackType("error");
      setFeedback(
        error instanceof Error
          ? error.message
          : "Unable to update your password. Request a new reset link and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const isUpdating = mode === "update";

  return (
    <main className="register-page">
      <section className="register-card" aria-labelledby="recovery-heading">
        <div className="register-brand">
          <Link
            href="/home/register"
            className="register-brand-link"
            aria-label="Return to HouseHub sign in"
          >
            <Image
              src="/househub_logo.png"
              alt=""
              width={48}
              height={48}
              priority
            />
            <span>HouseHub</span>
          </Link>
        </div>

        <header className="form-heading">
          <p className="form-eyebrow">ACCOUNT RECOVERY</p>
          <h1 id="recovery-heading">
            {mode === "complete"
              ? "Password updated"
              : isUpdating
                ? "Choose a new password"
                : "Reset your password"}
          </h1>
          <p>
            {mode === "complete"
              ? "Your HouseHub account is ready to use."
              : isUpdating
                ? "Enter and confirm the new password for your account."
                : "Enter your account email and we will send you a secure reset link."}
          </p>
        </header>

        {mode !== "complete" && (
          <form className="auth-form" onSubmit={handleSubmit}>
            {!isUpdating ? (
              <div className="form-field">
                <label htmlFor="recovery-email">Email address</label>
                <input
                  id="recovery-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  disabled={isSubmitting}
                />
              </div>
            ) : (
              <>
                <div className="form-field">
                  <label htmlFor="new-password">New password</label>
                  <input
                    id="new-password"
                    type="password"
                    name="new-password"
                    autoComplete="new-password"
                    placeholder="Create a strong password"
                    minLength={8}
                    pattern={STRONG_PASSWORD_PATTERN.source}
                    title={PASSWORD_REQUIREMENTS}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    disabled={isSubmitting}
                  />
                  <PasswordStrengthFeedback password={password} />
                </div>
                <div className="form-field">
                  <label htmlFor="confirm-password">Confirm new password</label>
                  <input
                    id="confirm-password"
                    type="password"
                    name="confirm-password"
                    autoComplete="new-password"
                    placeholder="Enter your new password again"
                    minLength={8}
                    pattern={STRONG_PASSWORD_PATTERN.source}
                    title={PASSWORD_REQUIREMENTS}
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(event.target.value)
                    }
                    required
                    disabled={isSubmitting}
                  />
                  <PasswordStrengthFeedback password={confirmPassword} />
                </div>
              </>
            )}

            {feedback && (
              <p
                className={`auth-feedback ${feedbackType === "success" ? "auth-success" : "auth-error"}`}
                role={feedbackType === "error" ? "alert" : "status"}
              >
                {feedback}
              </p>
            )}

            <button
              className="submit-button"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <RefreshCw size={15} className="animate-spin" />
              ) : isUpdating ? (
                <KeyRound size={15} />
              ) : (
                <Mail size={15} />
              )}
              {isSubmitting
                ? "Please wait..."
                : isUpdating
                  ? "Update password"
                  : "Send reset link"}
            </button>
          </form>
        )}

        {mode === "complete" && (
          <p className="auth-feedback auth-success" role="status">
            {feedback}
          </p>
        )}

        <p className="auth-switch">
          <Link
            className="forgot-password-link"
            href="/home/register"
          >
            <ArrowLeft size={13} />
            Back to sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
