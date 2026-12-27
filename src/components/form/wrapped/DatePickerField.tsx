"use client";

import { CalendarIcon } from "lucide-react";
import * as React from "react";

import { Calendar, InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/common";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { MAX_DATE } from "@/lib/components/input";
import { format, isValid, parse } from "date-fns";
import { useTranslations } from "next-intl";
import { Matcher } from "react-day-picker";
import { FormComponentBaseProps, useFieldContext } from "..";

type DatePickerProps = FormComponentBaseProps &
  React.ComponentProps<"input"> & {
    disabledDates?: Matcher | Matcher[];
  };

const DATE_FORMAT = "dd/MM/yyyy";

export function DatePickerField(props: Readonly<DatePickerProps>) {
  const field = useFieldContext<Date | null>();
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

  const t = useTranslations();
  const [open, setOpen] = React.useState(false);
  const [month, setMonth] = React.useState<Date | null>(field.state.value);

  const [inputValue, setInputValue] = React.useState(field.state.value ? format(field.state.value, DATE_FORMAT) : "");

  const onInputValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);

    if (value.length === 10) {
      const date = parse(value, DATE_FORMAT, new Date());

      if (isValid(date) && format(date, DATE_FORMAT) === value) {
        field.handleChange(date);
        setMonth(date);
      }
    }

    if (!value) {
      field.handleChange(null);
    }
  };

  const onBlur = () => {
    const date = parse(inputValue, DATE_FORMAT, new Date());

    if (inputValue && isValid(date) && format(date, DATE_FORMAT) === inputValue) {
      field.handleChange(date);
    }
  };

  return (
    <Field data-invalid={isInvalid}>
      {props.label && <FieldLabel htmlFor={field.name}>{props.label}</FieldLabel>}
      <InputGroup>
        <InputGroupInput
          aria-invalid={isInvalid}
          id={field.name}
          value={inputValue}
          placeholder={props.placeholder ?? DATE_FORMAT}
          onChange={onInputValueChange}
          onBlur={onBlur}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setOpen(true);
            }
          }}
        />
        <InputGroupAddon align="inline-end">
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
              render={
                <InputGroupButton
                  type="button"
                  id="date-picker"
                  variant="ghost"
                  size="icon-xs"
                  aria-label={t("components.date_picker.select_date")}
                >
                  <CalendarIcon />
                  <span className="sr-only">{t("components.date_picker.select_date")}</span>
                </InputGroupButton>
              }
            />
            <PopoverContent
              initialFocus={false}
              className="h-82.5 w-auto overflow-hidden p-0"
              align="end"
              side="bottom"
              alignOffset={-8}
              sideOffset={10}
            >
              <Calendar
                className="h-full"
                mode="single"
                selected={field.state.value ?? undefined}
                month={month ?? undefined}
                onMonthChange={setMonth}
                captionLayout="dropdown"
                disabled={props.disabledDates}
                onSelect={(date) => {
                  if (date) {
                    field.handleChange(date);
                    setInputValue(format(date, DATE_FORMAT));
                    setMonth(date);
                    setOpen(false);
                  }
                }}
                endMonth={MAX_DATE}
              />
            </PopoverContent>
          </Popover>
        </InputGroupAddon>
      </InputGroup>
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
      {props.helpText && <FieldDescription>{props.helpText}</FieldDescription>}
    </Field>
  );
}
