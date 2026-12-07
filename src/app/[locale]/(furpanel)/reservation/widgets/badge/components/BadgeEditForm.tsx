import { useAppForm } from "@/components/form";
import { FieldGroup } from "@/components/ui/field";
import { ChangeBadgeInfoApiData } from "@/lib/api/badge";
import { BadgeStatusApiResponse, ChangeBadgeInfoApiAction } from "@/lib/api/badge/rest";
import { CountriesWebCombobox } from "@/lib/api/geo";
import { runRequest } from "@/lib/api/networking";
import { useMutation } from "@tanstack/react-query";
import { Save } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect } from "react";

export default function BadgeEditForm({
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
    },
  });

  const badgeDataForm = useAppForm({
    defaultValues: {
      fursonaName: data?.mainBadge?.fursonaName ?? "",
      locale: data?.mainBadge?.locale ?? "",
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
    badgeDataForm.setFieldValue("fursonaName", data.mainBadge!.fursonaName!);
    badgeDataForm.setFieldValue("locale", data.mainBadge!.locale!);
  }, [data]);

  return (
    <div className="badge-editor grid grid-rows-2 gap-3">
      <div className="badge-editor__image">
        <h2 className="font-heading text-l mb-3 font-bold">{t("furpanel.badge.picture.title")}</h2>
      </div>
      <div className="badge-editor__info">
        <h2 className="font-heading text-l mb-3 font-bold">{t("furpanel.badge.details.title")}</h2>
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
              </badgeDataForm.Button>
            </badgeDataForm.AppForm>
          </div>
        </form>
      </div>
    </div>
  );
}
