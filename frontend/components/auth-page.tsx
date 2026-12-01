"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { api, asRecord, setCsrfToken, setAccessToken, setRefreshToken } from "@/lib/api";
import { Field } from "@/components/ui";
import { Icon } from "./icons";
import Image from "next/image";

type Mode = "login" | "register";

const schemas: Record<Mode, z.ZodTypeAny> = {
  login: z.object({
    email: z.string().email("Enter a valid email address"),
    password: z.string().min(1, "Enter your password"),
  }),
  register: z.object({
    name: z.string().trim().min(2, "Enter your name"),
    email: z.string().email("Enter a valid email address"),
    password: z.string().min(12, "Use at least 12 characters").max(128, "Use at most 128 characters"),
    confirm: z.string(),
  }).refine(d => d.password === d.confirm, { message: "Passwords do not match", path: ["confirm"] }),
};

const config: Record<Mode, {
  title: string;
  subtitle: string;
  endpoint: string;
  submit: string;
  fields: { name: string; label: string; type: string; autocomplete?: string; hint?: string }[];
  success: string;
  link?: { href: string; label: string };
  brandStatement: string;
  brandSubtext: string;
}> = {
  login: {
    title: "Welcome back",
    subtitle: "Sign in to your RentFlow account",
    endpoint: "/auth/login",
    submit: "Sign in",
    fields: [
      { name: "email", label: "Email address", type: "email", autocomplete: "email" },
      { name: "password", label: "Password", type: "password", autocomplete: "current-password" },
    ],
    success: "You're signed in.",
    link: { href: "/forgot-password", label: "Forgot your password?" },
    brandStatement: "Property operations, kept clear.",
    brandSubtext: "RentFlow gives landlords, agents and tenants a single, reliable record of every property, lease, payment and maintenance request. No guesswork. No gaps.",
  },
  register: {
    title: "Create your account",
    subtitle: "Set up a RentFlow account for your property operations",
    endpoint: "/auth/register",
    submit: "Create account",
    fields: [
      { name: "name", label: "Full name", type: "text", autocomplete: "name" },
      { name: "email", label: "Email address", type: "email", autocomplete: "email" },
      { name: "password", label: "Password", type: "password", autocomplete: "new-password", hint: "12–128 characters." },
      { name: "confirm", label: "Confirm password", type: "password", autocomplete: "new-password" },
    ],
    success: "Account created.",
    brandStatement: "Start with clarity from day one.",
    brandSubtext: "Join thousands of Kenyan property professionals who trust RentFlow to keep their records accurate, accessible and actionable. Your portfolio deserves a single source of truth.",
  },
};

const AUTH_BG_IMAGE = "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1920&q=80";

