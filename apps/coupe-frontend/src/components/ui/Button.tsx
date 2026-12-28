import { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  loadingLabel?: string;
  children: ReactNode;
}

const Button = ({
  loading = false,
  loadingLabel,
  children,
  disabled,
  type = "button",
  ...props
}: ButtonProps) => (
  <button
    {...props}
    type={type}
    disabled={disabled || loading}
    aria-busy={loading || undefined}
  >
    {loading ? loadingLabel || "Working..." : children}
  </button>
);

export default Button;
