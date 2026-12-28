import { ReactNode } from "react";

interface FormFieldProps {
  id: string;
  label: string;
  error?: string;
  optional?: boolean;
  children: ReactNode;
  hint?: ReactNode;
  layout?: "column" | "row";
}

const FormField = ({
  id,
  label,
  error,
  optional = false,
  hint,
  layout = "column",
  children,
}: FormFieldProps) => {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const isRow = layout === "row";

  return (
    <div className={`flex w-full gap-3 ${isRow ? "flex-col md:flex-row md:gap-0" : "flex-col gap-2"}`}>
      <label htmlFor={id} className={`text-sm font-medium text-slate-700 ${isRow ? "md:w-40 md:pt-2" : ""}`}>
        {label}
        {optional && <span className="ml-1 font-normal">(optional)</span>}
      </label>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        {hint && (
          <p id={hintId} className="text-sm text-slate-700">
            {hint}
          </p>
        )}
        {children}
        {error && (
          <p id={errorId} role="alert" className="text-sm text-custom-danger">
            {error}
          </p>
        )}
      </div>
    </div>
  );
};

export default FormField;
