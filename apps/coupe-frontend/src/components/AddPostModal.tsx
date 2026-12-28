import { Modal, Alert } from "flowbite-react";
import { Form, Formik, getIn } from "formik";
import { useCallback, useState } from "react";
import { AddPostProps } from "../store/interfaces/user.interface";
import {
  useCreatePostMutation,
  useGetSeasonsQuery,
} from "../store/slices/appSlice";
import ButtonSpinner from "./ButtonSpinner";
import AddItemSuccessModal from "./AddItemSuccessModal";
import AddItemErrorModal from "./AddItemErrorModal";
import { AddPostSchema } from "../utils/Yup";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { getApiErrorMessage } from "../utils/constants";
import Dialog from "./ui/Dialog";
import FormField from "./ui/FormField";
import FocusFirstError from "./ui/FocusFirstError";

interface AddPostModalProps {
  openModal: boolean;
  setOpenModal: (open: boolean) => void;
}

const AddPostModal = ({ openModal, setOpenModal }: AddPostModalProps) => {
  const [isAddPostLoading, setIsAddPostLoading] = useState(false);
  const [openStatusModal, setOpenStatusModal] = useState(false);
  const [openStatussModal, setOpenStatussModal] = useState(false);

  const { data: seasonsData } = useGetSeasonsQuery();
  const defaultSeason = seasonsData?.find(
    (season) => season.currentSeason
  );

  const [addPost, { error: addPostError, isError: addPostIsError }] =
    useCreatePostMutation();

  const scrollToTarget = () => {
    const targetElement = document.getElementById("error-alert");
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleAddPost = useCallback(
    async (props: AddPostProps) => {
      setIsAddPostLoading(true);

      try {
        const response = await addPost(props);

        if ("data" in response) {
          setOpenStatusModal(true);
        }

        if ("error" in response) {
          scrollToTarget();
          setOpenStatussModal(true);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setIsAddPostLoading(false);
      }
    },
    [
      addPost,
      setIsAddPostLoading,
      setOpenStatusModal,
      setOpenStatussModal,
    ]
  );

  return (
    <>
      <Dialog
        dismissible
        size={"2xl"}
        open={openModal}
        onClose={() => setOpenModal(false)}
        title="Add post"
      >

        <Modal.Body className="overflow-y-visible flex flex-col justify-center w-full max-w-[62rem] bg-[#ffffff] gap-8 rounded-[1.1875rem] px-8 pb-8">
          <Formik
            validateOnChange={false}
            initialValues={{
              season: defaultSeason?._id ?? "",
              author: "",
              content: "",
              title: "",
              image: "",
            }}
            validationSchema={AddPostSchema}
            onSubmit={handleAddPost}
          >
            {({ errors, touched, values, setFieldValue, setFieldTouched, submitCount }) => {
              const updateField = (field: string, value: string) =>
                setFieldValue(field, value, Boolean(getIn(touched, field) || submitCount));
              const hasError = (field: string) =>
                Boolean(getIn(touched, field) || submitCount > 0) && Boolean(getIn(errors, field));
              const errorDescription = (id: string, field: string) =>
                hasError(field) ? `${id}-error` : undefined;

              return (
              <Form className="flex w-full flex-col gap-7 overflow-auto">
                <FocusFirstError />
                {addPostIsError && (
                  <Alert color="failure" className="py-3">
                    <span className="font-medium" id="error-alert">
                      {getApiErrorMessage(addPostError)}
                    </span>
                  </Alert>
                )}

                {/* Select Season */}
                <FormField id="add-post-season" label="Season" layout="row" error={hasError("season") ? String(getIn(errors, "season")) : undefined}>
                    <select
                      id="add-post-season"
                      name="season"
                      required
                      aria-describedby={errorDescription("add-post-season", "season")}
                      aria-invalid={hasError("season")}
                      value={values.season}
                      className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
                      onChange={(e) => {
                        updateField("season", e.target.value);
                      }}
                      onBlur={() => setFieldTouched("season", true)}
                    >
                      {seasonsData?.map((season) => (
                        <option key={season._id} value={season._id}>
                          {`${season.season}`}
                        </option>
                      ))}
                    </select>
                </FormField>

                <FormField id="add-post-title" label="Title" layout="row" error={hasError("title") ? String(getIn(errors, "title")) : undefined}>
                    <input
                      id="add-post-title"
                      name="title"
                      type="text"
                      className="bg-gray-50 border w-full border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-custom-primary-1 focus:border-custom-primary-1 block p-2.5 "
                      placeholder="Enter title"
                      value={values.title}
                      aria-describedby={errorDescription("add-post-title", "title")}
                      aria-invalid={hasError("title")}
                      onChange={(e) => updateField("title", e.target.value)}
                      onBlur={() => setFieldTouched("title", true)}
                      required
                    />
                </FormField>

                <FormField id="add-post-content" label="Content" layout="row" error={hasError("content") ? String(getIn(errors, "content")) : undefined}>
                    <div
                      style={{
                        height: "200px",
                        minHeight: "200px",
                        maxHeight: "100%",
                        position: "relative",
                        fontSize: "14px",
                        fontWeight: "400",
                        marginBottom: "24px",
                      }}
                    >
                      <ReactQuill
                        id="add-post-content"
                        aria-label="Content"
                        aria-describedby={errorDescription("add-post-content", "content")}
                        aria-invalid={hasError("content")}
                        style={{
                          height: "100%",
                          position: "absolute",
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                        }}
                        theme="snow"
                        value={values.content}
                        onChange={(value) => updateField("content", value)}
                        onBlur={() => setFieldTouched("content", true)}

                      />
                    </div>
                </FormField>

                {/* Image Input Box */}
                <FormField id="add-post-image" label="Image" optional layout="row" error={hasError("image") ? String(getIn(errors, "image")) : undefined}>
                  <div className="gap-5 flex items-center w-full flex-row">
                    {values.image && (
                      <img
                        src={values.image}
                        alt="Post image preview"
                        className="w-18 h-14 border bg-gray-100 rounded-full justify-center items-center flex"
                      />
                    )}
                    <div className="w-full">
                      <input
                        type="url"
                        id="add-post-image"
                        name="image"
                        inputMode="url"
                        autoComplete="url"
                        value={values.image}
                        aria-describedby={errorDescription("add-post-image", "image")}
                        aria-invalid={hasError("image")}
                        className="bg-gray-50 border w-full border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-custom-primary-1 focus:border-custom-primary-1 block p-2.5 "
                        placeholder="e.g. https://imagestock.com/francis.png"
                        onChange={(e) => updateField("image", e.target.value)}
                        onBlur={() => setFieldTouched("image", true)}
                      />
                    </div>
                  </div>
                </FormField>

                <FormField id="add-post-author" label="Author" layout="row" error={hasError("author") ? String(getIn(errors, "author")) : undefined}>
                    <input
                      id="add-post-author"
                      name="author"
                      type="text"
                      className="bg-gray-50 border w-full border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-custom-primary-1 focus:border-custom-primary-1 block p-2.5 "
                      placeholder="Enter author"
                      value={values.author}
                      aria-describedby={errorDescription("add-post-author", "author")}
                      aria-invalid={hasError("author")}
                      onChange={(e) => updateField("author", e.target.value)}
                      onBlur={() => setFieldTouched("author", true)}
                      required
                    />
                </FormField>

                <div className="flex border-0 justify-between w-full">
                  <button
                    type="button"
                    className={`font-semibold rounded-[0.5125rem] text-custom-primary-1 w-60 h-[2.5rem] px-4 justify-center items-center self-end hover:bg-white hover:border border-3 hover:border-custom-primary-1 hover:text-custom-primary-1`}
                    onClick={() => setOpenModal(false)}
                  >
                    Cancel
                  </button>
                  <button
                    className={`${
                      isAddPostLoading ? "bg-white" : "bg-custom-primary-1"
                    }  ${
                      isAddPostLoading
                        ? "border-custom-primary-1"
                        : "border-white"
                    }  font-semibold rounded-[0.5125rem]  text-white w-60 h-[2.5rem] px-4 justify-center items-center self-end hover:bg-custom-primary-2 hover:border border-3 hover:border-white hover:text-white`}
                    disabled={isAddPostLoading}
                    aria-busy={isAddPostLoading}
                    type="submit"
                  >
                    {isAddPostLoading ? <><ButtonSpinner /> Publishing post...</> : "Publish post"}
                  </button>
                </div>
              </Form>
            );
            }}
          </Formik>
        </Modal.Body>

        <AddItemSuccessModal
          openModal={openStatusModal}
          setOpenModal={setOpenStatusModal}
          setOpenParentModal={setOpenModal}
          message={"You have successfully added a post."}
        />
        <AddItemErrorModal
          openModal={openStatussModal}
          setOpenModal={setOpenStatussModal}
          message={getApiErrorMessage(addPostError) ?? "We couldn't publish the post. Check the form and try again."}
        />
      </Dialog>
    </>
  );
};

export default AddPostModal;
