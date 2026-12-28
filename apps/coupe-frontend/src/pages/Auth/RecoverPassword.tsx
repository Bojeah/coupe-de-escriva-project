import { FormEvent, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { proxyAddress } from "../../utils/constants";
import FormField from "../../components/ui/FormField";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";

const RecoverPassword = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [messageIsError, setMessageIsError] = useState(false);

  const validateEmail = (value: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? "" : "Enter a valid email address.";

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const validationMessage = validateEmail(email);
    setEmailError(validationMessage);
    if (validationMessage) {
      document.getElementById("recover-email")?.focus();
      return;
    }

    setSubmitting(true);
    setMessage("");
    try {
      await axios.post<{ msg: string }>(
        `${proxyAddress}/user/request-password`,
        { email }
      );
      setMessage("If an account exists for this email, reset instructions are on the way. Check your inbox and spam folder.");
      setMessageIsError(false);
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response?.status === 429) {
        setMessage("Too many requests. Wait a few minutes, then try again.");
        setMessageIsError(true);
      } else if (axios.isAxiosError(error) && (!error.response || error.code === "ECONNABORTED")) {
        setMessage("We couldn't send that right now. Check your connection and try again.");
        setMessageIsError(true);
      } else if (axios.isAxiosError(error) && error.response && error.response.status >= 500) {
        setMessage("Something went wrong on our side. Please try again in a few minutes.");
        setMessageIsError(true);
      } else {
        setMessage("If an account exists for this email, reset instructions are on the way. Check your inbox and spam folder.");
        setMessageIsError(false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="w-full max-w-md flex flex-col gap-4 border rounded-lg p-6"
      >
        <h1 className="text-2xl font-bold">Recover password</h1>
        <FormField id="recover-email" label="Email" error={emailError}>
          <Input
            id="recover-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            aria-describedby={emailError ? "recover-email-error" : undefined}
            aria-invalid={Boolean(emailError)}
            value={email}
            onBlur={() => setEmailError(email ? validateEmail(email) : "Enter your email address.")}
            onChange={(event) => {
              const nextEmail = event.target.value;
              setEmail(nextEmail);
              if (emailError) setEmailError(validateEmail(nextEmail));
            }}
          />
        </FormField>
        {message && <p role={messageIsError ? "alert" : "status"}>{message}</p>}
        <Button
          type="submit"
          loading={submitting}
          loadingLabel="Sending reset instructions..."
          className="bg-custom-primary-1 text-white rounded px-4 py-2"
        >
          Send reset instructions
        </Button>
        <Link to="/login" className="text-custom-primary-1">
          Back to login
        </Link>
      </form>
    </main>
  );
};

export default RecoverPassword;
