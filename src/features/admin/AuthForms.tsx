"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { changePasswordAction, loginAction } from "@/server/actions";
import { Field, FormMessage, inputClass } from "./form";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, {});
  return (
    <form action={action} className="space-y-4">
      <Field label="Email or username">
        <input name="login" required maxLength={190} autoComplete="username" autoCapitalize="none" className={inputClass} />
      </Field>
      <Field label="Password">
        <input name="password" type="password" required maxLength={200} autoComplete="current-password" className={inputClass} />
      </Field>
      <FormMessage state={state} />
      <Button type="submit" isLoading={pending} className="w-full">Log in</Button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePasswordAction, {});
  return (
    <form action={action} className="space-y-4">
      <Field label="Current password">
        <input name="current" type="password" required maxLength={200} autoComplete="current-password" className={inputClass} />
      </Field>
      <Field label="New password" hint="At least 12 characters. You will be signed out on other devices.">
        <input name="next" type="password" required minLength={12} maxLength={200} autoComplete="new-password" className={inputClass} />
      </Field>
      <Field label="Repeat new password">
        <input name="confirm" type="password" required minLength={12} maxLength={200} autoComplete="new-password" className={inputClass} />
      </Field>
      <FormMessage state={state} />
      <Button type="submit" isLoading={pending} className="w-full">Change password</Button>
    </form>
  );
}
