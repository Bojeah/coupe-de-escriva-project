import { Modal } from "flowbite-react";
import Dialog from "./ui/Dialog";

interface UserRegisterSuccessModalProps {
  openModal: boolean;
  setOpenModal: (open: boolean) => void;
  email: string;
}

const UserRegisterSuccessModal = ({
  openModal,
  setOpenModal,
  email,
}: UserRegisterSuccessModalProps) => {
  return (
    <>
      <Dialog
        size={"lg"}
        open={openModal}
        onClose={() => setOpenModal(false)}
        title="Verify your account"
      >
        <Modal.Body className="pt-0">
          <div className="flex gap-2 items-center">
            <img src="/assets/icons/user-register-success-icon.svg" alt="" />
            <div className="flex flex-col gap-4">
              <p className="font-bold text-xl text-custom-primary-1">
                Verify Your Account
              </p>
              <p className="text-base text-black">
                We’ve sent an email to{" "}
                <span className="font-bold text-base">{email}</span>. Follow the
                steps provided in the email to verify your account.
              </p>
            </div>
          </div>
        </Modal.Body>
      </Dialog>
    </>
  );
};

export default UserRegisterSuccessModal;
