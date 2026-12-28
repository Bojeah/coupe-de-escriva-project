import { useCallback, useRef, useState } from "react";
import AddItemSuccessModal from "./AddItemSuccessModal";
import AddItemErrorModal from "./AddItemErrorModal";
import Dialog from "./ui/Dialog";
import Button from "./ui/Button";
import { getApiErrorMessage } from "../utils/constants";

interface ConfirmationModalProps {
  openModal: boolean;
  setOpenModal: (open: boolean) => void;
  confirmationFunction: () => Promise<{ data?: unknown; error?: unknown }>;
  isLoading?: boolean;
  message: string;
  actionLabel: string;
  successMessage: string;
}

const DEFAULT_ERROR_MESSAGE =
  "We couldn't complete this action. Check your connection and try again.";

const ConfirmationModal = ({
  openModal,
  setOpenModal,
  confirmationFunction,
  isLoading,
  message,
  actionLabel,
  successMessage,
}: ConfirmationModalProps) => {
  const [isConfirmationLoading, setIsConfirmationLoading] = useState(false);
  const [openStatusModal, setOpenStatusModal] = useState(false);
  const [openStatussModal, setOpenStatussModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState(DEFAULT_ERROR_MESSAGE);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  const handleConfirmationFunction = useCallback(async () => {
    setIsConfirmationLoading(true);

    try {
      const response = await confirmationFunction();

      if (response?.data) {
        setOpenStatusModal(true);
      }

      if (response?.error) {
        setErrorMessage(
          getApiErrorMessage(response.error) ?? DEFAULT_ERROR_MESSAGE
        );
        setOpenStatussModal(true);
      }
    } catch (error) {
      console.error(error);
      setErrorMessage(getApiErrorMessage(error) ?? DEFAULT_ERROR_MESSAGE);
      setOpenStatussModal(true);
    } finally {
      setIsConfirmationLoading(false);
    }
  }, [confirmationFunction]);

  const busy = Boolean(isLoading || isConfirmationLoading);

  return (
    <>
      <Dialog
        dismissible
        size={"lg"}
        open={openModal}
        onClose={() => setOpenModal(false)}
        title="Confirm match action"
        initialFocus={cancelButtonRef}
      >
        <div className="flex flex-col justify-center gap-8 px-8 pb-8 pt-6">
          <p className="font-semibold text-base text-black">{message}</p>
        </div>

        <div className="flex w-full flex-col-reverse gap-4 px-6 pb-6 sm:flex-row sm:justify-between">
          <button
            ref={cancelButtonRef}
            type="button"
            className="font-semibold rounded-[0.5125rem] text-custom-primary-1 w-full sm:w-60 min-h-11 px-4 justify-center items-center hover:bg-white hover:border border-3 hover:border-custom-primary-1 hover:text-custom-primary-1"
            onClick={() => setOpenModal(false)}
          >
            Cancel
          </button>
          <Button
            type="button"
            className={`${
              busy ? "bg-white border-custom-primary-1 text-custom-primary-1" : "bg-custom-primary-1 border-white text-white"
            } font-semibold rounded-[0.5125rem] w-full sm:w-60 min-h-11 px-4 justify-center items-center hover:bg-custom-primary-2 hover:border border-3 hover:border-white hover:text-white`}
            loading={busy}
            loadingLabel={`${actionLabel}...`}
            onClick={handleConfirmationFunction}
          >
            {actionLabel}
          </Button>
        </div>

        <AddItemSuccessModal
          openModal={openStatusModal}
          setOpenModal={setOpenStatusModal}
          setOpenParentModal={setOpenModal}
          message={successMessage}
        />
        <AddItemErrorModal
          openModal={openStatussModal}
          setOpenModal={setOpenStatussModal}
          message={errorMessage}
        />
      </Dialog>
    </>
  );
};

export default ConfirmationModal;
