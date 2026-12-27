"use client";
import { Button, InputGroupAddon } from "@/components/common";
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/dialogs";
import SuccessAlert from "@/components/errors/SuccessAlert";
import { useAppForm } from "@/components/form";
import { FieldGroup } from "@/components/ui/field";
import { SelectContent } from "@/components/ui/select";
import { checkBirthday, checkIdExpiry, RegisterAction, RegisterData } from "@/lib/api/authentication/register";
import { CountriesWebCombobox, getAutoInputStates, PhonePrefixWebCombobox } from "@/lib/api/geo";
import { runRequest } from "@/lib/api/networking";
import { UserPersonalInfo } from "@/lib/api/user";
import { MAX_DATE, MIN_DATE, TODAY } from "@/lib/components/input";
import { useSelector } from "@tanstack/react-form";
import { useMutation, useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { AtSign, CircleQuestionMark, Send } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import z from "zod";
import {
  SelectOptions,
  toSelectOptions,
  useGenderOptions,
  useIDTypeOptions,
  useSexOptions,
  useShirtSizeOptions,
} from "./options";

export default function Register() {
  const t = useTranslations();
  const locale = useLocale();

  type RegistrationForm = Omit<UserPersonalInfo, "birthday" | "idExpiry"> &
    Omit<RegisterData, "personalUserInformation"> & {
      birthday: Date | null;
      idExpiry: Date | null;
      confirmPassword: string;
      tosAccepted: boolean;
      privacyAccepted: boolean;
    };

  const registerMutation = useMutation({
    mutationFn: (data: RegisterData) =>
      runRequest({
        action: new RegisterAction(),
        body: data,
      }),
  });

  const registerForm = useAppForm({
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion
    defaultValues: {
      fursonaName: "",
      email: "",
      password: "",
      confirmPassword: "",
      firstName: "",
      lastName: "",
      sex: "",
      gender: "",
      allergies: "",
      fiscalCode: "",
      birthday: new Date(),
      birthCountry: "",
      birthRegion: null,
      birthCity: "",
      citizenship: "",
      residenceCountry: "",
      residenceRegion: null,
      residenceCity: "",
      residenceZipCode: "",
      residenceAddress: "",
      prefixPhoneNumber: "",
      phoneNumber: "",
      telegramUsername: "",
      idType: "",
      idNumber: "",
      idIssuer: "",
      idExpiry: null,
      shirtSize: "",
      tosAccepted: false,
      privacyAccepted: false,
    } as RegistrationForm,
    validators: {
      onChange: z
        .object({
          fursonaName: z
            .string()
            .nonempty({ error: t("components.input.field_required") })
            .regex(/^[\p{L}\p{N}\p{M}_\-/!"'()\[\].,&\\? ]{2,63}$/u, {
              error: t("authentication.register.form.nickname.regex_fail"),
            }),
          email: z.email({ error: t("components.input.email_fail") }),
          password: z
            .string()
            .min(6, { error: t("components.input.min_length", { num: 6 }) })
            .nonempty(t("components.input.field_required")),
          confirmPassword: z
            .string()
            .min(6, { error: t("components.input.min_length", { num: 6 }) })
            .nonempty(t("components.input.field_required")),
          firstName: z
            .string()
            .nonempty({ error: t("components.input.field_required") })
            .min(2, { error: t("components.input.min_length", { num: 2 }) })
            .max(128, { error: t("components.input.max_length", { num: 128 }) }),
          lastName: z
            .string()
            .nonempty({ error: t("components.input.field_required") })
            .min(2, { error: t("components.input.min_length", { num: 2 }) })
            .max(128, { error: t("components.input.max_length", { num: 128 }) }),
          sex: z
            .enum(["M", "m", "F", "f"], { error: t("components.input.validation_fail") })
            .nonoptional({ error: t("components.input.field_required") }),
          gender: z
            .string()
            .min(4, { error: t("components.input.min_length", { num: 4 }) })
            .max(64, { error: t("components.input.max_length", { num: 64 }) })
            // Either empty OR with the size limits
            .or(z.string().max(0)),
          allergies: z.string().max(1000, { error: t("components.input.max_length", { num: 1000 }) }),
          birthday: z
            .date({ error: t("components.input.validation_fail") })
            .nonoptional({ error: t("components.input.field_required") })
            .refine(checkBirthday, {
              error: t("components.input.validation_fail"),
            }),
          birthCountry: z.string().nonempty({ error: t("components.input.field_required") }),
          birthRegion: z.string().nullable(),
          birthCity: z
            .string()
            .nonempty({ error: t("components.input.field_required") })
            .min(2, { error: t("components.input.min_length", { num: 2 }) }),
          residenceCountry: z.string().nonempty({ error: t("components.input.field_required") }),
          residenceRegion: z.string().nullable(),
          residenceCity: z
            .string()
            .nonempty({ error: t("components.input.field_required") })
            .min(2, { error: t("components.input.min_length", { num: 2 }) }),
          residenceZipCode: z
            .string()
            .nonempty({ error: t("components.input.field_required") })
            .max(16, { error: t("components.input.max_length", { num: 16 }) }),
          residenceAddress: z
            .string()
            .nonempty({ error: t("components.input.field_required") })
            .min(2, { error: t("components.input.min_length", { num: 2 }) }),
          citizenship: z.string().nonempty({ error: t("components.input.field_required") }),
          fiscalCode: z
            .string()
            .max(16, { error: t("components.input.max_length", { num: 16 }) })
            .min(16, { error: t("components.input.min_length", { num: 16 }) })
            .regex(/^[A-Za-z]{6}\d{2}[A-Za-z]\d{2}[A-Za-z]\d{3}[A-Za-z]$/, {
              error: t("components.input.validation_fail"),
            })
            .or(z.string().nullable()),
          prefixPhoneNumber: z
            .string()
            .nonempty({ error: t("components.input.field_required") })
            .min(2, { error: t("components.input.min_length", { num: 2 }) }),
          phoneNumber: z
            .string()
            .nonempty({ error: t("components.input.field_required") })
            .min(2, { error: t("components.input.min_length", { num: 2 }) }),
          telegramUsername: z
            .string()
            .nonempty({ error: t("components.input.field_required") })
            .regex(/^@?[a-zA-Z0-9_]{5,32}$/i, {
              error: t("authentication.register.form.telegram_username.not_valid"),
            }),
          idType: z
            .enum(["driver_license", "id_card", "passport"], { error: t("components.input.validation_fail") })
            .nonoptional({ error: t("components.input.field_required") }),
          idNumber: z.string().nonempty({ error: t("components.input.field_required") }),
          idIssuer: z.string().nonempty({ error: t("components.input.field_required") }),
          idExpiry: z
            .date({ error: t("components.input.validation_fail") })
            .nonoptional({ error: t("components.input.field_required") })
            .refine(checkIdExpiry, {
              error: t("authentication.register.form.id_expiry.not_valid"),
            }),
          shirtSize: z
            .enum(["xs", "s", "m", "l", "xl", "xxl", "3xl"], { error: t("components.input.validation_fail") })
            .nonoptional({ error: t("components.input.field_required") }),
          tosAccepted: z.boolean().refine((v) => v, { error: t("authentication.register.form.disclaimer_tos.missing") }),
          privacyAccepted: z
            .boolean()
            .refine((v) => v, { error: t("authentication.register.form.disclaimer_data_protection.missing") }),
        })
        .refine(
          (values) => {
            return values.password === values.confirmPassword;
          },
          {
            error: t("authentication.register.form.confirm_password.mismatch"),
            path: ["confirmPassword"],
          }
        ),
    },
    onSubmit: ({ value }) => {
      const toSend: RegisterData = {
        fursonaName: value.fursonaName,
        email: value.email,
        password: value.password,
        personalUserInformation: {
          firstName: value.firstName,
          lastName: value.lastName,
          sex: value.sex,
          gender: value.gender,
          allergies: value.allergies,
          fiscalCode: (value.fiscalCode?.length ?? 0) == 0 ? null : value.fiscalCode,
          birthday: value.birthday ? format(value.birthday, "yyyy-MM-dd") : value.birthday,
          birthCountry: value.birthCountry,
          birthRegion: value.birthRegion,
          birthCity: value.birthCity,
          citizenship: value.citizenship,
          residenceCountry: value.residenceCountry,
          residenceRegion: value.residenceRegion,
          residenceCity: value.residenceCity,
          residenceZipCode: value.residenceZipCode,
          residenceAddress: value.residenceAddress,
          prefixPhoneNumber: value.prefixPhoneNumber,
          phoneNumber: value.phoneNumber,
          telegramUsername: value.telegramUsername,
          idType: value.idType,
          idNumber: value.idNumber,
          idIssuer: value.idIssuer,
          idExpiry: value.idExpiry ? format(value.idExpiry, "yyyy-MM-dd") : value.idExpiry,
          shirtSize: value.shirtSize,
        },
      };

      registerMutation.mutate(toSend);
    },
  });

  const birthCountry = useSelector(registerForm.store, (s) => s.values.birthCountry);
  const residenceCountry = useSelector(registerForm.store, (s) => s.values.residenceCountry);
  const citizenship = useSelector(registerForm.store, (s) => s.values.citizenship);
  const phonePrefix = useSelector(registerForm.store, (s) => s.values.prefixPhoneNumber);

  const birthRegionQuery = useQuery({
    queryKey: ["register", "birth", "region", birthCountry, locale],
    queryFn: () => getAutoInputStates(birthCountry).then((v) => toSelectOptions(locale, v)),
    enabled: () => !!birthCountry,
  });

  const birthRegionRequired = z
    .string()
    .nullable()
    .refine(
      (region) => {
        const required = !!birthRegionQuery.data?.length;
        return !required || !!birthRegionQuery.data?.find((obj) => obj.value === region);
      },
      {
        error: t("components.input.validation_fail"),
      }
    );

  const residenceRegionQuery = useQuery({
    queryKey: ["register", "residence", "region", residenceCountry, locale],
    queryFn: () => getAutoInputStates(residenceCountry).then((v) => toSelectOptions(locale, v)),
    enabled: () => !!residenceCountry,
  });

  const residenceRegionRequired = z
    .string()
    .nullable()
    .refine(
      (region) => {
        const required = !!residenceRegionQuery.data?.length;
        return !required || !!residenceRegionQuery.data?.find((obj) => obj.value === region);
      },
      {
        error: t("components.input.validation_fail"),
      }
    );

  const fiscalCodeRequired = [birthCountry, residenceCountry, citizenship].includes("IT");

  const params = useSearchParams();

  const sexOptions = useSexOptions();
  const genderOptions = useGenderOptions();
  const idTypeOptions = useIDTypeOptions();
  const shirtSizeOptions = useShirtSizeOptions();

  return (
    <div className="mx-auto w-full max-w-7xl">
      <h1 className="font-heading text-md mb-3 font-semibold">{t("authentication.register.title")}</h1>
      {registerMutation.isSuccess && (
        <SuccessAlert
          title={t("authentication.login.messages.register_success.title")}
          description={t("authentication.login.messages.register_success.description")}
        />
      )}
      <form
        id="register-form"
        className="mt-6"
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          // eslint-disable-next-line @typescript-eslint/no-floating-promises
          registerForm.handleSubmit();
        }}
      >
        <FieldGroup className="grid grid-cols-1 xl:grid-cols-2">
          <registerForm.AppField
            name="fursonaName"
            key="fursonaName"
            children={(field) => (
              <field.TextField
                label={t("authentication.register.form.nickname.label")}
                placeholder={t("authentication.register.form.nickname.placeholder")}
                helpText={t("authentication.register.form.nickname.help")}
                autoComplete="username"
              />
            )}
          />
          <registerForm.AppField
            name="email"
            key="email"
            children={(field) => (
              <field.TextField
                type="email"
                autoComplete="email"
                label={t("authentication.register.form.email.label")}
                placeholder={t("authentication.register.form.email.placeholder")}
              />
            )}
          />
          <registerForm.AppField
            name="password"
            key="password"
            children={(field) => (
              <field.TextField
                type="password"
                autoComplete="new-password"
                label={t("authentication.register.form.password.label")}
                placeholder={t("authentication.register.form.password.placeholder")}
              />
            )}
          />
          <registerForm.AppField
            name="confirmPassword"
            key="confirmPassword"
            children={(field) => (
              <field.TextField
                type="password"
                autoComplete="new-password"
                label={t("authentication.register.form.confirm_password.label")}
                placeholder={t("authentication.register.form.confirm_password.placeholder")}
                helpText={t("authentication.register.form.confirm_password.help")}
              />
            )}
          />
          <h2 className="form-heading text-sm font-semibold xl:col-span-2">
            {t("authentication.register.form.section.personal_info")}
          </h2>
          <registerForm.AppField
            name="firstName"
            key="firstName"
            children={(field) => (
              <field.TextField
                type="text"
                autoComplete="given-name"
                label={t("authentication.register.form.first_name.label")}
                placeholder={t("authentication.register.form.first_name.placeholder")}
              />
            )}
          />
          <registerForm.AppField
            name="lastName"
            key="lastName"
            children={(field) => (
              <field.TextField
                type="text"
                autoComplete="family-name"
                label={t("authentication.register.form.last_name.label")}
                placeholder={t("authentication.register.form.last_name.placeholder")}
              />
            )}
          />
          <registerForm.AppField
            name="sex"
            key="sex"
            children={(field) => (
              <field.SelectField
                autoComplete="gender"
                label={t("authentication.register.form.sex.label")}
                placeholder={t("authentication.register.form.sex.placeholder")}
                helpText={t("authentication.register.form.sex.helptext")}
                items={sexOptions}
              >
                <SelectContent>
                  <SelectOptions items={sexOptions} />
                </SelectContent>
              </field.SelectField>
            )}
          />
          <registerForm.AppField
            name="gender"
            key="gender"
            children={(field) => (
              <field.SelectField
                autoComplete="gender"
                label={t("authentication.register.form.gender.label")}
                placeholder={t("authentication.register.form.gender.placeholder")}
                items={genderOptions}
              >
                <SelectContent>
                  <SelectOptions items={genderOptions} />
                </SelectContent>
              </field.SelectField>
            )}
          />
          <registerForm.AppField
            name="allergies"
            key="allergies"
            children={(field) => (
              <field.TextField
                type="text"
                label={t("authentication.register.form.allergies.label")}
                placeholder={t("authentication.register.form.allergies.placeholder")}
              />
            )}
          />
          <registerForm.AppField
            name="birthday"
            key="birthday"
            children={(field) => (
              <field.DatePickerField
                label={t("authentication.register.form.birthday.label")}
                disabledDates={[{ before: MIN_DATE }, { after: TODAY }]}
              />
            )}
          />
          <registerForm.AppField
            name="birthCountry"
            key="birthCountry"
            listeners={{
              onChange: () => registerForm.setFieldValue("birthRegion", null),
            }}
            children={(field) => (
              <field.WebComboboxField
                multiple
                required
                max={1}
                label={t("authentication.register.form.birth_country.label")}
                config={new CountriesWebCombobox()}
                placeholder={t("authentication.register.form.birth_country.placeholder")}
              />
            )}
          />
          <registerForm.AppField
            name="birthRegion"
            key="birthRegion"
            validators={{ onChange: birthRegionRequired }}
            children={(field) => (
              <field.SelectField
                label={t("authentication.register.form.birth_region.label")}
                placeholder={t("authentication.register.form.birth_region.placeholder")}
                disabled={!birthRegionQuery.data?.length}
                items={birthRegionQuery.data}
              >
                <SelectContent>
                  <SelectOptions items={birthRegionQuery.data ?? []} />
                </SelectContent>
              </field.SelectField>
            )}
          />
          <registerForm.AppField
            name="birthCity"
            key="birthCity"
            children={(field) => (
              <field.TextField
                type="text"
                label={t("authentication.register.form.birth_city.label")}
                placeholder={t("authentication.register.form.birth_city.placeholder")}
              />
            )}
          />
          <h2 className="form-heading text-sm font-semibold xl:col-span-2">
            {t("authentication.register.form.section.residence_data")}
          </h2>
          <registerForm.AppField
            listeners={{
              onChange: () => registerForm.setFieldValue("residenceRegion", null),
            }}
            name="residenceCountry"
            key="residenceCountry"
            children={(field) => (
              <field.WebComboboxField
                multiple
                required
                max={1}
                label={t("authentication.register.form.residence_country.label")}
                config={new CountriesWebCombobox()}
                placeholder={t("authentication.register.form.residence_country.placeholder")}
              />
            )}
          />
          <registerForm.AppField
            name="residenceRegion"
            key="residenceRegion"
            validators={{ onChange: residenceRegionRequired }}
            children={(field) => (
              <field.SelectField
                disabled={!residenceRegionQuery.data?.length}
                label={t("authentication.register.form.residence_region.label")}
                placeholder={t("authentication.register.form.residence_region.placeholder")}
                items={residenceRegionQuery.data}
              >
                <SelectContent>
                  <SelectOptions items={residenceRegionQuery.data ?? []} />
                </SelectContent>
              </field.SelectField>
            )}
          />
          <registerForm.AppField
            name="residenceCity"
            key="residenceCity"
            children={(field) => (
              <field.TextField
                type="text"
                autoComplete="billing city"
                label={t("authentication.register.form.residence_city.label")}
                placeholder={t("authentication.register.form.residence_city.placeholder")}
              />
            )}
          />
          <registerForm.AppField
            name="residenceZipCode"
            key="residenceZipCode"
            children={(field) => (
              <field.TextField
                type="text"
                autoComplete="billing postal-code"
                label={t("authentication.register.form.residence_zip_code.label")}
                placeholder={t("authentication.register.form.residence_zip_code.placeholder")}
              />
            )}
          />
          <registerForm.AppField
            name="residenceAddress"
            key="residenceAddress"
            children={(field) => (
              <field.TextField
                type="text"
                autoComplete="billing street-address"
                label={t("authentication.register.form.residence_address.label")}
                placeholder={t("authentication.register.form.residence_address.placeholder")}
              />
            )}
          />
          <registerForm.AppField
            name="citizenship"
            key="citizenship"
            children={(field) => (
              <field.WebComboboxField
                multiple
                required
                max={1}
                label={t("authentication.register.form.citizenship.label")}
                config={new CountriesWebCombobox()}
                placeholder={t("authentication.register.form.citizenship.placeholder")}
              />
            )}
          />
          <registerForm.AppField
            name="fiscalCode"
            key="fiscalCode"
            children={(field) => (
              <field.TextField
                type="text"
                disabled={!fiscalCodeRequired}
                label={t("authentication.register.form.fiscal_code.label")}
                placeholder={t("authentication.register.form.fiscal_code.placeholder")}
              />
            )}
          />
          <h2 className="form-heading flex items-center text-sm font-semibold xl:col-span-2">
            {t("authentication.register.form.section.identity_data")}
            <div className="grow"></div>
            <Popover>
              <PopoverTrigger render={<Button variant="ghost" />}>
                <CircleQuestionMark />
              </PopoverTrigger>
              <PopoverContent align="end">
                <PopoverHeader>
                  <PopoverTitle>{t("authentication.register.question.description_title")}</PopoverTitle>
                  <PopoverDescription>{t("authentication.register.question.description")}</PopoverDescription>
                </PopoverHeader>
              </PopoverContent>
            </Popover>
          </h2>
          <registerForm.AppField
            name="idType"
            key="idType"
            children={(field) => (
              <field.SelectField
                label={t("authentication.register.form.id_type.label")}
                placeholder={t("authentication.register.form.id_type.placeholder")}
                items={idTypeOptions}
              >
                <SelectContent>
                  <SelectOptions items={idTypeOptions} />
                </SelectContent>
              </field.SelectField>
            )}
          />
          <registerForm.AppField
            name="idNumber"
            key="idNumber"
            children={(field) => (
              <field.TextField
                type="text"
                label={t("authentication.register.form.id_number.label")}
                placeholder={t("authentication.register.form.id_number.placeholder")}
              />
            )}
          />
          <registerForm.AppField
            name="idIssuer"
            key="idIssuer"
            children={(field) => (
              <field.TextField
                type="text"
                label={t("authentication.register.form.id_issuer.label")}
                placeholder={t("authentication.register.form.id_issuer.placeholder")}
              />
            )}
          />
          <registerForm.AppField
            name="idExpiry"
            key="idExpiry"
            children={(field) => (
              <field.DatePickerField
                label={t("authentication.register.form.id_expiry.label")}
                placeholder={t("authentication.register.form.id_expiry.placeholder")}
                disabledDates={[{ before: MIN_DATE }, { after: MAX_DATE }]}
              />
            )}
          />
          <registerForm.AppField
            name="prefixPhoneNumber"
            key="prefixPhoneNumber"
            children={(field) => (
              <field.WebComboboxField
                multiple
                required
                max={1}
                label={t("authentication.register.form.phone_prefix.label")}
                config={new PhonePrefixWebCombobox()}
                placeholder={t("authentication.register.form.phone_prefix.placeholder")}
              />
            )}
          />
          <registerForm.AppField
            name="phoneNumber"
            key="phoneNumber"
            children={(field) => (
              <field.InputGroupField
                type="tel"
                label={t("authentication.register.form.phone_number.label")}
                placeholder={t("authentication.register.form.phone_number.placeholder")}
              >
                <InputGroupAddon>
                  <p className="text-muted-foreground">{phonePrefix}</p>
                </InputGroupAddon>
              </field.InputGroupField>
            )}
          />
          <registerForm.AppField
            name="telegramUsername"
            key="telegramUsername"
            children={(field) => (
              <field.InputGroupField
                type="text"
                label={t("authentication.register.form.telegram_username.label")}
                placeholder={t("authentication.register.form.telegram_username.placeholder")}
                helpText={t("authentication.register.form.telegram_username.help")}
              >
                <InputGroupAddon>
                  <AtSign />
                </InputGroupAddon>
              </field.InputGroupField>
            )}
          />
          <registerForm.AppField
            name="shirtSize"
            key="shirtSize"
            children={(field) => (
              <field.SelectField
                label={t("authentication.register.form.shirt_size.label")}
                placeholder={t("authentication.register.form.shirt_size.placeholder")}
                items={shirtSizeOptions}
              >
                <SelectContent>
                  <SelectOptions items={shirtSizeOptions} />
                </SelectContent>
              </field.SelectField>
            )}
          />
          <registerForm.AppField
            name="tosAccepted"
            key="tosAccepted"
            children={(field) => (
              <field.CheckboxField
                label={t.rich("authentication.register.form.disclaimer_tos.label", {
                  terms: (chunks) => (
                    <Link
                      target="_blank"
                      href={t("authentication.register.form.disclaimer_tos.link")}
                      className="text-primary font-medium"
                    >
                      {chunks}
                    </Link>
                  ),
                })}
              />
            )}
          />
          <registerForm.AppField
            name="privacyAccepted"
            key="privacyAccepted"
            children={(field) => (
              <field.CheckboxField label={t("authentication.register.form.disclaimer_data_protection.label")} />
            )}
          />
        </FieldGroup>
        <div className="mt-6 flex items-center justify-between">
          <Link href={`/login?${params.toString()}`} className="suggestion title small text-muted-foreground underlined">
            {t("authentication.register.login_here")}
          </Link>
          <div className="grow"></div>
          <registerForm.AppForm>
            <registerForm.Button type="submit" form="register-form" disabled={registerMutation.isPending}>
              <Send />
              {t("authentication.register.register")}
            </registerForm.Button>
          </registerForm.AppForm>
        </div>
      </form>
    </div>
  );
}
