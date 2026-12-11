import { FormComponentBaseProps, useFieldContext } from "..";
import { Field, FieldDescription, FieldError, FieldLabel } from "../base";
import { ImageInput, ImageInputProps } from "../custom/imageInput";

type ImageInputFieldProps = FormComponentBaseProps & ImageInputProps;
export default function ImageInputField(props: Readonly<ImageInputFieldProps>) {
  const field = useFieldContext<File>();
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

  return (
    <Field data-invalid={isInvalid}>
      {props.label && (
        <FieldLabel aria-required={props.required} htmlFor={field.name}>
          {props.label}
        </FieldLabel>
      )}
      <ImageInput
        {...props}
        value={field.state.value ?? null}
        onValueChange={(v) => field.handleChange(v)}
        required={props.required}
        readOnly={props.readOnly}
        disabled={props.disabled}
      />
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
      {props.helpText && <FieldDescription>{props.helpText}</FieldDescription>}
    </Field>
  );
}
