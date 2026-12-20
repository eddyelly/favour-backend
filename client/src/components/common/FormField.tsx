import { useId, type ReactElement, type ReactNode, cloneElement } from 'react';

interface FormFieldProps {
  label: ReactNode;
  children: ReactElement<{ id?: string }>;
  labelClassName?: string;
  className?: string;
}

/** Associates an existing native control with its visible label. */
export function FormField({ label, children, labelClassName = 'block text-xs font-semibold text-stone-700 mb-1', className }: FormFieldProps) {
  const generatedId = useId();
  const id = children.props.id || generatedId;
  return <div className={className}><label htmlFor={id} className={labelClassName}>{label}</label>{cloneElement(children, { id })}</div>;
}
