import { InputGroupInput } from "@/components/common";
import { HTMLInputTypeAttribute } from "react";
import { FormComponentBaseProps, useFieldContext } from "..";
import { Field, FieldDescription, FieldError, FieldLabel, InputGroup } from "../base";

type TextFieldProps = FormComponentBaseProps &
  React.ComponentProps<"input"> & {
    type?: HTMLInputTypeAttribute;
  };

export default function InputGroupField(props: Readonly<TextFieldProps & { children?: React.ReactNode }>) {
  const field = useFieldContext<string>();
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

  return (
    <Field data-invalid={isInvalid}>
      {props.label && <FieldLabel htmlFor={field.name}>{props.label}</FieldLabel>}
      <InputGroup className={props.className}>
        <InputGroupInput
          className={props.className}
          id={field.name}
          name={field.name}
          value={field.state.value}
          onBlur={field.handleBlur}
          onChange={(e) => field.handleChange(e.target.value)}
          type={props.type}
          autoComplete={props.autoComplete}
          placeholder={props.placeholder}
          required={props.required}
          readOnly={props.readOnly}
          disabled={props.disabled}
        />
        {props.children}
      </InputGroup>
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
      {props.helpText && <FieldDescription>{props.helpText}</FieldDescription>}
    </Field>
  );
}
