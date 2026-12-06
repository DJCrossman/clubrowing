'use client';

import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { DevTool } from '@hookform/devtools';
import * as React from 'react';
import { createPortal } from 'react-dom';
import {
  Controller,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
  FormProvider,
  useFormContext,
  useFormState,
} from 'react-hook-form';

import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

const FormDevTools = () => {
  const form = useFormContext();
  if (typeof window === 'undefined') {
    return null;
  }
  const isLocalhost = window.location.hostname === 'localhost';
  if (!isLocalhost) {
    return null;
  }
  return createPortal(<DevTool control={form.control} />, document.body);
};

function HiddenFormMessage() {
  const form = useFormContext();

  if (typeof window === 'undefined') {
    return null;
  }
  const errors = Object.entries(form.formState.errors || {});

  const isLocalhost = window.location.hostname === 'localhost';
  if (!isLocalhost) {
    return null;
  }

  if (
    form.formState.isSubmitSuccessful ||
    form.formState.isSubmitting ||
    !form.formState.isSubmitted ||
    errors.length === 0
  ) {
    return null;
  }

  return (
    <p data-slot="form-message" className="text-destructive text-sm mb-4">
      Some unexpected error occurred:
      <details>
        <summary>See details</summary>
        <ul className="list-disc pl-4">
          {errors.map(([name, error]) => (
            <li key={name}>
              {name}: {JSON.stringify(error)}
            </li>
          ))}
        </ul>
      </details>
    </p>
  );
}

const Form = <
  TFieldValues extends FieldValues,
  TContext = any,
  TTransformedValues = TFieldValues,
>({
  children,
  ...rest
}: React.PropsWithChildren<
  React.ComponentProps<
    typeof FormProvider<TFieldValues, TContext, TTransformedValues>
  >
>) => (
  <FormProvider<TFieldValues, TContext, TTransformedValues> {...rest}>
    <HiddenFormMessage />
    {children}
    <FormDevTools />
  </FormProvider>
);

type FormFieldContextValue<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = {
  name: TName;
};

const FormFieldContext = React.createContext<FormFieldContextValue>(
  {} as FormFieldContextValue,
);

const FormField = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  ...props
}: ControllerProps<TFieldValues, TName>) => {
  return (
    <FormFieldContext.Provider value={{ name: props.name }}>
      <Controller {...props} />
    </FormFieldContext.Provider>
  );
};

const useFormField = () => {
  const fieldContext = React.useContext(FormFieldContext);
  const itemContext = React.useContext(FormItemContext);
  const { getFieldState } = useFormContext();
  const formState = useFormState({ name: fieldContext.name });
  const fieldState = getFieldState(fieldContext.name, formState);

  if (!fieldContext) {
    throw new Error('useFormField should be used within <FormField>');
  }

  const { id } = itemContext;

  return {
    id,
    name: fieldContext.name,
    formItemId: `${id}-form-item`,
    formDescriptionId: `${id}-form-item-description`,
    formMessageId: `${id}-form-item-message`,
    ...fieldState,
  };
};

type FormItemContextValue = {
  id: string;
};

const FormItemContext = React.createContext<FormItemContextValue>(
  {} as FormItemContextValue,
);

function FormItem({ className, ...props }: React.ComponentProps<'div'>) {
  const id = React.useId();

  return (
    <FormItemContext.Provider value={{ id }}>
      <div
        data-slot="form-item"
        className={cn('grid gap-1.5', className)}
        {...props}
      />
    </FormItemContext.Provider>
  );
}

function FormLabel({
  className,
  isRequired,
  children,
  ...props
}: React.ComponentProps<typeof Label> & {
  isRequired?: boolean;
}) {
  const { error, formItemId } = useFormField();

  return (
    <Label
      data-slot="form-label"
      data-error={!!error}
      className={cn(
        'text-[13px] leading-none font-semibold text-subtle-foreground data-[error=true]:text-destructive',
        className,
      )}
      htmlFor={formItemId}
      {...props}
    >
      {children}
      {isRequired && (
        <span aria-hidden className="-ml-1.5 text-destructive">
          *
        </span>
      )}
    </Label>
  );
}

function FormControl({ children, ...props }: React.ComponentProps<'div'>) {
  const { error, formItemId, formDescriptionId, formMessageId } =
    useFormField();
  const child = React.isValidElement(children) ? children : undefined;

  return useRender({
    defaultTagName: 'div',
    render: child,
    props: mergeProps<'div'>(
      {
        'data-slot': 'form-control',
        id: formItemId,
        'aria-describedby': !error
          ? `${formDescriptionId}`
          : `${formDescriptionId} ${formMessageId}`,
        'aria-invalid': !!error,
      } as React.ComponentProps<'div'>,
      child ? props : { ...props, children },
    ),
  });
}

function FormDescription({ className, ...props }: React.ComponentProps<'p'>) {
  const { formDescriptionId } = useFormField();

  return (
    <p
      data-slot="form-description"
      id={formDescriptionId}
      className={cn('text-muted-foreground text-sm', className)}
      {...props}
    />
  );
}

function FormMessage({ className, ...props }: React.ComponentProps<'p'>) {
  const { error, formMessageId } = useFormField();
  const body = error ? String(error?.message ?? '') : props.children;

  if (!body) {
    return null;
  }

  return (
    <p
      data-slot="form-message"
      id={formMessageId}
      className={cn('text-destructive text-sm', className)}
      {...props}
    >
      {body}
    </p>
  );
}

export {
  useFormField,
  Form,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
  FormField,
};
