import { ReactNode } from "react";

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
  headingLevel?: "h1" | "h2";
}

const EmptyState = ({
  title,
  description,
  action,
  headingLevel = "h2",
}: EmptyStateProps) => {
  const Heading = headingLevel;
  return (
    <section className="flex min-h-40 flex-col items-center justify-center gap-3 py-8 text-center">
      <Heading className="text-xl font-semibold">{title}</Heading>
      {description && <p>{description}</p>}
      {action}
    </section>
  );
};

export default EmptyState;
