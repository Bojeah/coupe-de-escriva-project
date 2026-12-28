import { Modal, Alert } from "flowbite-react";
import { Form, Formik, getIn } from "formik";
import { useCallback, useState } from "react";
import { AddPlayerProps } from "../store/interfaces/user.interface";
import {
  useCreatePlayerMutation,
  useGetSeasonsQuery,
  useGetTeamsQuery,
} from "../store/slices/appSlice";
import ButtonSpinner from "./ButtonSpinner";
import AddItemSuccessModal from "./AddItemSuccessModal";
import AddItemErrorModal from "./AddItemErrorModal";
import { AddPlayerSchema } from "../utils/Yup";
import { getApiErrorMessage } from "../utils/constants";
import Dialog from "./ui/Dialog";
import FocusFirstError from "./ui/FocusFirstError";
import {
  FootballPosition,
  BasketballPosition,
  VolleyballPosition,
  PlayerRole,
} from "../utils/constants";

interface AddPlayerModalProps {
  openModal: boolean;
  setOpenModal: (open: boolean) => void;
}

const AddPlayerModal = ({ openModal, setOpenModal }: AddPlayerModalProps) => {
  const [isAddPlayerLoading, setIsAddPlayerLoading] = useState(false);
  const [openStatusModal, setOpenStatusModal] = useState(false);
  const [openStatussModal, setOpenStatussModal] = useState(false);
  const [selectedTeamSport, setSelectedTeamSport] = useState<string>("");

  const { data: seasonsData } = useGetSeasonsQuery();
  const defaultSeason = seasonsData?.find(
    (season) => season.currentSeason
  );

  const [addPlayer, { error: addPlayerError, isError: addPlayerIsError }] =
    useCreatePlayerMutation();

  const { data: teamsData } = useGetTeamsQuery();

  const scrollToTarget = () => {
    const targetElement = document.getElementById("error-alert");
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleAddPlayer = useCallback(
    async (props: AddPlayerProps) => {
      setIsAddPlayerLoading(true);

      try {
        const response = await addPlayer(props);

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
        setIsAddPlayerLoading(false);
      }
    },
    [
      addPlayer,
      setIsAddPlayerLoading,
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
        title="Add player"
      >
        <Modal.Body className="overflow-y-visible flex flex-col justify-center w-full max-w-[62rem] bg-[#ffffff] gap-8 rounded-[1.1875rem] px-8 pb-8">
          <Formik
            validateOnChange={false}
            initialValues={{
              season: defaultSeason?._id ?? "",
              team: "",
              firstname: "",
              lastname: "",
              playerNumber: 0,
              position: FootballPosition.FORWARD, // Default value for dropdown
              playerRole: PlayerRole.PLAYER, // Default value for dropdown
              profileImage: "",
            }}
            validationSchema={AddPlayerSchema}
            onSubmit={handleAddPlayer}
          >
            {({ errors, touched, values, setFieldValue, setFieldTouched, submitCount }) => {
              const updateField = (field: string, value: string | number) =>
                setFieldValue(field, value, Boolean(getIn(touched, field) || submitCount));
              const hasError = (field: string) =>
                Boolean(getIn(touched, field) || submitCount > 0) && Boolean(getIn(errors, field));

              return (
              <Form noValidate className="flex w-full flex-col gap-7 overflow-auto">
                <FocusFirstError />
                {addPlayerIsError && (
                  <Alert color="failure" className="py-3">
                    <span className="font-medium" id="error-alert">
                      {getApiErrorMessage(addPlayerError)}
                    </span>
                  </Alert>
                )}

                {/* Select Season */}
                <div className="w-full flex flex-col gap-3 md:gap-0 md:flex-row">
                  <label htmlFor="add-player-season" className="w-40 text-slate-700 text-sm font-medium leading-tight">
                    Select Season*
                  </label>
                  <div className="flex flex-col w-full">
                    <select
                      id="add-player-season"
                      name="season"
                      required
                      value={values.season}
                      aria-describedby={hasError("season") ? "add-player-season-error" : undefined}
                      aria-invalid={hasError("season")}
                      onBlur={() => setFieldTouched("season", true)}
                      className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
                      onChange={(e) => {
                        updateField("season", e.target.value);
                      }}
                    >
                      {seasonsData?.map((season) => (
                        <option key={season._id} value={season._id}>
                          {`${season.season}`}
                        </option>
                      ))}
                    </select>
                    {hasError("season") && (
                      <p id="add-player-season-error" role="alert" className="text-[12px] mt-1 text-custom-danger">
                        {errors.season}
                      </p>
                    )}
                  </div>
                </div>

                {/* Select Team */}
                <div className="w-full flex flex-col gap-3 md:gap-0 md:flex-row">
                  <label htmlFor="add-player-team" className="w-40 text-slate-700 text-sm font-medium leading-tight">
                    Select Team*
                  </label>
                  <div className="flex flex-col w-full">
                    <select
                      id="add-player-team"
                      name="team"
                      required
                      value={values.team}
                      aria-describedby={hasError("team") ? "add-player-team-error" : undefined}
                      aria-invalid={hasError("team")}
                      onBlur={() => setFieldTouched("team", true)}
                      className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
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
                    >
                      <option value="">Select Team</option>
                      {teamsData?.map((team) => (
                        <option key={team._id} value={team._id}>
                          {`${team.name} - ${team.sport} - ${team.division}`}
                        </option>
                      ))}
                    </select>
                    {hasError("team") && (
                      <p id="add-player-team-error" role="alert" className="text-[12px] mt-1 text-custom-danger">
                        {errors.team}
                      </p>
                    )}
                  </div>
                </div>

                {/* Input fields for player details */}
                <div className="w-full flex flex-col gap-3 md:gap-0 md:flex-row">
                  <label htmlFor="add-player-firstname" className="w-40 text-slate-700 text-sm font-medium leading-tight">
                    First Name*
                  </label>
                  <div className="w-full">
                    <p id="add-player-number-hint" className="mb-2 text-sm text-slate-700">
                      Enter a whole number greater than zero.
                    </p>
                    <input
                      id="add-player-firstname"
                      name="firstname"
                      type="text"
                      className="bg-gray-50 border w-full border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-custom-primary-1 focus:border-custom-primary-1 block p-2.5 "
                      placeholder="Enter first name"
                      value={values.firstname}
                      aria-describedby={hasError("firstname") ? "add-player-firstname-error" : undefined}
                      aria-invalid={hasError("firstname")}
                      onChange={(e) =>
                        updateField("firstname", e.target.value)
                      }
                      onBlur={() => setFieldTouched("firstname", true)}
                      required
                    />
                    {hasError("firstname") && (
                      <p id="add-player-firstname-error" role="alert" className="text-[12px] mt-1 text-custom-danger">
                        {errors.firstname}
                      </p>
                    )}
                  </div>
                </div>

                {/* Input fields for player details */}
                <div className="w-full flex flex-col gap-3 md:gap-0 md:flex-row">
                  <label htmlFor="add-player-lastname" className="w-40 text-slate-700 text-sm font-medium leading-tight">
                    Last Name*
                  </label>
                  <div className="w-full">
                      <p id="add-player-image-hint" className="mb-2 text-sm text-slate-700">
                        Paste a full image URL. This field is optional.
                      </p>
                    <input
                      id="add-player-lastname"
                      name="lastname"
                      type="text"
                      className="bg-gray-50 border w-full border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-custom-primary-1 focus:border-custom-primary-1 block p-2.5 "
                      placeholder="Enter last name"
                      value={values.lastname}
                      aria-describedby={hasError("lastname") ? "add-player-lastname-error" : undefined}
                      aria-invalid={hasError("lastname")}
                      onChange={(e) =>
                        updateField("lastname", e.target.value)
                      }
                      onBlur={() => setFieldTouched("lastname", true)}
                      required
                    />
                    {hasError("lastname") && (
                      <p id="add-player-lastname-error" role="alert" className="text-[12px] mt-1 text-custom-danger">
                        {errors.lastname}
                      </p>
                    )}
                  </div>
                </div>

                {/* Image Input Box */}
                <div className="w-full flex flex-col gap-3 md:gap-0 md:flex-row">
                  <label htmlFor="add-player-image" className="w-40 text-slate-700 text-sm font-medium leading-tight">
                    Profile Image (optional)
                  </label>
                  <div className="gap-5 flex items-center w-full flex-row">
                    {values.profileImage && (
                      <img
                        src={values.profileImage}
                        alt="Player profile image preview"
                        className="w-18 h-14 border bg-gray-100 rounded-full justify-center items-center flex"
                      />
                    )}
                    <div className="w-full">
                      <input
                        type="text"
                        id="add-player-image"
                        name="profileImage"
                        className="bg-gray-50 border w-full border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-custom-primary-1 focus:border-custom-primary-1 block p-2.5 "
                        placeholder="e.g. https://imagestock.com/francis.png"
                        onChange={(e) =>
                          updateField("profileImage", e.target.value)
                        }
                        value={values.profileImage}
                        aria-describedby={["add-player-image-hint", hasError("profileImage") ? "add-player-image-error" : undefined].filter(Boolean).join(" ")}
                        aria-invalid={hasError("profileImage")}
                        onBlur={() => setFieldTouched("profileImage", true)}
                      />
                      {hasError("profileImage") && (
                        <p id="add-player-image-error" role="alert" className="text-[12px] mt-1 text-custom-danger">
                          {errors.profileImage}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Repeat similar structure for other input fields */}
                <div className="w-full flex flex-col gap-3 md:gap-0 md:flex-row">
                  <label htmlFor="add-player-number" className="w-40 text-slate-700 text-sm font-medium leading-tight">
                    {" "}
                    Player Number*
                  </label>
                  <div className="w-full">
                  <input
                    type="number"
                    id="add-player-number"
                    name="playerNumber"
                    inputMode="numeric"
                    step="1"
                    className="bg-gray-50 border w-full border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-custom-primary-1 focus:border-custom-primary-1 block p-2.5 "
                    placeholder="66"
                    value={values.playerNumber}
                    aria-describedby={["add-player-number-hint", hasError("playerNumber") ? "add-player-number-error" : undefined].filter(Boolean).join(" ")}
                    aria-invalid={hasError("playerNumber")}
                    required
                    onChange={(e) =>
                      updateField(
                        "playerNumber",
                        parseInt(e.target.value, 10)
                      )
                    }
                    onBlur={() => setFieldTouched("playerNumber", true)}
                  />
                  {hasError("playerNumber") && (
                    <p id="add-player-number-error" role="alert" className="text-[12px] mt-1 text-custom-danger">
                      {errors.playerNumber}
                    </p>
                  )}
                  </div>
                </div>
                {/* Dropdown for Position */}
                <div className="w-full flex flex-col gap-3 md:gap-0 md:flex-row">
                  <label htmlFor="add-player-position" className="w-40 text-slate-700 text-sm font-medium leading-tight">
                    Position*
                  </label>
                  <div className="flex flex-col w-full">
                    <select
                      id="add-player-position"
                      name="position"
                      value={values.position}
                      aria-describedby={hasError("position") ? "add-player-position-error" : undefined}
                      aria-invalid={hasError("position")}
                      onBlur={() => setFieldTouched("position", true)}
                      className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
                      onChange={(e) =>
                        updateField("position", e.target.value)
                      }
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
                      <p id="add-player-position-error" role="alert" className="text-[12px] mt-1 text-custom-danger">
                        {errors.position}
                      </p>
                    )}
                  </div>
                </div>

                {/* Dropdown for Player Role */}
                <div className="w-full flex flex-col gap-3 md:gap-0 md:flex-row">
                  <label htmlFor="add-player-role" className="w-40 text-slate-700 text-sm font-medium leading-tight">
                    Player Role*
                  </label>
                  <div className="flex flex-col w-full">
                    <select
                      id="add-player-role"
                      name="playerRole"
                      value={values.playerRole}
                      aria-describedby={hasError("playerRole") ? "add-player-role-error" : undefined}
                      aria-invalid={hasError("playerRole")}
                      onBlur={() => setFieldTouched("playerRole", true)}
                      className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
                      onChange={(e) =>
                        updateField("playerRole", e.target.value)
                      }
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
                      <p id="add-player-role-error" role="alert" className="text-[12px] mt-1 text-custom-danger">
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
                      isAddPlayerLoading ? "bg-white" : "bg-custom-primary-1"
                    }  ${
                      isAddPlayerLoading
                        ? "border-custom-primary-1"
                        : "border-white"
                    }  font-semibold rounded-[0.5125rem]  text-white w-60 h-[2.5rem] px-4 justify-center items-center self-end hover:bg-custom-primary-2 hover:border border-3 hover:border-white hover:text-white`}
                    disabled={isAddPlayerLoading}
                    aria-busy={isAddPlayerLoading}
                    type="submit"
                  >
                    {isAddPlayerLoading ? <><ButtonSpinner /> Adding player...</> : "Add player"}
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
          message={"You have successfully added a player."}
        />
        <AddItemErrorModal
          openModal={openStatussModal}
          setOpenModal={setOpenStatussModal}
          message={getApiErrorMessage(addPlayerError) ?? "We couldn't save the player. Check the form and try again."}
        />
      </Dialog>
    </>
  );
};

export default AddPlayerModal;
