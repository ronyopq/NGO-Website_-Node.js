"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction } from "@/app/admin/actions";

/**
 * The classic WordPress login screen (wp-login.php): centred card, site mark,
 * "Username or Email Address", "Password", "Remember Me" and the full-width
 * blue "Log In" button.
 */
export function LoginForm({ siteName = "SUSAG Foundation" }: { siteName?: string }) {
  const [state, action, pending] = useActionState(loginAction, {});

  return (
    <div className="wp-admin wp-login">
      <div id="login">
        <h1 className="wp-login-logo">
          <Link href="/" aria-label={`${siteName} — go to the website`}>
            <span className="wp-login-mark" aria-hidden>
              SAF
            </span>
            <span>{siteName}</span>
          </Link>
        </h1>

        {state.error ? (
          <div id="login_error" role="alert">
            <strong>Error:</strong> {state.error}
          </div>
        ) : null}

        <form name="loginform" action={action}>
          <label htmlFor="user_login">Username or Email Address</label>
          <input
            id="user_login"
            name="identifier"
            type="text"
            required
            autoComplete="username"
            defaultValue="saf-admin"
            className="input"
            autoCapitalize="off"
            spellCheck={false}
          />

          <label htmlFor="user_pass">Password</label>
          <input id="user_pass" name="password" type="password" required autoComplete="current-password" className="input" spellCheck={false} />

          <label htmlFor="user_code">Two-Factor Code (if enabled)</label>
          <input id="user_code" name="code" inputMode="numeric" autoComplete="one-time-code" className="input" maxLength={6} />

          <div className="wp-login-remember">
            <input id="rememberme" name="remember" type="checkbox" value="1" defaultChecked />
            <label htmlFor="rememberme">Remember Me</label>
          </div>

          <button id="wp-submit" type="submit" disabled={pending} className="button button-primary button-large">
            {pending ? "Logging In…" : "Log In"}
          </button>

          <p className="wp-login-hint">
            Accounts lock for 15 minutes after repeated failed attempts. Every sign-in attempt is recorded in the audit log.
          </p>
        </form>

        <p id="nav">
          <Link href="/contact-us">Lost your password?</Link>
        </p>
        <p id="backtoblog">
          <Link href="/">← Go to {siteName}</Link>
        </p>
      </div>
    </div>
  );
}
