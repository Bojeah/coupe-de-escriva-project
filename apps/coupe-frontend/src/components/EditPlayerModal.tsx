import { Modal, Alert } from "flowbite-react";
import { Form, Formik, getIn } from "formik";
import { useCallback, useEffect, useState } from "react";
import { EditPlayerProps } from "../store/interfaces/user.interface";
import {
  useGetPlayerByIdQuery,
  useGetSeasonsQuery,
  useGetTeamsQuery,
  useUpdatePlayerMutation,
} from "../store/slices/appSlice";
import AddItemSuccessModal from "./AddItemSuccessModal";
import AddItemErrorModal from "./AddItemErrorModal";
import { EditPlayerSchema } from "../utils/Yup";
import {
  FootballPosition,
  BasketballPosition,
  VolleyballPosition,
  PlayerRole,
  getApiErrorMessage,
} from "../utils/constants";
import PageLoader from "./PageLoader";
import Dialog from "./ui/Dialog";
import FocusFirstError from "./ui/FocusFirstError";
import FormField from "./ui/FormField";
import Button from "./ui/Button";

interface EditPlayerModalProps {
  openModal: boolean;
  setOpenModal: (open: boolean) => void;
  playerId?: string;
}

const EditPlayerModal = ({
  openModal,
  setOpenModal,
  playerId,
}: EditPlayerModalProps) => {
  const [isEditPlayerLoading, setIsEditPlayerLoading] = useState(false);
  const [openStatusModal, setOpenStatusModal] = useState(false);
  const [openStatussModal, setOpenStatussModal] = useState(false);

  const { data: seasonsData } = useGetSeasonsQuery();
  const { data: playerData } = useGetPlayerByIdQuery(playerId);

  const [selectedTeamSport, setSelectedTeamSport] = useState<string>(
    playerData?.team?.sport ?? ""
  );

  const { data: teamsData } = useGetTeamsQuery();

  const selectedTeamm = teamsData?.find(
    (team) => team._id === playerData?.team?._id
  );

  useEffect(() => {
    if (selectedTeamm) {
      setSelectedTeamSport(selectedTeamm.sport);
    }
  }, [selectedTeamm]);

  const [
    editPlayer,
    { error: editPlayerError, isError: editPlayerIsError },
  ] = useUpdatePlayerMutation();

  const scrollToTarget = () => {
    const targetElement = document.getElementById("error-alert");
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleEditPlayer = useCallback(
    async (props: EditPlayerProps) => {
      setIsEditPlayerLoading(true);

      const inputValue = {
        playerId: playerId,
        updates: props,
      };
      try {
        const response = await editPlayer(inputValue);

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
        setIsEditPlayerLoading(false);
      }
    },
    [editPlayer, playerId]
  );

  return (
    <>
      <Dialog
        dismissible
        size={"2xl"}
        open={openModal}
        onClose={() => setOpenModal(false)}
        title="Edit player"
      >
        {playerData?._id !== playerId ? (
          <PageLoader label="Loading player..." />
        ) : (
          <Modal.Body className="overflow-y-visible flex flex-col justify-center w-full max-w-[62rem] bg-[#ffffff] gap-8 rounded-[1.1875rem] px-8 pb-8">
            <Formik
              validateOnChange={false}
              initialValues={{
                firstname: playerData?.firstname ?? "",
                lastname: playerData?.lastname ?? "",
                playerNumber: playerData?.playerNumber ?? 0,
                position: playerData?.position ?? FootballPosition.FORWARD,
                playerRole: playerData?.playerRole ?? PlayerRole.PLAYER,
                profileImage: playerData?.profileImage ?? "",
                season:
                  typeof playerData?.season === "string"
                    ? playerData.season
                    : playerData?.season?._id ?? "",
                team: playerData?.team?._id ?? "",
              }}
              validationSchema={EditPlayerSchema}
              onSubmit={handleEditPlayer}
            >
              {({
                errors,
                touched,
                values,
                setFieldValue,
                setFieldTouched,
                submitCount,
              }) => {
                const updateField = (field: string, value: string | number) =>
                  setFieldValue(
                    field,
                    value,
                    Boolean(getIn(touched, field) || submitCount)
                  );
                const fieldError = (field: string) =>
                  getIn(touched, field) || submitCount > 0
                    ? (getIn(errors, field) as string | undefined)
                    : undefined;

                return (
                  <Form
                    noValidate
                    className="flex w-full flex-col gap-7 overflow-auto"
                  >
                    <FocusFirstError />
                    {editPlayerIsError && (
                      <Alert color="failure" className="py-3">
                        <span className="font-medium" id="error-alert">
                          {getApiErrorMessage(editPlayerError)}
                        </span>
                      </Alert>
                    )}

                    <FormField
                      id="edit-player-season"
                      label="Select Season*"
                      layout="row"
                      error={fieldError("season")}
                    >
                      <select
                        id="edit-player-season"
                        name="season"
                        aria-describedby={
                          fieldError("season")
                            ? "edit-player-season-error"
                            : undefined
                        }
                        aria-invalid={Boolean(fieldError("season"))}
                        onBlur={() => setFieldTouched("season", true)}
                        className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
                        onChange={(e) => updateField("season", e.target.value)}
                        value={values.season}
                        disabled
                      >
                        <option value="">Select season</option>
                        {seasonsData?.map((season) => (
                          <option key={season._id} value={season._id}>
                            {`${season.season}`}
                          </option>
                        ))}
                      </select>
                    </FormField>

                    <FormField
                      id="edit-player-team"
                      label="Select Team*"
                      layout="row"
                      error={fieldError("team")}
                    >
                      <select
                        id="edit-player-team"
                        name="team"
                        aria-describedby={
                          fieldError("team")
                            ? "edit-player-team-error"
                            : undefined
                        }
                        aria-invalid={Boolean(fieldError("team"))}
                        onBlur={() => setFieldTouched("team", true)}
                        className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
                        value={playerData?.team?._id ?? ""}
                        onChange={(e) => {
                          updateField("team", e.target.value);
                          const selectedTeam = teamsData?.find(
                            (team) => team._id === e.target.value
                          );
                          setSelectedTeamSport(selectedTeam?.sport ?? "");
                        }}
                        disabled
                      >
                        <option value="">Select Team</option>
                        {teamsData?.map((team) => (
                          <option key={team._id} value={team._id}>
                            {`${team.name} - ${team.sport} - ${team.division}`}
                          </option>
                        ))}
                      </select>
                    </FormField>

                    <FormField
                      id="edit-player-firstname"
                      label="First Name*"
                      layout="row"
                      error={fieldError("firstname")}
                    >
                      <input
                        id="edit-player-firstname"
                        name="firstname"
                        type="text"
                        autoComplete="given-name"
                        className="bg-gray-50 border w-full border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-custom-primary-1 focus:border-custom-primary-1 block p-2.5"
                        placeholder="Enter first name"
                        onChange={(e) =>
                          updateField("firstname", e.target.value)
                        }
                        onBlur={() => setFieldTouched("firstname", true)}
                        aria-describedby={
                          fieldError("firstname")
                            ? "edit-player-firstname-error"
                            : undefined
                        }
                        aria-invalid={Boolean(fieldError("firstname"))}
                        value={values.firstname}
                        required
                      />
                    </FormField>

                    <FormField
                      id="edit-player-lastname"
                      label="Last Name*"
                      layout="row"
                      error={fieldError("lastname")}
                    >
                      <input
                        id="edit-player-lastname"
                        name="lastname"
                        type="text"
                        autoComplete="family-name"
                        className="bg-gray-50 border w-full border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-custom-primary-1 focus:border-custom-primary-1 block p-2.5"
                        placeholder="Enter last name"
                        onChange={(e) =>
                          updateField("lastname", e.target.value)
                        }
                        onBlur={() => setFieldTouched("lastname", true)}
                        aria-describedby={
                          fieldError("lastname")
                            ? "edit-player-lastname-error"
                            : undefined
                        }
                        aria-invalid={Boolean(fieldError("lastname"))}
                        required
                        value={values.lastname}
                      />
                    </FormField>

                    <FormField
                      id="edit-player-image"
                      label="Profile Image"
                      optional
                      layout="row"
                      hint="Paste a full image URL. This field is optional."
                      error={fieldError("profileImage")}
                    >
                      <div className="gap-5 flex items-center w-full flex-row">
                        {values.profileImage && (
                          <img
                            src={values.profileImage}
                            alt="Player profile image preview"
                            className="w-14 h-14 border bg-gray-100 rounded-full object-cover"
                          />
                        )}
                        <input
                          type="url"
                          inputMode="url"
                          id="edit-player-image"
                          name="profileImage"
                          value={values.profileImage}
                          className="bg-gray-50 border w-full border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-custom-primary-1 focus:border-custom-primary-1 block p-2.5"
                          placeholder="e.g. https://imagestock.com/francis.png"
                          onChange={(e) =>
                            updateField("profileImage", e.target.value)
                          }
                          onBlur={() => setFieldTouched("profileImage", true)}
                          aria-describedby={[
                            "edit-player-image-hint",
                            fieldError("profileImage")
                              ? "edit-player-image-error"
                              : undefined,
                          ]
                            .filter(Boolean)
                            .join(" ")}
                          aria-invalid={Boolean(fieldError("profileImage"))}
                        />
                      </div>
                    </FormField>

                    <FormField
                      id="edit-player-number"
                      label="Player Number*"
                      layout="row"
                      hint="Enter a whole number greater than zero."
                      error={fieldError("playerNumber")}
                    >
                      <input
                        type="number"
                        id="edit-player-number"
                        name="playerNumber"
                        inputMode="numeric"
                        step="1"
                        className="bg-gray-50 border w-full border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-custom-primary-1 focus:border-custom-primary-1 block p-2.5"
                        placeholder="66"
                        value={values.playerNumber}
                        required
                        onChange={(e) =>
                          updateField(
                            "playerNumber",
                            e.target.value === ""
                              ? 0
                              : parseInt(e.target.value, 10)
                          )
                        }
                        onBlur={() => setFieldTouched("playerNumber", true)}
                        aria-describedby={[
                          "edit-player-number-hint",
                          fieldError("playerNumber")
                            ? "edit-player-number-error"
                            : undefined,
                        ]
                          .filter(Boolean)
                          .join(" ")}
                        aria-invalid={Boolean(fieldError("playerNumber"))}
                      />
                    </FormField>

                    <FormField
                      id="edit-player-position"
                      label="Position*"
                      layout="row"
                      error={fieldError("position")}
                    >
                      <select
                        id="edit-player-position"
                        name="position"
                        aria-describedby={
                          fieldError("position")
                            ? "edit-player-position-error"
                            : undefined
                        }
                        aria-invalid={Boolean(fieldError("position"))}
                        onBlur={() => setFieldTouched("position", true)}
                        className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
                        onChange={(e) =>
                          updateField("position", e.target.value)
                        }
                        value={values.position}
                        required
                      >
                        <option value="">Select position</option>
                        {selectedTeamSport === "football" &&
                          Object.values(FootballPosition).map((position) => (
                            <option key={position} value={position}>
                              {position}
                            </option>
                          ))}
                        {selectedTeamSport === "basketball" &&
                          Object.values(BasketballPosition).map((position) => (
                            <option key={position} value={position}>
                              {position}
                            </option>
                          ))}
                        {selectedTeamSport === "volleyball" &&
                          Object.values(VolleyballPosition).map((position) => (
                            <option key={position} value={position}>
                              {position}
                            </option>
                          ))}
                      </select>
                    </FormField>

                    <FormField
                      id="edit-player-role"
                      label="Player Role*"
                      layout="row"
                      error={fieldError("playerRole")}
                    >
                      <select
                        id="edit-player-role"
                        name="playerRole"
                        aria-describedby={
                          fieldError("playerRole")
                            ? "edit-player-role-error"
                            : undefined
                        }
                        aria-invalid={Boolean(fieldError("playerRole"))}
                        onBlur={() => setFieldTouched("playerRole", true)}
                        className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
                        onChange={(e) =>
                          updateField("playerRole", e.target.value)
                        }
                        value={values.playerRole}
                        required
                      >
                        <option value="">Select player role</option>
                        {Object.values(PlayerRole).map((role) => (
                          <option key={role} value={role}>
                            {role}
                          </option>
                        ))}
                      </select>
                    </FormField>

                    <div className="flex flex-col-reverse gap-3 border-0 sm:flex-row sm:justify-between w-full">
                      <Button
                        type="button"
                        className="font-semibold rounded-[0.5125rem] text-custom-primary-1 w-full sm:w-60 min-h-11 px-4 justify-center items-center hover:bg-white hover:border border-3 hover:border-custom-primary-1 hover:text-custom-primary-1"
                        onClick={() => setOpenModal(false)}
                      >
                        Cancel
                      </Button>
                      <Button
                        className={`${
                          isEditPlayerLoading
                            ? "bg-white border-custom-primary-1 text-custom-primary-1"
                            : "bg-custom-primary-1 border-white text-white"
                        } font-semibold rounded-[0.5125rem] w-full sm:w-60 min-h-11 px-4 justify-center items-center hover:bg-custom-primary-2 hover:border border-3 hover:border-white hover:text-white`}
                        loading={isEditPlayerLoading}
                        loadingLabel="Saving changes..."
                        type="submit"
                      >
                        Save changes
                      </Button>
                    </div>
                  </Form>
                );
              }}
            </Formik>
          </Modal.Body>
        )}

        <AddItemSuccessModal
          openModal={openStatusModal}
          setOpenModal={setOpenStatusModal}
          setOpenParentModal={setOpenModal}
          message={"Changes saved."}
        />
        <AddItemErrorModal
          openModal={openStatussModal}
          setOpenModal={setOpenStatussModal}
          message={
            getApiErrorMessage(editPlayerError) ??
            "We couldn't save the player. Check the form and try again."
          }
        />
      </Dialog>
    </>
  );
};

export default EditPlayerModal;
