import { useEffect } from "react";
import Toast from "./ui/Toast";
import { useToast } from "./ui/toastContext";

interface AddItemSuccessModalProps {
  openModal: boolean;
  setOpenModal: (open: boolean) => void;
  setOpenParentModal: (open: boolean) => void;
  message: string;
}

const AddItemSuccessModal = ({
  openModal,
  setOpenModal,
  setOpenParentModal,
  message,
}: AddItemSuccessModalProps) => {
  const toastContext = useToast();

  useEffect(() => {
    if (!openModal) return;
    if (toastContext) {
      toastContext.showToast(message);
      setOpenModal(false);
    }
    setOpenParentModal(false);
  }, [message, openModal, setOpenModal, setOpenParentModal, toastContext]);

  if (toastContext) {
    return null;
  }

  return (
    <Toast
      open={openModal}
      message={message}
      onClose={() => setOpenModal(false)}
    />
  );
};

export default AddItemSuccessModal;
