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
import ButtonSpinner from "./ButtonSpinner";
import AddItemSuccessModal from "./AddItemSuccessModal";
import AddItemErrorModal from "./AddItemErrorModal";
import { EditPlayerSchema } from "../utils/Yup";
import {
  FootballPosition,
  BasketballPosition,
  VolleyballPosition,
  PlayerRole,
} from "../utils/constants";
import PageLoader from "./PageLoader";
import { getApiErrorMessage } from "../utils/constants";
import Dialog from "./ui/Dialog";
import FocusFirstError from "./ui/FocusFirstError";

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
      setSelectedTeamSport(selectedTeamm?.sport);
    }
  }, [selectedTeamm]);

  // Format the selected team information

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
    [
      editPlayer,
      setIsEditPlayerLoading,
      setOpenStatusModal,
      setOpenStatussModal,
      playerId,
    ]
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
          <PageLoader />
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
              {({ errors, touched, values, setFieldValue, setFieldTouched, submitCount }) => {
                const updateField = (field: string, value: string | number) =>
                  setFieldValue(field, value, Boolean(getIn(touched, field) || submitCount));
                const hasError = (field: string) =>
                  Boolean(getIn(touched, field) || submitCount > 0) && Boolean(getIn(errors, field));

                return (
                <Form noValidate className="flex w-full flex-col gap-7 overflow-auto">
                  <FocusFirstError />
                  {editPlayerIsError && (
                    <Alert color="failure" className="py-3">
                      <span className="font-medium" id="error-alert">
                        {getApiErrorMessage(editPlayerError)}
                      </span>
                    </Alert>
                  )}

                  {/* Select Season */}
                  <div className="w-full flex flex-col gap-3 md:gap-0 md:flex-row">
                    <label htmlFor="edit-player-season" className="w-40 text-slate-700 text-sm font-medium leading-tight">
                      Select Season*
                    </label>
                    <div className="flex flex-col w-full">
                      <select
                        id="edit-player-season"
                        name="season"
                        aria-describedby={hasError("season") ? "edit-player-season-error" : undefined}
                        aria-invalid={hasError("season")}
                        onBlur={() => setFieldTouched("season", true)}
                        className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
                        onChange={(e) => {
                          setFieldValue("season", e.target.value);
                        }}
                        value={
                          seasonsData?.find(
                            (season) => season._id === values.season
                          )?.season
                        }
                        disabled
                      >
                        {seasonsData?.map((season) => (
                          <option key={season._id} value={season._id}>
                            {`${season.season}`}
                          </option>
                        ))}
                      </select>
                      {hasError("season") && (
                        <p id="edit-player-season-error" role="alert" className="text-[12px] mt-1 text-custom-danger">
                          {errors.season}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Select Team */}
                  <div className="w-full flex flex-col gap-3 md:gap-0 md:flex-row">
                    <label htmlFor="edit-player-team" className="w-40 text-slate-700 text-sm font-medium leading-tight">
                      Select Team*
                    </label>
                    <div className="flex flex-col w-full">
                      <select
                        id="edit-player-team"
                        name="team"
                        aria-describedby={hasError("team") ? "edit-player-team-error" : undefined}
                        aria-invalid={hasError("team")}
                        onBlur={() => setFieldTouched("team", true)}
                        className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
                        value={playerData?.team?._id ?? ""}
                        onChange={(e) => {
                          updateField("team", e.target.value);
                          // Find the selected team object from teams array based on e.target.value
                          const selectedTeam = teamsData?.find(
                            (team) => team._id === e.target.value
                          );
                          if (selectedTeam) {
                            setSelectedTeamSport(selectedTeam.sport);
                          } else {
                            setSelectedTeamSport("");
                          }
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
                      {hasError("team") && (
                        <p id="edit-player-team-error" role="alert" className="text-[12px] mt-1 text-custom-danger">
                          {errors.team}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Input fields for player details */}
                  <div className="w-full flex flex-col gap-3 md:gap-0 md:flex-row">
                    <label htmlFor="edit-player-firstname" className="w-40 text-slate-700 text-sm font-medium leading-tight">
                      First Name*
                    </label>
                    <div className="w-full">
                      <p id="edit-player-number-hint" className="mb-2 text-sm text-slate-700">
                        Enter a whole number greater than zero.
                      </p>
                      <input
                        id="edit-player-firstname"
                        name="firstname"
                        type="text"
                        className="bg-gray-50 border w-full border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-custom-primary-1 focus:border-custom-primary-1 block p-2.5 "
                        placeholder="Enter first name"
                        onChange={(e) => updateField("firstname", e.target.value)}
                        onBlur={() => setFieldTouched("firstname", true)}
                        aria-describedby={hasError("firstname") ? "edit-player-firstname-error" : undefined}
                        aria-invalid={hasError("firstname")}
                        value={values.firstname}
                        required
                      />
                      {hasError("firstname") && (
                        <p id="edit-player-firstname-error" role="alert" className="text-[12px] mt-1 text-custom-danger">
                          {errors.firstname}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Input fields for player details */}
                  <div className="w-full flex flex-col gap-3 md:gap-0 md:flex-row">
                    <label htmlFor="edit-player-lastname" className="w-40 text-slate-700 text-sm font-medium leading-tight">
                      Last Name*
                    </label>
                    <div className="w-full">
                      <p id="edit-player-number-hint" className="mb-2 text-sm text-slate-700">
                        Enter a whole number greater than zero.
                      </p>
                      <input
                        id="edit-player-lastname"
                        name="lastname"
                        type="text"
                        className="bg-gray-50 border w-full border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-custom-primary-1 focus:border-custom-primary-1 block p-2.5 "
                        placeholder="Enter last name"
                        onChange={(e) => updateField("lastname", e.target.value)}
                        onBlur={() => setFieldTouched("lastname", true)}
                        aria-describedby={hasError("lastname") ? "edit-player-lastname-error" : undefined}
                        aria-invalid={hasError("lastname")}
                        required
                        value={values.lastname}
                      />
                      {hasError("lastname") && (
                        <p id="edit-player-lastname-error" role="alert" className="text-[12px] mt-1 text-custom-danger">
                          {errors.lastname}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Image Input Box */}
                  <div className="w-full flex flex-col gap-3 md:gap-0 md:flex-row">
                    <label htmlFor="edit-player-image" className="w-40 text-slate-700 text-sm font-medium leading-tight">
                      Profile Image (optional)
                    </label>
                    <div className="gap-5 flex items-center w-full flex-row">
                      <img
                        src={values.profileImage || ""}
                        alt={values.profileImage ? "Player profile image preview" : ""}
                        aria-hidden={!values.profileImage}
                        className="w-18 h-14 border  bg-gray-100 rounded-full justify-center items-center flex"
                      />
                      <div className="w-full">
                        <input
                          type="text"
                          id="edit-player-image"
                          name="profileImage"
                          value={values.profileImage}
                          className="bg-gray-50 border w-full border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-custom-primary-1 focus:border-custom-primary-1 block p-2.5 "
                          placeholder="e.g. https://imagestock.com/francis.png"
                          onChange={(e) => updateField("profileImage", e.target.value)}
                          onBlur={() => setFieldTouched("profileImage", true)}
                          aria-describedby={hasError("profileImage") ? "edit-player-image-error" : undefined}
                          aria-invalid={hasError("profileImage")}
                        />
                        {hasError("profileImage") && (
                          <p id="edit-player-image-error" role="alert" className="text-[12px] mt-1 text-custom-danger">
                            {errors.profileImage}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Repeat similar structure for other input fields */}
                  <div className="w-full flex flex-col gap-3 md:gap-0 md:flex-row">
                    <label htmlFor="edit-player-number" className="w-40 text-slate-700 text-sm font-medium leading-tight">
                      {" "}
                      Player Number*
                    </label>
                    <div className="w-full">
                      <input
                        type="number"
                        id="edit-player-number"
                        name="playerNumber"
                        inputMode="numeric"
                        step="1"
                        className="bg-gray-50 border w-full border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-custom-primary-1 focus:border-custom-primary-1 block p-2.5 "
                        placeholder="66"
                        value={values.playerNumber}
                        required
                        onChange={(e) => updateField("playerNumber", parseInt(e.target.value, 10))}
                        onBlur={() => setFieldTouched("playerNumber", true)}
                        aria-describedby={["edit-player-number-hint", hasError("playerNumber") ? "edit-player-number-error" : undefined].filter(Boolean).join(" ")}
                        aria-invalid={hasError("playerNumber")}
                      />
                      {hasError("playerNumber") && (
                        <p id="edit-player-number-error" role="alert" className="text-[12px] mt-1 text-custom-danger">
                          {errors.playerNumber}
                        </p>
                      )}
                    </div>
                  </div>
                  {/* Dropdown for Position */}
                  <div className="w-full flex flex-col gap-3 md:gap-0 md:flex-row">
                    <label htmlFor="edit-player-position" className="w-40 text-slate-700 text-sm font-medium leading-tight">
                      Position*
                    </label>
                    <div className="flex flex-col w-full">
                      <select
                        id="edit-player-position"
                        name="position"
                        aria-describedby={hasError("position") ? "edit-player-position-error" : undefined}
                        aria-invalid={hasError("position")}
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
                      {hasError("position") && (
                        <p id="edit-player-position-error" role="alert" className="text-[12px] mt-1 text-custom-danger">
                          {errors.position}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Dropdown for Player Role */}
                  <div className="w-full flex flex-col gap-3 md:gap-0 md:flex-row">
                    <label htmlFor="edit-player-role" className="w-40 text-slate-700 text-sm font-medium leading-tight">
                      Player Role*
                    </label>
                    <div className="flex flex-col w-full">
                      <select
                        id="edit-player-role"
                        name="playerRole"
                        aria-describedby={hasError("playerRole") ? "edit-player-role-error" : undefined}
                        aria-invalid={hasError("playerRole")}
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
                      {hasError("playerRole") && (
                        <p id="edit-player-role-error" role="alert" className="text-[12px] mt-1 text-custom-danger">
                          {errors.playerRole}
                        </p>
                      )}
                    </div>
                  </div>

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
                        isEditPlayerLoading ? "bg-white" : "bg-custom-primary-1"
                      }  ${
                        isEditPlayerLoading
                          ? "border-custom-primary-1"
                          : "border-white"
                      }  font-semibold rounded-[0.5125rem]  text-white w-60 h-[2.5rem] px-4 justify-center items-center self-end hover:bg-custom-primary-2 hover:border border-3 hover:border-white hover:text-white`}
                      disabled={isEditPlayerLoading}
                      aria-busy={isEditPlayerLoading}
                      type="submit"
                    >
                      {isEditPlayerLoading ? <><ButtonSpinner /> Saving player...</> : "Save player"}
                    </button>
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
          message={"You have successfully edited a player."}
        />
        <AddItemErrorModal
          openModal={openStatussModal}
          setOpenModal={setOpenStatussModal}
          message={getApiErrorMessage(editPlayerError) ?? "We couldn't save the player. Check the form and try again."}
        />
      </Dialog>
    </>
  );
};

export default EditPlayerModal;
