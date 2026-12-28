import Button from "./Button";

interface RequestErrorProps {
  onRetry: () => void;
  message?: string;
}

const RequestError = ({
  onRetry,
  message = "We couldn't load this information. Check your connection and try again.",
}: RequestErrorProps) => (
  <section
    className="flex min-h-40 flex-col items-center justify-center gap-4 py-8 text-center"
    role="alert"
  >
    <p>{message}</p>
    <Button
      className="min-h-11 rounded-lg border border-custom-primary-1 px-4 py-2 text-custom-primary-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-custom-primary-1"
      onClick={onRetry}
    >
      Try again
    </Button>
  </section>
);

export default RequestError;
