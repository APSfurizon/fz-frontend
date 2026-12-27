import { SelectTrigger, SelectValue } from "@/components/ui/select";
import { SelectRoot } from "@base-ui/react";
import { FormComponentBaseProps, useFieldContext } from "..";
import { Field, FieldDescription, FieldError, FieldLabel, Select } from "../base";

type SelectFieldProps<Value, Multiple extends boolean | undefined = false> = FormComponentBaseProps &
  SelectRoot.Props<Value, Multiple>;

export default function SelectField<Value, Multiple extends boolean | undefined = false>(
  props: Readonly<SelectFieldProps<Value, Multiple>>
) {
  const field = useFieldContext<Value>();
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

  return (
    <Field data-invalid={isInvalid}>
      {props.label && <FieldLabel htmlFor={field.name}>{props.label}</FieldLabel>}
      <Select
        id={field.name}
        name={field.name}
        value={field.state.value}
        onValueChange={(e) => field.handleChange(e!)}
        autoComplete={props.autoComplete}
        required={props.required}
        readOnly={props.readOnly}
        disabled={props.disabled}
        itemToStringLabel={props.itemToStringLabel}
        items={props.items}
      >
        <SelectTrigger id={field.name} aria-invalid={isInvalid} onBlur={field.handleBlur}>
          <SelectValue placeholder={props.placeholder} />
        </SelectTrigger>
        {props.children}
      </Select>
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
      {props.helpText && <FieldDescription>{props.helpText}</FieldDescription>}
    </Field>
  );
}
