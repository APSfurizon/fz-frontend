import { SelectGroup, SelectItem } from "@/components/ui/select";
import { AutoInputSearchResult } from "@/lib/components/autoInput";
import {
  BookOpenCheck,
  Car,
  CircleQuestionMark,
  CircleSmall,
  IdCard,
  Mars,
  MessageCircleQuestionMark,
  NonBinary,
  Rainbow,
  Transgender,
  Venus,
  VenusAndMars,
  Waves,
  X,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { JSX } from "react/jsx-runtime";

type SelectOptions = {
  value: string;
  label: string;
  icon?: JSX.Element;
};

function useSexOptions(): SelectOptions[] {
  const t = useTranslations();

  return [
    {
      value: "m",
      label: t("common.user.sex.male"),
      icon: <Mars />,
    },
    {
      value: "f",
      label: t("common.user.sex.female"),
      icon: <Venus />,
    },
  ];
}

function useGenderOptions(): SelectOptions[] {
  const t = useTranslations();

  return [
    {
      value: "CisMan",
      label: t("common.user.gender.cis_man"),
      icon: <Mars />,
    },
    {
      value: "CisWoman",
      label: t("common.user.gender.cis_woman"),
      icon: <Venus />,
    },
    {
      value: "TransMan",
      label: t("common.user.gender.trans_man"),
      icon: <Transgender />,
    },
    {
      value: "TransWoman",
      label: t("common.user.gender.trans_woman"),
      icon: <Transgender />,
    },
    {
      value: "Agender",
      label: t("common.user.gender.agender"),
      icon: <CircleSmall />,
    },
    {
      value: "BiGender",
      label: t("common.user.gender.bi_gender"),
      icon: <VenusAndMars />,
    },
    {
      value: "Genderfluid",
      label: t("common.user.gender.genderfluid"),
      icon: <Waves />,
    },
    {
      value: "Questioning",
      label: t("common.user.gender.questioning"),
      icon: <MessageCircleQuestionMark />,
    },
    {
      value: "Queer",
      label: t("common.user.gender.queer"),
      icon: <Rainbow />,
    },
    {
      value: "NonBinary",
      label: t("common.user.gender.non_binary"),
      icon: <NonBinary />,
    },
    {
      value: "DemiBoy",
      label: t("common.user.gender.demi_boy"),
      icon: <Mars />,
    },
    {
      value: "DemiGirl",
      label: t("common.user.gender.demi_girl"),
      icon: <Venus />,
    },
    {
      value: "Intersex",
      label: t("common.user.gender.intersex"),
      icon: <VenusAndMars />,
    },
    {
      value: "NoAnswer",
      label: t("common.user.gender.noi_answer"),
      icon: <X />,
    },
    {
      value: "NotListed",
      label: t("common.user.gender.not_listed"),
      icon: <CircleQuestionMark />,
    },
  ];
}

function useIDTypeOptions(): SelectOptions[] {
  const t = useTranslations();

  return [
    {
      value: "id_card",
      label: t("common.user.id_type.id_card"),
      icon: <IdCard />,
    },
    {
      value: "driver_license",
      label: t("common.user.id_type.driver_license"),
      icon: <Car />,
    },
    {
      value: "passport",
      label: t("common.user.id_type.passport"),
      icon: <BookOpenCheck />,
    },
  ];
}

function useShirtSizeOptions(): SelectOptions[] {
  const t = useTranslations();

  return [
    { value: "xs", label: t("common.user.shirt_size.xs") },
    { value: "s", label: t("common.user.shirt_size.s") },
    { value: "m", label: t("common.user.shirt_size.m") },
    { value: "l", label: t("common.user.shirt_size.l") },
    { value: "xl", label: t("common.user.shirt_size.xl") },
    { value: "xxl", label: t("common.user.shirt_size.xxl") },
    { value: "3xl", label: t("common.user.shirt_size.3xl") },
  ];
}

function SelectOptions({ items }: Readonly<{ items: SelectOptions[] }>) {
  return (
    <SelectGroup>
      {items.map((opt) => (
        <SelectItem value={opt.value} label={opt.label} key={opt.value}>
          {opt.icon}
          {opt.label}
        </SelectItem>
      ))}
    </SelectGroup>
  );
}

function toSelectOptions(locale: string, objects: AutoInputSearchResult[]): SelectOptions[] {
  return objects.map(
    (obj) =>
      ({
        label: obj.getDescription(locale),
        value: obj.code,
      }) as SelectOptions
  );
}

export { SelectOptions, toSelectOptions, useGenderOptions, useIDTypeOptions, useSexOptions, useShirtSizeOptions };
