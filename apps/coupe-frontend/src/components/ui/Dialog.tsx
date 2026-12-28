import { Modal } from "flowbite-react";
import { ReactNode, RefObject } from "react";

interface DialogProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  size?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "6xl" | "7xl";
  dismissible?: boolean;
  headerClassName?: string;
  initialFocus?: number | RefObject<HTMLElement>;
}

const Dialog = ({
  open,
  title,
  onClose,
  children,
  size = "lg",
  dismissible = true,
  headerClassName = "text-[#1C274C] text-[1.7rem] font-semibold flex justify-center items-center w-full",
  initialFocus,
}: DialogProps) => (
  <Modal
    show={open}
    onClose={onClose}
    size={size}
    dismissible={dismissible}
    initialFocus={initialFocus}
  >
    <Modal.Header className={headerClassName}>{title}</Modal.Header>
    {children}
  </Modal>
);

export default Dialog;
