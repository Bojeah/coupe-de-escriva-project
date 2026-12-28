import { useEffect } from "react";
import Toast from "./ui/Toast";

interface AddItemSuccessModalProps {
  openModal: boolean;
  setOpenModal: (open: boolean) => void;
  setOpenParentModal: (open: boolean) => void;
  message:string;
}

const AddItemSuccessModal = ({
  openModal,
  setOpenModal,
  setOpenParentModal,
  message
}: AddItemSuccessModalProps) => {
  useEffect(() => {
    if (openModal) setOpenParentModal(false);
  }, [openModal, setOpenParentModal]);

  return (
    <Toast
      open={openModal}
      message={message}
      onClose={() => setOpenModal(false)}
    />
  );
};

export default AddItemSuccessModal;
