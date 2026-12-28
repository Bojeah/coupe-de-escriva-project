import { useCallback, useState } from "react";
import ButtonSpinner from "./ButtonSpinner";
import AddItemSuccessModal from "./AddItemSuccessModal";
import AddItemErrorModal from "./AddItemErrorModal";
import Dialog from "./ui/Dialog";

interface ConfirmationModalProps {
  openModal: boolean;
  setOpenModal: (open: boolean) => void;
  confirmationFunction: () => Promise<{ data?: unknown; error?: unknown }>;
  isLoading?: boolean;
  message: string;
  actionLabel: string;
  successMessage: string;
}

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

  const handleConfirmationFunction = useCallback(
    async () => {
      setIsConfirmationLoading(true);

      try {
        const response = await confirmationFunction();

        if (response?.data) {
          setOpenStatusModal(true);
        }

        if (response?.error) {
          setOpenStatussModal(true);
        }
      } catch (error) {
        console.error(error);
        setOpenStatussModal(true);
      } finally {
        setIsConfirmationLoading(false);
      }
    },
    [
      confirmationFunction,
      setIsConfirmationLoading,
      setOpenStatusModal,
      setOpenStatussModal,
    ]
  );

  return (
    <>
      <Dialog
        dismissible
        size={"lg"}
        open={openModal}
        onClose={() => setOpenModal(false)}
        title="Confirm match action"
      >
        <div className="flex flex-col justify-center gap-8 px-8 pb-8 pt-6">
          <p className="font-semibold text-base text-black">{message}</p>
        </div>

        <div className="flex w-full justify-between gap-4 px-6 pb-6">
          <button
            type="button"
            className={`font-semibold rounded-[0.5125rem] text-custom-primary-1 w-60 h-[2.5rem] px-4 justify-center items-center self-end hover:bg-white hover:border border-3 hover:border-custom-primary-1 hover:text-custom-primary-1`}
            onClick={() => setOpenModal(false)}
          >
            Cancel
          </button>
          <button
            type="button"
            className={`${
              isLoading || isConfirmationLoading ? "bg-white" : "bg-custom-primary-1"
            }  ${
              isLoading || isConfirmationLoading ? "border-custom-primary-1" : "border-white"
            }  font-semibold rounded-[0.5125rem]  text-white w-60 h-[2.5rem] px-4 justify-center items-center self-end hover:bg-custom-primary-2 hover:border border-3 hover:border-white hover:text-white`}
            disabled={isLoading || isConfirmationLoading}
            onClick={handleConfirmationFunction}
          >
            {isLoading || isConfirmationLoading ? <ButtonSpinner /> : actionLabel}
          </button>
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
          message={"An error occurred while performing this operation"}
        />
      </Dialog>
    </>
  );
};

export default ConfirmationModal;
