import { Modal } from "flowbite-react";
import Dialog from "./ui/Dialog";

interface AddItemErrorModalProps {
  openModal: boolean;
  setOpenModal: (open: boolean) => void;
  message: string;
}

const AddItemErrorModal = ({
  openModal,
  setOpenModal,
  message
}: AddItemErrorModalProps) => {
  return (
    <>
    
      <Dialog
        size="sm"
        title="Couldn't complete that action"
        open={openModal}
        onClose={() => setOpenModal(false)}
      >
        <Modal.Body className="pt-0">
          <div className="flex gap-2 items-center">
            <img src="/assets/icons/error-icon.svg" className="w-40" alt="" />
            <div className="flex flex-col gap-4">
              <p className="font-semibold text-base text-black">{message}</p>
              <button
                type="button"
                onClick={() => setOpenModal(false)}
                className="min-h-11 rounded border px-4 py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-custom-primary-1"
              >
                Close
              </button>
            </div>
          </div>
        </Modal.Body>
      </Dialog>
    </>
  );
};

export default AddItemErrorModal;
