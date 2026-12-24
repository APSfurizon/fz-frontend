"use client";
import ErrorAlert from "@/components/errors/ErrorAlert";
import SuccessAlert from "@/components/errors/SuccessAlert";
import { useAppForm } from "@/components/form";
import { FieldGroup } from "@/components/ui/field";
import { ResetPasswordAction, ResetPasswordApiData } from "@/lib/api/authentication/recover";
import { runRequest } from "@/lib/api/networking";
import "@/styles/authentication/login.css";
import { useMutation } from "@tanstack/react-query";
import { Send } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import z from "zod";

export default function Login() {
  const t = useTranslations();
  const params = useSearchParams();

  const resetPasswordMutation = useMutation({
    mutationFn: (data: ResetPasswordApiData) =>
      runRequest({
        action: new ResetPasswordAction(),
        body: data,
      }),
  });

  const resetPasswordForm = useAppForm({
    defaultValues: {
      email: "",
    },
    validators: {
      onChange: z.object({
        email: z.email({ error: t("components.input.email_fail") }),
      }),
    },
    onSubmit: ({ value }) => {
      resetPasswordMutation.mutate(value);
    },
  });

  return (
    <>
      <h1 className="font-heading text-md mb-3 font-semibold">{t("authentication.recover.title")}</h1>
      <p className="text-muted-foreground title small mb-3">{t("authentication.recover.instruction")}</p>
      {resetPasswordMutation.isSuccess && (
        <SuccessAlert
          className="my-3"
          title={t("authentication.recover.messages.email_success.title")}
          description={t("authentication.recover.messages.email_success.description")}
        />
      )}
      {resetPasswordMutation.isError && <ErrorAlert error={resetPasswordMutation.error} />}
      <form
        id="reset-password-form"

        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          // eslint-disable-next-line @typescript-eslint/no-floating-promises
          resetPasswordForm.handleSubmit();
        }}
      >
        <FieldGroup className="mb-6">
          <resetPasswordForm.AppField
            name="email"
            children={(field) => (
              <field.TextField
                type="email"
                autoComplete="email"
                label={t("authentication.recover.input.email.label")}
                placeholder={t("authentication.recover.input.email.placeholder")}
              />
            )}
          />
        </FieldGroup>
        <div className="flex items-center justify-between">
          <Link
            style={{ width: "100%" }}
            href={`/login?${params.toString()}`}
            className="suggestion title small text-muted-foreground underlined"
          >
            {t("common.back")}
          </Link>
          <resetPasswordForm.AppForm>
            <resetPasswordForm.Button type="submit" form="reset-password-form" disabled={resetPasswordMutation.isPending}>
              <Send />
              {t("authentication.recover.actions.send_verification")}
            </resetPasswordForm.Button>
          </resetPasswordForm.AppForm>
        </div>
      </form>
    </>
  );
}
