import { ReactNode } from "react";

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

const EmptyState = ({ title, description, action }: EmptyStateProps) => (
  <section className="flex min-h-40 flex-col items-center justify-center gap-3 py-8 text-center">
    <h2 className="text-xl font-semibold">{title}</h2>
    {description && <p>{description}</p>}
    {action}
  </section>
);

export default EmptyState;
