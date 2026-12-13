import { Alert, AlertDescription, AlertTitle } from "@/components/common";
import ErrorMessage from "@/components/errorMessage";
import { useAppForm } from "@/components/form";
import { FieldGroup } from "@/components/ui/field";
import { BadgeStatusApiResponse, ChangeBadgeInfoApiAction, ChangeBadgeInfoApiData } from "@/lib/api/badge";
import { CountriesWebCombobox } from "@/lib/api/geo";
import { ApiErrorResponse, runRequest } from "@/lib/api/networking";
import { UpdateMetaOptions, useSelector } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
import { AlertCircleIcon, Save } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import z from "zod";

const NAME_REGEX = /^[\p{L}\p{N}\p{M}_\-\/!"'()\[\].,&\\? ]{2,63}$/u;

export default function BadgeEditInfo({
  data,
  onEdit,
}: Readonly<{
  data?: BadgeStatusApiResponse;
  onEdit(): void;
}>) {
  const t = useTranslations();

  const updateBadgeDataMutation = useMutation({
    mutationFn: (data: ChangeBadgeInfoApiData) =>
      runRequest({
        action: new ChangeBadgeInfoApiAction(),
        body: data,
      }),
    onSuccess: () => {
      onEdit();
      badgeDataForm.reset();
    },
  });

  const badgeDataForm = useAppForm({
    defaultValues: {
      fursonaName: data?.mainBadge?.fursonaName ?? "",
      locale: data?.mainBadge?.locale ?? "",
    },
    validators: {
      onChange: z.object({
        fursonaName: z
          .string()
          .nonempty({ error: t("components.input.field_required") })
          .regex(NAME_REGEX, {
            error: t("components.input.validation_fail"),
          }),
        locale: z.string().nonempty({
          error: t("components.input.field_required"),
        }),
      }),
    },
    onSubmit: ({ value }) => {
      const toSend: ChangeBadgeInfoApiData = {
        fursonaName: value.fursonaName,
        locale: value.locale,
      };

      updateBadgeDataMutation.mutate(toSend);
    },
  });

  useEffect(() => {
    if (!data) {
      return;
    }
    const options: UpdateMetaOptions = {
      dontUpdateMeta: true,
      dontValidate: true,
      dontRunListeners: true,
    };
    badgeDataForm.setFieldValue("fursonaName", data.mainBadge!.fursonaName!, options);
    badgeDataForm.setFieldValue("locale", data.mainBadge!.locale!, options);
  }, [data]);

  const isDirty = useSelector(badgeDataForm.store, (s) => s.isDirty);

  return (
    <div className="badge-editor__info">
      <h2 className="font-heading text-l mb-3 font-bold">{t("furpanel.badge.details.title")}</h2>
      {updateBadgeDataMutation.isError && (
        <Alert variant="destructive" className="w-fit">
          <AlertCircleIcon />
          <AlertTitle>{t("common.error")}</AlertTitle>
          <AlertDescription>
            <ErrorMessage error={updateBadgeDataMutation.error as ApiErrorResponse} />
          </AlertDescription>
        </Alert>
      )}
      <form
        id="badge-info-form"
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          // eslint-disable-next-line @typescript-eslint/no-floating-promises
          badgeDataForm.handleSubmit();
        }}
      >
        <FieldGroup>
          <badgeDataForm.AppField
            name="fursonaName"
            key="fursonaName"
            children={(field) => <field.TextField required label={t("furpanel.badge.details.form.fursona.label")} />}
          ></badgeDataForm.AppField>
          <badgeDataForm.AppField
            name="locale"
            key="locale"
            children={(field) => (
              <field.WebComboboxField
                multiple
                required
                max={1}
                label={t("furpanel.badge.details.form.locale.label")}
                config={new CountriesWebCombobox()}
                placeholder={t("furpanel.badge.details.form.locale.placeholder")}
              />
            )}
          ></badgeDataForm.AppField>
        </FieldGroup>
        <div className="float-end mt-3">
          <badgeDataForm.AppForm>
            <badgeDataForm.Button
              type="submit"
              form="badge-info-form"
              disabled={updateBadgeDataMutation.isPending}
              title={t("common.CRUD.save")}
            >
              <Save />
              {t("common.CRUD.save")}
              {isDirty && "*"}
            </badgeDataForm.Button>
          </badgeDataForm.AppForm>
        </div>
      </form>
    </div>
  );
}
