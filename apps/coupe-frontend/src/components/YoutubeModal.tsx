import Dialog from "./ui/Dialog";


interface YoutubeModalProps {
  videoId: string;
  title: string;
  openModal: boolean;
  setOpenModal: (open: boolean) => void;
}

const YoutubeModal = ({ videoId, title, openModal, setOpenModal }: YoutubeModalProps) => {

  return (
    <>
      <Dialog
        dismissible
        size={"2xl"}
        open={openModal}
        onClose={() => setOpenModal(false)}
        title={title}
      >
        <div className="modal-content">
        <iframe
          title={title}
          className="w-full h-[315px]"
          src={`https://www.youtube.com/embed/${videoId}`}
          allowFullScreen
        ></iframe>
      </div>
        
      </Dialog>
    </>
  );
};

export default YoutubeModal;
