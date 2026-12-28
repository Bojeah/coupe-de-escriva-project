import { FormEvent, useState } from "react";
import axios from "axios";
import { Link, useSearchParams } from "react-router-dom";
import { proxyAddress } from "../../utils/constants";
import FormField from "../../components/ui/FormField";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const [password, setPassword] = useState("");
  const [cpassword, setCpassword] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [confirmError, setConfirmError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [messageIsError, setMessageIsError] = useState(false);
  const hasResetCode = Boolean(searchParams.get("id") && searchParams.get("code"));

  const validatePassword = (value: string) =>
    value.length >= 5 ? "" : "Use at least 5 characters.";
  const validateConfirmation = (value: string, nextPassword = password) =>
    value === nextPassword ? "" : "Passwords do not match.";

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const nextPasswordError = validatePassword(password);
    const nextConfirmError = validateConfirmation(cpassword);
    setPasswordError(nextPasswordError);
    setConfirmError(nextConfirmError);
    if (nextPasswordError || nextConfirmError) {
      document
        .getElementById(nextPasswordError ? "reset-password" : "reset-confirm-password")
        ?.focus();
      return;
    }
    if (!hasResetCode) {
      setMessage("This reset link is incomplete. Request a new reset email.");
      setMessageIsError(true);
      return;
    }

    setSubmitting(true);
    setMessage("");
    try {
      await axios.post<{ msg: string }>(
        `${proxyAddress}/user/change-password`,
        {
          id: searchParams.get("id"),
          code: searchParams.get("code"),
          password,
          cpassword,
        }
      );
      setMessage("Your password has been changed. You can now sign in.");
      setMessageIsError(false);
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response?.status === 429) {
        setMessage("Too many attempts. Wait a few minutes, then try again.");
      } else if (axios.isAxiosError(error) && !error.response) {
        setMessage("We couldn't update your password. Check your connection and try again.");
      } else {
        setMessage("This reset link is invalid or expired. Request a new reset email.");
      }
      setMessageIsError(true);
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
        <h1 className="text-2xl font-bold">Reset password</h1>
        <FormField id="reset-password" label="New password" hint="Use at least 5 characters." error={passwordError}>
          <div className="relative">
            <Input
              id="reset-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              aria-describedby={passwordError ? "reset-password-error" : "reset-password-hint"}
              aria-invalid={Boolean(passwordError)}
              value={password}
              onBlur={() => setPasswordError(validatePassword(password))}
              onChange={(event) => {
                const nextPassword = event.target.value;
                setPassword(nextPassword);
                if (passwordError) setPasswordError(validatePassword(nextPassword));
                if (confirmError) setConfirmError(validateConfirmation(cpassword, nextPassword));
              }}
              className="pr-16"
            />
            <button
              type="button"
              className="absolute inset-y-0 right-2 flex min-h-11 min-w-11 items-center justify-center rounded px-2 text-sm font-medium"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide new password" : "Show new password"}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </FormField>
        <FormField id="reset-confirm-password" label="Confirm password" error={confirmError}>
          <div className="relative">
            <Input
              id="reset-confirm-password"
              name="cpassword"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              aria-describedby={confirmError ? "reset-confirm-password-error" : undefined}
              aria-invalid={Boolean(confirmError)}
              value={cpassword}
              onBlur={() => setConfirmError(validateConfirmation(cpassword))}
              onChange={(event) => {
                const nextValue = event.target.value;
                setCpassword(nextValue);
                if (confirmError) setConfirmError(validateConfirmation(nextValue));
              }}
              className="pr-16"
            />
            <button
              type="button"
              className="absolute inset-y-0 right-2 flex min-h-11 min-w-11 items-center justify-center rounded px-2 text-sm font-medium"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
            >
              {showConfirmPassword ? "Hide" : "Show"}
            </button>
          </div>
        </FormField>
        {!hasResetCode && <p role="alert">This reset link is incomplete. Request a new reset email.</p>}
        {message && <p role={messageIsError ? "alert" : "status"}>{message}</p>}
        <Button
          type="submit"
          loading={submitting}
          loadingLabel="Changing password..."
          disabled={!hasResetCode}
          className="bg-custom-primary-1 text-white rounded px-4 py-2 min-h-11 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Change password
        </Button>
        <Link to="/login" className="text-custom-primary-1">
          Back to login
        </Link>
        {!hasResetCode && <Link to="/recover-password" className="text-custom-primary-1">Request a new reset email</Link>}
      </form>
    </main>
  );
};

export default ResetPassword;