export function AuthPage({ mode }: { mode: Mode }) {
  const router = useRouter();
  const qc = useQueryClient();
  const item = config[mode];
  const [notice, setNotice] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const passwordFieldName = "password";

  const form = useForm<Record<string, string>>({
    resolver: zodResolver(schemas[mode]),
    defaultValues: Object.fromEntries(item.fields.map(field => [field.name, ""])),
  });

  const mutation = useMutation({
    mutationFn: (values: Record<string, string>) => api(item.endpoint, { method: "POST", body: JSON.stringify(values) }),
    onSuccess: async (data) => {
      const record = asRecord(data);
      if (record?.csrfToken) setCsrfToken(String(record.csrfToken));
      if (record?.accessToken) setAccessToken(String(record.accessToken));
      if (record?.refreshToken) setRefreshToken(String(record.refreshToken));
      setNotice(item.success);
      if (mode === "login" || mode === "register") {
        const userData = asRecord(record?.user);
        if (userData) {
          qc.setQueryData(["session"], userData);
          const role = String(userData.role ?? "").toLowerCase();
          router.replace(role === "tenant" ? "/tenant" : "/dashboard");
          router.refresh();
        } else {
          const response = await api<unknown>("/auth/me");
          const record2 = asRecord(response);
          const user = asRecord(record2?.user) ?? asRecord(record2?.account) ?? record2 ?? {};
          qc.setQueryData(["session"], user);
          const role = String(user.role ?? "").toLowerCase();
          router.replace(role === "tenant" ? "/tenant" : "/dashboard");
          router.refresh();
        }
      }
    },
  });

  return (
    <main className="auth-premium-page" role="main">
      {/* Photographic background */}
      <div className="auth-bg" aria-hidden="true">
        <Image
          src={AUTH_BG_IMAGE}
          alt="Modern Nairobi apartment building with balconies"
          className="auth-bg-image"
          fill
          priority
          sizes="100vw"
        />
        <div className="auth-bg-overlay" />
        <div className="auth-bg-gradient" />
      </div>

      <div className="auth-premium-layout">
        {/* Brand side - desktop only */}
        <aside className="auth-brand-side" aria-hidden="true">
          <div className="auth-brand-content">
            <Link href="/" className="brand brand-premium" aria-label="RentFlow home">
              <svg viewBox="0 0 38 38" aria-hidden="true">
                <path d="M4 17 19 6l15 11M9 16v17h20V16M14 22h10M14 27h8M25 30l2 3 2-3" />
              </svg>
              <span>rent<span>flow</span></span>
            </Link>
            <p className="auth-brand-statement">{item.brandStatement}</p>
            <p className="auth-brand-subtext">{item.brandSubtext}</p>
            <div className="auth-brand-accent" aria-hidden="true">
              <span className="accent-line" />
              <span className="accent-dot" />
            </div>
          </div>
        </aside>

        {/* Glassmorphism panel side */}
        <div className="auth-panel-side">
          <div className="auth-glass-panel" role="main">
            <div className="auth-panel-header">
              <Link href="/" className="brand brand-panel" aria-label="RentFlow home">
                <svg viewBox="0 0 38 38" aria-hidden="true">
                  <path d="M4 17 19 6l15 11M9 16v17h20V16M14 22h10M14 27h8M25 30l2 3 2-3" />
                </svg>
                <span>rent<span>flow</span></span>
              </Link>
            </div>

            <div className="auth-panel-content">
              <h1 className="auth-panel-title">{item.title}</h1>
              <p className="auth-panel-subtitle">{item.subtitle}</p>

              {mutation.isError && (
                <div className="auth-notice auth-notice-error" role="alert">
                  {(mutation.error as Error).message}
                </div>
              )}
              {notice && (
                <div className="auth-notice auth-notice-success" role="status">
                  {notice}
                </div>
              )}

              <form onSubmit={form.handleSubmit(values => mutation.mutate(values))} noValidate>
                {item.fields.map((field, index) => {
                  const isPassword = field.type === "password" && field.name === passwordFieldName;
                  return (
                    <div key={field.name} className="auth-field-wrapper" style={{ animationDelay: `${0.15 + index * 0.08}s` }}>
                      <Field
                        label={field.label}
                        hint={field.hint}
                        error={form.formState.errors[field.name]?.message as string | undefined}
                      >
                        <div className="auth-input-wrapper">
                          <input
                            type={isPassword && !showPassword ? "password" : field.type}
                            autoComplete={field.autocomplete}
                            {...form.register(field.name)}
                            className="auth-input"
                            aria-describedby={field.hint ? `${field.name}-hint` : undefined}
                          />
                          {isPassword && (
                            <button
                              type="button"
                              className="auth-password-toggle"
                              onClick={() => setShowPassword(!showPassword)}
                              aria-label={showPassword ? "Hide password" : "Show password"}
                              aria-pressed={showPassword}
                            >
                              <Icon name={showPassword ? "eye-off" : "eye"} size={20} />
                            </button>
                          )}
                        </div>
                      </Field>
                    </div>
                  );
                })}

                <button
                  type="submit"
                  className="auth-submit-button"
                  disabled={mutation.isPending}
                >
                  {mutation.isPending ? (
                    <>
                      <span className="auth-button-spinner" aria-hidden="true" />
                      <span>Please wait…</span>
                    </>
                  ) : (
                    item.submit
                  )}
                </button>
              </form>

              {item.link && (
                <p className="auth-panel-foot">
                  <Link className="auth-panel-link" href={item.link.href}>
                    {item.link.label}
                  </Link>
                </p>
              )}
            </div>

            <p className="auth-panel-switch">
              {mode === "login" ? (
                <>No account yet? <Link className="auth-panel-link" href="/register">Create one</Link></>
              ) : (
                <>Already have an account? <Link className="auth-panel-link" href="/login">Sign in</Link></>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Photo credit */}
      <footer className="auth-photo-credit" aria-hidden="true">
        <p>Background photo by <a href="https://unsplash.com/@chuttersnap" target="_blank" rel="noopener noreferrer">Chuttersnap</a> on <a href="https://unsplash.com" target="_blank" rel="noopener noreferrer">Unsplash</a></p>
      </footer>
    </main>
  );
}