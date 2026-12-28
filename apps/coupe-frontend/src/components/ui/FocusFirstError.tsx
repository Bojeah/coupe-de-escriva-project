import { useEffect } from "react";
import { FormikValues, useFormikContext } from "formik";

const FocusFirstError = () => {
  const { submitCount, errors, isValidating } =
    useFormikContext<FormikValues>();

  useEffect(() => {
    if (submitCount === 0 || isValidating || Object.keys(errors).length === 0) {
      return;
    }

    document
      .querySelector<HTMLElement>('[aria-invalid="true"]')
      ?.focus();
  }, [errors, isValidating, submitCount]);

  return null;
};

export default FocusFirstError;
