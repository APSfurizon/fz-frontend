import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import React from "react";
import { FormComponentBaseProps, useFieldContext } from "..";
import { Checkbox, Field, FieldDescription, FieldError, FieldLabel } from "../base";

type CheckboxFieldProps = Omit<FormComponentBaseProps, "label"> & CheckboxPrimitive.Root.Props & { label?: React.ReactNode };

export default function CheckboxField({ className, ...props }: Readonly<CheckboxFieldProps>) {
  const field = useFieldContext<boolean>();
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

  return (
    <Field data-invalid={isInvalid}>
      <div className="grid grid-cols-[min-content_auto] gap-2">
        <Checkbox
          {...props}
          onCheckedChange={field.handleChange}
          onBlur={field.handleBlur}
          id={field.name}
          name={field.name}
          checked={field.state.value}
          className={className}
          required={props.required}
          readOnly={props.readOnly}
          disabled={props.disabled}
          aria-invalid={isInvalid}
        />
        {props.label && <FieldLabel htmlFor={field.name}>{props.label}</FieldLabel>}
      </div>
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
      {props.helpText && <FieldDescription>{props.helpText}</FieldDescription>}
    </Field>
  );
}
