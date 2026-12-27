import { useModalUpdate } from "@/components/context/modalProvider";
import { useUser } from "@/components/context/userProvider";
import ErrorMessage from "@/components/errorMessage";
import AutoInput from "@/components/input/autoInput";
import DataForm from "@/components/input/dataForm";
import FpInput from "@/components/input/fpInput";
import FpSelect from "@/components/input/fpSelect";
import { extractPhonePrefix } from "@/lib/api/authentication/register";
import { AutoInputCountriesManager, AutoInputStatesManager, CountrySearchResult } from "@/lib/api/geo";
import { Permissions } from "@/lib/api/permission";
import {
  AutoInputGenderManager,
  AutoInputSexManager,
  idTypeAnswers,
  shirtSizeAnswers,
  UpdatePersonalInfoAdminFormAction,
  UpdatePersonalInfoFormAction,
  UserPersonalInfo,
} from "@/lib/api/user";
import { inputEntityCodeExtractor, MAX_DATE_STR, MIN_DATE_STR } from "@/lib/components/input";
import { firstOrUndefined, stripProperties, today } from "@/lib/utils";
import { useTranslations } from "next-intl";
import { useMemo, useRef, useState } from "react";

export default function UserViewPersonalInfo({
  personalInformation,
  reloadData,
}: Readonly<{
  personalInformation: UserPersonalInfo;
  reloadData?: () => void;
}>) {
  const t = useTranslations();
  const { userDisplay } = useUser();
  // Personal info logic
  const formRef = useRef<HTMLFormElement>(null);
  const [personalInfoLoading, setPersonalInfoLoading] = useState(false);
  const [birthCountry, setBirthCountry] = useState<string | undefined>();
  const [citizenship, setCitizenship] = useState<string | undefined>();
  const [residenceCountry, setResidenceCountry] = useState<string>();
  const [phonePrefix, setPhonePrefix] = useState<string>();
  const fiscalCodeRequired = useMemo(
    () => [birthCountry, residenceCountry, citizenship].includes("IT"),
    [birthCountry, residenceCountry, citizenship]
  );
  const { showModal } = useModalUpdate();

  const hasAdminPermission = useMemo(
    () => (userDisplay?.permissions || []).includes(Permissions.CAN_MANAGE_USER_PUBLIC_INFO) ?? false,
    [userDisplay]
  );

  // Edit logic
  return (
    <>
      <DataForm
        className="user-view-personal-info rounded-m vertical-list gap-2mm"
        action={hasAdminPermission ? new UpdatePersonalInfoAdminFormAction() : new UpdatePersonalInfoFormAction()}
        busy={personalInfoLoading}
        setBusy={setPersonalInfoLoading}
        onSuccess={() => {
          if (reloadData) reloadData();
        }}
        onFail={(apiError) => showModal(t("common.error"), <ErrorMessage error={apiError} />, "ERROR")}
        formRef={formRef}
        initialEntity={stripProperties(personalInformation, ["lastUpdatedEventId"])}
        pathParams={hasAdminPermission ? { id: personalInformation.userId } : undefined}
      >
        <input type="hidden" name="id" value={personalInformation?.id ?? ""}></input>
        <input type="hidden" name="userId" value={personalInformation?.userId ?? ""}></input>
        <div className="form-pair horizontal-list gap-4mm">
          <FpInput
            fieldName="firstName"
            required
            inputType="text"
            label={t("authentication.register.form.first_name.label")}
            placeholder={t("authentication.register.form.first_name.placeholder")}
            initialValue={personalInformation?.firstName}
          />
          <FpInput
            fieldName="lastName"
            required
            inputType="text"
            label={t("authentication.register.form.last_name.label")}
            placeholder={t("authentication.register.form.last_name.placeholder")}
            initialValue={personalInformation?.lastName}
          />
        </div>
        <div className="form-pair horizontal-list gap-4mm">
          <AutoInput
            fieldName="sex"
            required
            minDecodeSize={0}
            manager={new AutoInputSexManager()}
            label={t("authentication.register.form.sex.label")}
            placeholder={t("authentication.register.form.sex.placeholder")}
            helpText={t("authentication.register.form.sex.helptext")}
            initialData={personalInformation?.sex ? [personalInformation?.sex] : undefined}
          />
          <AutoInput
            fieldName="gender"
            minDecodeSize={0}
            manager={new AutoInputGenderManager()}
            label={t("authentication.register.form.gender.label")}
            placeholder={t("authentication.register.form.gender.placeholder")}
            initialData={personalInformation?.gender ? [personalInformation?.gender] : undefined}
          />
        </div>
        <div className="form-pair horizontal-list gap-4mm">
          <FpInput
            fieldName="allergies"
            required={false}
            inputType="text"
            label={t("authentication.register.form.allergies.label")}
            placeholder={t("authentication.register.form.allergies.placeholder")}
            initialValue={personalInformation?.allergies}
          />
        </div>
        <span className="title average">{t("authentication.register.form.section.birth_data")}</span>
        <div className="form-pair horizontal-list gap-4mm">
          <AutoInput
            fieldName="birthCountry"
            required
            minDecodeSize={2}
            multiple={false}
            manager={new AutoInputCountriesManager()}
            onChange={(p) => setBirthCountry((firstOrUndefined(p.newValues) as CountrySearchResult)?.code)}
            label={t("authentication.register.form.birth_country.label")}
            placeholder={t("authentication.register.form.birth_country.placeholder")}
            initialData={personalInformation?.birthCountry ? [personalInformation?.birthCountry] : undefined}
          />
          <AutoInput
            fieldName="citizenship"
            required
            minDecodeSize={2}
            multiple={false}
            manager={new AutoInputCountriesManager()}
            onChange={(p) => setCitizenship((firstOrUndefined(p.newValues) as CountrySearchResult)?.code)}
            label={t("authentication.register.form.citizenship.label")}
            placeholder={t("authentication.register.form.citizenship.placeholder")}
            initialData={personalInformation?.citizenship ? [personalInformation?.citizenship] : undefined}
          />
          <FpInput
            fieldName="birthday"
            required
            inputType="date"
            min={MIN_DATE_STR}
            max={today()}
            label={t("authentication.register.form.birthday.label")}
            initialValue={personalInformation?.birthday}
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
            label={t("authentication.register.form.fiscal_code.label")}
            placeholder={t("authentication.register.form.fiscal_code.placeholder")}
            initialValue={fiscalCodeRequired ? personalInformation?.fiscalCode : ""}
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
            initialData={personalInformation?.birthRegion ? [personalInformation?.birthRegion] : undefined}
          />
          <FpInput
            fieldName="birthCity"
            required
            inputType="text"
            label={t("authentication.register.form.birth_city.label")}
            placeholder={t("authentication.register.form.birth_city.placeholder")}
            initialValue={personalInformation?.birthCity}
          />
        </div>
        <span className="title average">{t("authentication.register.form.section.identity_data")}</span>
        <div className="form-pair horizontal-list gap-4mm">
          <FpSelect
            fieldName="idType"
            required
            items={idTypeAnswers}
            itemExtractor={inputEntityCodeExtractor}
            label={t("authentication.register.form.id_type.label")}
            placeholder={t("authentication.register.form.id_type.placeholder")}
            initialValue={personalInformation?.idType}
          />
          <FpInput
            fieldName="idNumber"
            required
            inputType="text"
            label={t("authentication.register.form.id_number.label")}
            placeholder={t("authentication.register.form.id_number.placeholder")}
            initialValue={personalInformation?.idNumber}
          />
        </div>
        <div className="form-pair horizontal-list gap-4mm">
          <FpInput
            fieldName="idIssuer"
            required
            inputType="text"
            label={t("authentication.register.form.id_issuer.label")}
            placeholder={t("authentication.register.form.id_issuer.placeholder")}
            initialValue={personalInformation?.idIssuer}
          />
          <FpInput
            fieldName="idExpiry"
            required
            inputType="date"
            min={MIN_DATE_STR}
            max={MAX_DATE_STR}
            label={t("authentication.register.form.id_expiry.label")}
            placeholder={t("authentication.register.form.id_expiry.placeholder")}
            initialValue={personalInformation?.idExpiry}
          />
        </div>
        <span className="title average">{t("authentication.register.form.section.residence_data")}</span>
        <div className="form-pair horizontal-list gap-4mm">
          <AutoInput
            fieldName="residenceCountry"
            required
            minDecodeSize={2}
            manager={new AutoInputCountriesManager()}
            label={t("authentication.register.form.residence_country.label")}
            onChange={(p) => setResidenceCountry((firstOrUndefined(p.newValues) as CountrySearchResult)?.code)}
            placeholder={t("authentication.register.form.residence_country.placeholder")}
            initialData={personalInformation?.residenceCountry ? [personalInformation?.residenceCountry] : undefined}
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
            initialData={personalInformation?.residenceRegion ? [personalInformation?.residenceRegion] : undefined}
          />
        </div>
        <div className="form-pair horizontal-list gap-4mm">
          <FpInput
            fieldName="residenceCity"
            required
            inputType="text"
            label={t("authentication.register.form.residence_city.label")}
            placeholder={t("authentication.register.form.residence_city.placeholder")}
            initialValue={personalInformation?.residenceCity}
          />
          <FpInput
            fieldName="residenceZipCode"
            required
            inputType="text"
            label={t("authentication.register.form.residence_zip_code.label")}
            placeholder={t("authentication.register.form.residence_zip_code.placeholder")}
            initialValue={personalInformation?.residenceZipCode}
          />
        </div>
        <div className="form-pair horizontal-list gap-4mm">
          <FpInput
            fieldName="residenceAddress"
            required
            inputType="text"
            label={t("authentication.register.form.residence_address.label")}
            placeholder={t("authentication.register.form.residence_address.placeholder")}
            initialValue={personalInformation?.residenceAddress}
          />
        </div>
        <span className="title average">{t("authentication.register.form.section.contact_data")}</span>
        <div className="form-pair horizontal-list gap-4mm">
          {/* Phone number */}
          <AutoInput
            fieldName="phonePrefix"
            required
            minDecodeSize={2}
            manager={new AutoInputCountriesManager(true)}
            label={t("authentication.register.form.phone_prefix.label")}
            onChange={(p) => setPhonePrefix(extractPhonePrefix(firstOrUndefined(p.newValues) as CountrySearchResult))}
            placeholder={t("authentication.register.form.phone_prefix.placeholder")}
            idExtractor={(r) => (r as CountrySearchResult).phonePrefix ?? ""}
            initialData={personalInformation?.prefixPhoneNumber ? [personalInformation?.prefixPhoneNumber] : undefined}
          />
          <FpInput
            fieldName="phoneNumber"
            required
            inputType="text"
            label={t("authentication.register.form.phone_number.label")}
            placeholder={t("authentication.register.form.phone_number.placeholder")}
            style={{ flex: "2" }}
            initialValue={personalInformation?.phoneNumber}
            prefix={phonePrefix}
          />
        </div>
        <div className="form-pair horizontal-list gap-4mm">
          {/* Telegram username */}
          <FpInput
            fieldName="telegramUsername"
            required
            inputType="text"
            pattern={/^@?[a-zA-Z0-9_]{5,32}$/i}
            label={t("authentication.register.form.telegram_username.label")}
            placeholder={t("authentication.register.form.telegram_username.placeholder")}
            helpText={t("authentication.register.form.telegram_username.help")}
            initialValue={personalInformation?.telegramUsername}
          />
          <FpSelect
            fieldName="shirtSize"
            required
            items={shirtSizeAnswers}
            itemExtractor={inputEntityCodeExtractor}
            label={t("authentication.register.form.shirt_size.label")}
            placeholder={t("authentication.register.form.shirt_size.placeholder")}
            initialValue={personalInformation?.shirtSize}
          />
        </div>
      </DataForm>
    </>
  );
}
