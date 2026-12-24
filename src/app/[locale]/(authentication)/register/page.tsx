"use client";
import { useModalUpdate } from "@/components/context/modalProvider";
import ErrorMessage from "@/components/errorMessage";
import { useAppForm } from "@/components/form";
import AutoInput from "@/components/input/autoInput";
import Checkbox from "@/components/input/checkbox";
import DataForm from "@/components/input/dataForm";
import FpButton from "@/components/input/fpButton";
import FpInput from "@/components/input/fpInput";
import FpSelect from "@/components/input/fpSelect";
import NoticeBox, { NoticeTheme } from "@/components/noticeBox";
import { checkBirthday, extractPhonePrefix, RegisterFormAction } from "@/lib/api/authentication/register";
import { AutoInputCountriesManager, AutoInputStatesManager, CountrySearchResult, getAutoInputStates } from "@/lib/api/geo";
import { ApiErrorResponse } from "@/lib/api/networking/types";
import { AutoInputGenderManager, AutoInputSexManager, idTypeAnswers, shirtSizeAnswers } from "@/lib/api/user";
import { AutoInputSearchResult } from "@/lib/components/autoInput";
import { FormValidationError, getData } from "@/lib/components/dataForm";
import { inputEntityCodeExtractor, MAX_DATE, MIN_DATE } from "@/lib/components/input";
import { firstOrUndefined, today } from "@/lib/utils";
import "@/styles/authentication/register.css";
import { useSelector } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { redirect, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import z from "zod";

const telegramUsernameRegex = /^@?[a-zA-Z0-9_]{5,32}$/i;

export default function Register() {
  const t = useTranslations();
  const [loading, setLoading] = useState(false);
  const [phonePrefix, setPhonePrefix] = useState<string>();
  const { showModal } = useModalUpdate();

  const registerForm = useAppForm({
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
      fiscalCode: null,
      birthday: "",
      birthCountry: "",
      birthRegion: "",
      birthCity: "",
      citizenship: "",
      residenceCountry: "",
      residenceRegion: "",
      residenceCity: "",
      residenceZipCode: "",
      residenceAddress: "",
      prefixPhoneNumber: "",
      phoneNumber: "",
      telegramUsername: "",
      idDocumentType: "",
      idDocumentNumber: "",
      idDocumentIssuer: "",
      idDocumentExpiryDate: "",
      shirtSize: "",
      tosAccepted: false,
      privacyAccepted: false,
    },
    validators: {
      onChange: z.object({
        fursonaName: z
          .string()
          .nonempty(t("components.input.field_required"))
          .regex(/^[\p{L}\p{N}\p{M}_\-/!"'()\[\].,&\\? ]{2,63}$/u, {
            error: t("authentication.register.form.nickname.regex_fail"),
          }),
        email: z.email({ error: t("components.input.email_fail") }),
        password: z.string().nonempty(t("components.input.field_required")),
        confirmPassword: z.string().nonempty(t("components.input.field_required")),
        firstName: z
          .string()
          .nonempty(t("components.input.field_required"))
          .min(2, { error: t("components.input.min_length", { num: 2 }) })
          .max(128, { error: t("components.input.max_length", { num: 128 }) }),
        lastName: z
          .string()
          .nonempty(t("components.input.field_required"))
          .min(2, { error: t("components.input.min_length", { num: 2 }) })
          .max(128, { error: t("components.input.max_length", { num: 128 }) }),
        sex: z
          .enum(["M", "m", "F", "f"], { error: t("components.input.validation_fail") })
          .nonoptional({ error: t("components.input.field_required") }),
        gender: z
          .string()
          .min(4, { error: t("components.input.min_length", { num: 4 }) })
          .max(64, { error: t("components.input.max_length", { num: 64 }) })
          .optional(),
        allergies: z
          .string()
          .max(1000, { error: t("components.input.max_length", { num: 1000 }) })
          .optional(),
        fiscalCode: z
          .string()
          .max(16, { error: t("components.input.max_length", { num: 16 }) })
          .regex(/^[A-Za-z]{6}\d{2}[A-Za-z]\d{2}[A-Za-z]\d{3}[A-Za-z]$/, {
            error: t("components.input.validation_fail"),
          })
          // TODO: Evaluate in refine
          .optional(),
        birthday: z.iso
          .date({ error: t("components.input.validation_fail") })
          .nonempty({ error: t("components.input.field_required") })
          .refine(checkBirthday, {
            error: t("components.input.validation_fail"),
          }),
        tosAccepted: z.boolean().refine((v) => v, { error: t("authentication.register.form.disclaimer_tos.missing") }),
        privacyAccepted: z
          .boolean()
          .refine((v) => v, { error: t("authentication.register.form.disclaimer_data_protection.missing") }),
      }),
    },
  });

  const birthCountry = useSelector(registerForm.store, (s) => s.values.birthCountry);
  const residenceCountry = useSelector(registerForm.store, (s) => s.values.residenceCountry);
  const citizenship = useSelector(registerForm.store, (s) => s.values.citizenship);

  const birthRegionQuery = useQuery({
    queryKey: ["register", "birth", "region", birthCountry],
    queryFn: () => getAutoInputStates(birthCountry),
  });

  const residenceRegionQuery = useQuery({
    queryKey: ["register", "residence", "region", residenceCountry],
    queryFn: () => getAutoInputStates(residenceCountry),
  });

  const requiresFiscalCode = [birthCountry, residenceCountry, citizenship].includes("IT");

  const params = useSearchParams();

  const manageError = (err: ApiErrorResponse) => {
    showModal(t("common.error"), <ErrorMessage error={err} />, "ERROR");
  };

  const checkForm = useCallback((e: FormData) => {
    const toReturn: FormValidationError[] = [];
    // Evaluate fields
    const tosAccepted = getData(e, "tosAccepted") === "true";
    const privacyAccepted = getData(e, "privacyAccepted") === "true";
    const emailMatch = getData(e, "email") == getData(e, "confirmEmail");
    const passwordMatch = getData(e, "password") == getData(e, "confirmPassword");
    const telegramUsernameMatch = telegramUsernameRegex.test(getData(e, "telegramUsername") ?? "");
    // Add fails
    if (!tosAccepted) {
      toReturn.push({
        field: "tosAccepted",
        error: t("authentication.register.form.disclaimer_tos.missing"),
      });
    }
    if (!privacyAccepted) {
      toReturn.push({
        field: "privacyAccepted",
        error: t("authentication.register.form.disclaimer_data_protection.missing"),
      });
    }
    if (!passwordMatch) {
      toReturn.push({
        field: "confirmPassword",
        error: t("authentication.register.form.confirm_password.mismatch"),
      });
    }
    if (!emailMatch) {
      toReturn.push({
        field: "confirmEmail",
        error: t("authentication.register.form.confirm_email.mismatch"),
      });
    }
    if (!telegramUsernameMatch) {
      toReturn.push({
        field: "telegramUsername",
        error: t("authentication.register.form.telegram_username.not_valid"),
      });
    }
    return toReturn;
  }, []);

  const manageSuccess = () =>
    setTimeout(() => {
      const newParams = new URLSearchParams(params);
      newParams.append("register", "true");
      redirect(`/login?${newParams.toString()}`);
    }, 200);

  const fiscalCodeRequired = [birthCountry, residenceCountry, citizenship].includes("IT");

  return (
    <div className="mx-auto w-full max-w-7xl">
      <h1 className="font-heading text-md mb-3 font-semibold">{t("authentication.register.title")}</h1>
      <DataForm
        checkFn={checkForm}
        className="vertical-list login-form"
        busy={loading}
        setBusy={setLoading}
        action={new RegisterFormAction()}
        onSuccess={manageSuccess}
        onFail={(err) => manageError(err)}
        hideSave
        resetOnFail={false}
      >
        {/* Ask user for username and password */}
        <FpInput
          fieldName="fursonaName"
          required
          inputType="text"
          helpText={t("authentication.register.form.nickname.help")}
          label={t("authentication.register.form.nickname.label")}
          placeholder={t("authentication.register.form.nickname.placeholder")}
        />
        <FpInput
          fieldName="email"
          required
          inputType="email"
          label={t("authentication.register.form.email.label")}
          placeholder={t("authentication.register.form.email.placeholder")}
        />
        <FpInput
          fieldName="confirmEmail"
          required
          inputType="email"
          label={t("authentication.register.form.confirm_email.label")}
          placeholder={t("authentication.register.form.confirm_email.placeholder")}
        />
        <FpInput
          fieldName="password"
          minLength={6}
          required
          inputType="password"
          helpText={t("authentication.register.form.password.help")}
          label={t("authentication.register.form.password.label")}
          placeholder={t("authentication.register.form.password.placeholder")}
        />
        <FpInput
          fieldName="confirmPassword"
          minLength={6}
          required
          inputType="password"
          helpText={t("authentication.register.form.confirm_password.help")}
          label={t("authentication.register.form.confirm_password.label")}
          placeholder={t("authentication.register.form.confirm_password.placeholder")}
        />
        <hr></hr>
        {/* Ask user for name data*/}
        <span className="title medium bold highlight">{t("authentication.register.form.section.personal_info")}</span>
        <div className="form-pair horizontal-list gap-4mm">
          <FpInput
            fieldName="firstName"
            required
            inputType="text"
            label={t("authentication.register.form.first_name.label")}
            placeholder={t("authentication.register.form.first_name.placeholder")}
          />
          <FpInput
            fieldName="lastName"
            required
            inputType="text"
            label={t("authentication.register.form.last_name.label")}
            placeholder={t("authentication.register.form.last_name.placeholder")}
          />
        </div>
        <div className="form-pair horizontal-list gap-4mm">
          <AutoInput
            fieldName="sex"
            required
            minDecodeSize={0}
            manager={new AutoInputSexManager()}
            label={t("authentication.register.form.sex.label")}
            helpText={t("authentication.register.form.sex.helptext")}
            placeholder={t("authentication.register.form.sex.placeholder")}
          />
          <AutoInput
            fieldName="gender"
            minDecodeSize={0}
            manager={new AutoInputGenderManager()}
            label={t("authentication.register.form.gender.label")}
            placeholder={t("authentication.register.form.gender.placeholder")}
          />
        </div>
        <div className="form-pair horizontal-list gap-4mm">
          <FpInput
            fieldName="allergies"
            inputType="text"
            label={t("authentication.register.form.allergies.label")}
            placeholder={t("authentication.register.form.allergies.placeholder")}
            maxLength={1000}
          />
        </div>
        <hr></hr>
        {/* Ask user for birth data*/}
        <span className="title medium bold highlight">{t("authentication.register.form.section.birth_data")}</span>
        <div className="form-pair horizontal-list gap-4mm">
          <FpInput
            fieldName="birthday"
            required
            inputType="date"
            min={MIN_DATE}
            max={today()}
            label={t("authentication.register.form.birthday.label")}
          />
          <AutoInput
            fieldName="birthCountry"
            required
            minDecodeSize={2}
            manager={new AutoInputCountriesManager()}
            onChange={(p) => setBirthCountry((firstOrUndefined(p.newValues) as AutoInputSearchResult)?.code)}
            label={t("authentication.register.form.birth_country.label")}
            placeholder={t("authentication.register.form.birth_country.placeholder")}
            emptyIfUnselected
          />
          <AutoInput
            fieldName="citizenship"
            required
            minDecodeSize={2}
            manager={new AutoInputCountriesManager()}
            onChange={(p) => setCitizenship((firstOrUndefined(p.newValues) as AutoInputSearchResult)?.code)}
            label={t("authentication.register.form.citizenship.label")}
            placeholder={t("authentication.register.form.citizenship.placeholder")}
            emptyIfUnselected
          />
        </div>
        {/* Show only if birth country is Italy */}
        <div className="form-pair horizontal-list gap-4mm">
          <FpInput
            fieldName="fiscalCode"
            required={fiscalCodeRequired}
            minLength={16}
            maxLength={16}
            inputType="text"
            disabled={!fiscalCodeRequired}
            pattern={/^[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]$/gim}
            label={t("authentication.register.form.fiscal_code.label")}
            placeholder={t("authentication.register.form.fiscal_code.placeholder")}
          />
        </div>
        <div className="form-pair horizontal-list gap-4mm">
          <AutoInput
            fieldName="birthRegion"
            minDecodeSize={2}
            manager={new AutoInputStatesManager()}
            param={birthCountry}
            paramRequired
            requiredIfPresent
            label={t("authentication.register.form.birth_region.label")}
            placeholder={t("authentication.register.form.birth_region.placeholder")}
            emptyIfUnselected
          />
          <FpInput
            fieldName="birthCity"
            required
            inputType="text"
            label={t("authentication.register.form.birth_city.label")}
            placeholder={t("authentication.register.form.birth_city.placeholder")}
          />
        </div>
        <span className="title average">{t("authentication.register.form.section.identity_data")}</span>
        <div className="form-pair horizontal-list gap-4mm">
          <FpSelect
            fieldName="idType"
            required
            items={idTypeAnswers}
            label={t("authentication.register.form.id_type.label")}
            itemExtractor={inputEntityCodeExtractor}
            placeholder={t("authentication.register.form.id_type.placeholder")}
          />
          <FpInput
            fieldName="idNumber"
            required
            inputType="text"
            label={t("authentication.register.form.id_number.label")}
            placeholder={t("authentication.register.form.id_number.placeholder")}
          />
        </div>
        <div className="form-pair horizontal-list gap-4mm">
          <FpInput
            fieldName="idIssuer"
            required
            inputType="text"
            label={t("authentication.register.form.id_issuer.label")}
            placeholder={t("authentication.register.form.id_issuer.placeholder")}
          />
          <FpInput
            fieldName="idExpiry"
            required
            inputType="date"
            min={MIN_DATE}
            max={MAX_DATE}
            label={t("authentication.register.form.id_expiry.label")}
            placeholder={t("authentication.register.form.id_expiry.placeholder")}
          />
        </div>
        <hr></hr>
        <span className="title medium bold highlight">{t("authentication.register.form.section.residence_data")}</span>
        <div className="form-pair horizontal-list gap-4mm">
          <AutoInput
            fieldName="residenceCountry"
            required
            minDecodeSize={2}
            manager={new AutoInputCountriesManager()}
            onChange={(p) => setResidenceCountry((firstOrUndefined(p.newValues) as AutoInputSearchResult)?.code)}
            label={t("authentication.register.form.residence_country.label")}
            placeholder={t("authentication.register.form.residence_country.placeholder")}
            emptyIfUnselected
          />
          <AutoInput
            fieldName="residenceRegion"
            minDecodeSize={2}
            manager={new AutoInputStatesManager()}
            param={residenceCountry}
            paramRequired
            requiredIfPresent
            label={t("authentication.register.form.residence_region.label")}
            placeholder={t("authentication.register.form.residence_region.placeholder")}
            emptyIfUnselected
          />
        </div>
        <div className="form-pair horizontal-list gap-4mm">
          <FpInput
            fieldName="residenceCity"
            required
            inputType="text"
            label={t("authentication.register.form.residence_city.label")}
            placeholder={t("authentication.register.form.residence_city.placeholder")}
          />
          <FpInput
            fieldName="residenceZipCode"
            required
            inputType="text"
            label={t("authentication.register.form.residence_zip_code.label")}
            placeholder={t("authentication.register.form.residence_zip_code.placeholder")}
          />
        </div>
        <div className="form-pair horizontal-list gap-4mm">
          <FpInput
            fieldName="residenceAddress"
            required
            inputType="text"
            label={t("authentication.register.form.residence_address.label")}
            placeholder={t("authentication.register.form.residence_address.placeholder")}
          />
        </div>
        <div className="form-pair horizontal-list gap-4mm">
          {/* Phone number */}
          <AutoInput
            fieldName="phonePrefix"
            required
            minDecodeSize={2}
            manager={new AutoInputCountriesManager(true)}
            label={t("authentication.register.form.phone_prefix.label")}
            placeholder={t("authentication.register.form.phone_prefix.placeholder")}
            idExtractor={(r) => extractPhonePrefix(r)}
            onChange={(p) => setPhonePrefix(extractPhonePrefix(firstOrUndefined(p.newValues) as CountrySearchResult))}
            emptyIfUnselected
          />
          <FpInput
            fieldName="phoneNumber"
            required
            inputType="text"
            label={t("authentication.register.form.phone_number.label")}
            placeholder={t("authentication.register.form.phone_number.placeholder")}
            style={{ flex: "2" }}
            minLength={2}
            prefix={phonePrefix}
          />
        </div>
        <div className="form-pair horizontal-list gap-4mm">
          {/* Telegram username */}
          <FpInput
            fieldName="telegramUsername"
            required
            inputType="text"
            pattern={telegramUsernameRegex}
            label={t("authentication.register.form.telegram_username.label")}
            placeholder={t("authentication.register.form.telegram_username.placeholder")}
            helpText={t("authentication.register.form.telegram_username.help")}
          />
          <FpSelect
            fieldName="shirtSize"
            required
            items={shirtSizeAnswers}
            label={t("authentication.register.form.shirt_size.label")}
            itemExtractor={inputEntityCodeExtractor}
            placeholder={t("authentication.register.form.shirt_size.placeholder")}
          />
        </div>
        <NoticeBox
          theme={NoticeTheme.FAQ}
          title={t("authentication.register.question.description_title")}
          className="descriptive"
        >
          {t("authentication.register.question.description")}
        </NoticeBox>
        <Checkbox fieldName="tosAccepted">
          {t.rich("authentication.register.form.disclaimer_tos.label", {
            terms: (chunks) => (
              <Link target="_blank" href={t("authentication.register.form.disclaimer_tos.link")} className="highlight underlined">
                {chunks}
              </Link>
            ),
          })}
        </Checkbox>
        <Checkbox fieldName="privacyAccepted">{t("authentication.register.form.disclaimer_data_protection.label")}</Checkbox>
        <div className="toolbar-bottom">
          <FpButton type="submit" icon="KEY">
            {t("authentication.register.register")}
          </FpButton>
        </div>
      </DataForm>
      <div>
        <Link href={`/login?${params.toString()}`} className="suggestion title small center text-muted-foreground underlined">
          {t("authentication.register.login_here")}
        </Link>
      </div>
    </div>
  );
}
