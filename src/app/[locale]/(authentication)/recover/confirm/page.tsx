"use client";
import ErrorAlert from "@/components/errors/ErrorAlert";
import { useAppForm } from "@/components/form";
import { FieldGroup } from "@/components/ui/field";
import { ChangePasswordAction, ChangePasswordApiData } from "@/lib/api/authentication/recover";
import { runRequest } from "@/lib/api/networking";
import { PASSWORD_MINIMUM_SIZE } from "@/lib/constants";
import "@/styles/authentication/login.css";
import { useMutation } from "@tanstack/react-query";
import { Save } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import z from "zod";

export default function RecoverConfirm() {
  const t = useTranslations();
  const router = useRouter();
  const params = useSearchParams();

  const changePasswordMutation = useMutation({
    mutationFn: (data: ChangePasswordApiData) =>
      runRequest({
        action: new ChangePasswordAction(),
        body: data,
      }),
    onSuccess: () => router.push("/login"),
  });

  const changePasswordForm = useAppForm({
    defaultValues: {
      resetPwId: params.get("id") ?? "",
      password: "",
      confirmPassword: "",
    },
    validators: {
      onChange: z
        .object({
          password: z.string().min(PASSWORD_MINIMUM_SIZE, {
            error: t("authentication.login.errors.validation.password_too_small", { number: PASSWORD_MINIMUM_SIZE }),
          }),
          confirmPassword: z.string().min(PASSWORD_MINIMUM_SIZE, {
            error: t("authentication.login.errors.validation.password_too_small", { number: PASSWORD_MINIMUM_SIZE }),
          }),
          resetPwId: z.string(),
        })
        .refine(
          (values) => {
            return values.password === values.confirmPassword;
          },
          {
            error: t("authentication.recover_confirm.input.confirm_password.validation.password_match"),
            path: ["confirmPassword"],
          }
        ),
    },
    onSubmit: ({ value }) => {
      changePasswordMutation.mutate({
        password: value.password,
        resetPwId: value.resetPwId,
      });
    },
  });

  return (
    <>
      <h1 className="font-heading text-md font-semibold">{t("authentication.recover_confirm.title")}</h1>
      {changePasswordMutation.isError && <ErrorAlert error={changePasswordMutation.error} />}
      <form
        id="change-password-form"
        className="mt-6"
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          // eslint-disable-next-line @typescript-eslint/no-floating-promises
          changePasswordForm.handleSubmit();
        }}
      >
        <FieldGroup className="mb-6">
          <changePasswordForm.AppField
            name="password"
            children={(field) => (
              <field.TextField
                type="password"
                label={t("authentication.recover_confirm.input.new_password.label")}
                placeholder={t("authentication.recover_confirm.input.new_password.placeholder")}
                autoComplete="new-password"
              />
            )}
          />
          <changePasswordForm.AppField
            name="confirmPassword"
            children={(field) => (
              <field.TextField
                type="password"
                label={t("authentication.recover_confirm.input.confirm_password.label")}
                placeholder={t("authentication.recover_confirm.input.confirm_password.placeholder")}
                autoComplete="new-password"
              />
            )}
          />
        </FieldGroup>
        <div className="flex items-center justify-between">
          <Link style={{ width: "100%" }} href={`/login}`} className="suggestion title small text-muted-foreground underlined">
            {t("common.back")}
          </Link>
          <changePasswordForm.AppForm>
            <changePasswordForm.Button type="submit" form="change-password-form" disabled={changePasswordMutation.isPending}>
              <Save />
              {t("common.CRUD.save")}
            </changePasswordForm.Button>
          </changePasswordForm.AppForm>
        </div>
      </form>
    </>
  );
}
