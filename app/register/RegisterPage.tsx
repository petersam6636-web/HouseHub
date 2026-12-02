
"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { LoaderCircle } from "lucide-react";
import gsap from 'gsap'
import {useGSAP} from '@gsap/react';
import { supabase } from "@/lib/supabase-client";
import PasswordStrengthFeedback from "@/components/PasswordStrengthFeedback";
import PasswordVisibilityToggle from "@/components/PasswordVisibilityToggle";
import {
  isStrongPassword,
  PASSWORD_REQUIREMENTS,
  STRONG_PASSWORD_PATTERN,
} from "@/lib/passwordValidation";

type AuthMode = "signin" | "signup";
type PendingAction = "email" | "google" | "github" | null;

const linkPathPattern =
  /^\/home\/link\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const qrPathPattern =
  /^\/home\/link\?id=[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const studentFindPathPattern =
  /^\/home\/find\?projectId=[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getPostAuthPath() {
  const nextPath = new URLSearchParams(window.location.search).get("next");

  return nextPath &&
    (linkPathPattern.test(nextPath) ||
      qrPathPattern.test(nextPath) ||
      studentFindPathPattern.test(nextPath))
    ? nextPath
    : "/home";
}

export default function RegisterPage() {
  const router = useRouter();
  const pageRef = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [feedback, setFeedback] = useState("");
  const [feedbackType, setFeedbackType] = useState<"error" | "success">("error");



  const setError = (message: string) => {
    setFeedbackType("error");
    setFeedback(message);
  };

  const handleOAuthSignIn = async (provider: "google" | "github") => {
    setPendingAction(provider);
    setFeedback("");

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: new URL(
            getPostAuthPath(),
            window.location.origin
          ).toString(),
        },
      });

      if (error) throw error;
    } catch (error) {
      console.error(`Unable to start ${provider} sign-in.`, error);
      setError(
        error instanceof Error
          ? error.message
          : `Unable to start ${provider} sign-in. Please try again.`
      );
      setPendingAction(null);
    }
  };

  const handleEmailSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback("");
    if (mode === "signup" && !isStrongPassword(password)) {
      setError(PASSWORD_REQUIREMENTS);
      return;
    }

    setPendingAction("email");

    try {
      const postAuthPath = getPostAuthPath();

      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          setError(error.message);
          return;
        }

        router.replace(postAuthPath);
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: new URL(
            postAuthPath,
            window.location.origin
          ).toString(),
        },
      });

      if (error) {
        setError(error.message);
        return;
      }

      if (data.session) {
        router.replace(postAuthPath);
        return;
      }

      setFeedbackType("success");
      setFeedback(
        "Check your email for a confirmation link. After confirming, you will return to finish connecting your account."
      );
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to complete your request.");
    } finally {
      setPendingAction(null);
    }
  };

  const switchMode = () => {
    setMode((currentMode) => (currentMode === "signin" ? "signup" : "signin"));
    setIsPasswordVisible(false);
    setFeedback("");
  };

  const isPending = pendingAction !== null;

  useGSAP(() => {
    gsap.fromTo(".register-card", {
      scale: 0.96,
      opacity: 0,
    }, {
      scale: 1,
      opacity: 1,
      duration: 0.2,
      ease: "power2.out",
    });
  }, { scope: pageRef, dependencies: [mode] });

  return (
    <main ref={pageRef} className="register-page">
      <section className="register-card" aria-labelledby="auth-heading">
        <div className="register-brand">
          <Link href="/home" className="register-brand-link" aria-label="HouseHub home">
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
          <p className="form-eyebrow">WELCOME HOME</p>
          <h1 id="auth-heading">
            {mode === "signin" ? "Sign in to " : "Create your "}
            <span>{mode === "signin" ? "HouseHub" : "account"}</span>
          </h1>
          <p>
            {mode === "signin"
              ? "Your home, thoughtfully connected."
              : "A simpler way to manage your home."}
          </p>
        </header>

        <div className="auth-oauth-options">
          <button
            type="button"
            onClick={() => void handleOAuthSignIn("google")}
            disabled={isPending}
            className="auth-oauth-button auth-oauth-google"
          >
            {pendingAction === "google" ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5">
                <path
                  fill="#4285F4"
                  d="M19.6 10.23c0-.68-.06-1.36-.18-2H10v3.79h5.39a4.62 4.62 0 0 1-2 3.03v2.47h3.23c1.9-1.75 2.98-4.33 2.98-7.29Z"
                />
                <path
                  fill="#34A853"
                  d="M10 20c2.7 0 4.97-.9 6.62-2.48l-3.23-2.47c-.9.6-2.05.96-3.39.96-2.6 0-4.8-1.76-5.59-4.13H1.08v2.55A10 10 0 0 0 10 20Z"
                />
                <path
                  fill="#FBBC05"
                  d="M4.41 11.88a6.02 6.02 0 0 1 0-3.76V5.57H1.08a10 10 0 0 0 0 8.86l3.33-2.55Z"
                />
                <path
                  fill="#EA4335"
                  d="M10 3.99c1.47 0 2.79.5 3.82 1.5l2.86-2.86C14.96.99 12.7 0 10 0a10 10 0 0 0-8.92 5.57l3.33 2.55C5.2 5.75 7.4 3.99 10 3.99Z"
                />
              </svg>
            )}
            {pendingAction === "google"
              ? "Connecting to Google..."
              : "Continue with Google"}
          </button>
          <button
            type="button"
            onClick={() => void handleOAuthSignIn("github")}
            disabled={isPending}
            className="auth-oauth-button auth-oauth-github"
          >
            {pendingAction === "github" ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="size-5 fill-current"
              >
                <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.67-3.76-1.32-3.76-1.32-.5-1.28-1.24-1.62-1.24-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15 1 .1.75 2.9 3.47 2.07.1-.72.4-1.2.72-1.48-2.48-.28-5.09-1.24-5.09-5.52 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.05 1.14a10.6 10.6 0 0 1 5.55 0c2.12-1.44 3.05-1.14 3.05-1.14.61 1.54.23 2.68.12 2.96.72.78 1.15 1.78 1.15 3 0 4.29-2.61 5.24-5.1 5.51.4.35.76 1.03.76 2.08v3.08c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" />
              </svg>
            )}
            {pendingAction === "github"
              ? "Connecting to GitHub..."
              : "Continue with GitHub"}
          </button>
        </div>
        <div className="auth-divider">
          <span>or use email</span>
        </div>

        <form className="auth-form" onSubmit={handleEmailSubmit}>
          <div className="form-field">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              disabled={isPending}
            />
          </div>

          <div className="form-field">
            <div className="password-label-row">
              <label htmlFor="password">Password</label>
              {mode === "signin" && (
                <Link className="forgot-password-link" href="/home/forget">
                  Forgot password?
                </Link>
              )}
            </div>
            <div className="password-input-wrap">
              <input
                id="password"
                type={isPasswordVisible ? "text" : "password"}
                name="password"
                autoComplete={mode === "signin" ? "current-password" : "new-password"}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={mode === "signup" ? 8 : 6}
                pattern={
                  mode === "signup"
                    ? STRONG_PASSWORD_PATTERN.source
                    : undefined
                }
                title={mode === "signup" ? PASSWORD_REQUIREMENTS : undefined}
                required
                disabled={isPending}
              />
              <PasswordVisibilityToggle
                visible={isPasswordVisible}
                onToggle={() => setIsPasswordVisible((visible) => !visible)}
                disabled={isPending}
                className="register-password-toggle"
              />
            </div>
            <PasswordStrengthFeedback
              password={password}
              existingPassword={mode === "signin"}
            />
          </div>

          {feedback && (
            <p
              className={`auth-feedback ${feedbackType === "success" ? "auth-success" : "auth-error"}`}
              role={feedbackType === "error" ? "alert" : "status"}
            >
              {feedback}
            </p>
          )}

          <button className="submit-button" type="submit" disabled={isPending}>
            {pendingAction === "email"
              ? "Please wait..."
              : mode === "signin"
                ? "Sign in"
                : "Sign up"}
          </button>
        </form>

        <p className="auth-switch">
          {mode === "signin" ? "New to HouseHub?" : "Already have an account?"}
          <button type="button" onClick={switchMode} disabled={isPending}>
            {mode === "signin" ? "Create an account" : "Sign in"}
          </button>
        </p>
      </section>
    </main>
  );
}
