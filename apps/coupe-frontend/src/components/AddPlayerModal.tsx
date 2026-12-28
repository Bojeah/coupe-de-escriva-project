import { Modal, Alert } from "flowbite-react";
import { Form, Formik, getIn } from "formik";
import { useCallback, useState } from "react";
import { AddPlayerProps } from "../store/interfaces/user.interface";
import {
  useCreatePlayerMutation,
  useGetSeasonsQuery,
  useGetTeamsQuery,
} from "../store/slices/appSlice";
import AddItemSuccessModal from "./AddItemSuccessModal";
import AddItemErrorModal from "./AddItemErrorModal";
import { AddPlayerSchema } from "../utils/Yup";
import {
  FootballPosition,
  BasketballPosition,
  VolleyballPosition,
  PlayerRole,
  getApiErrorMessage,
} from "../utils/constants";
import Dialog from "./ui/Dialog";
import FocusFirstError from "./ui/FocusFirstError";
import FormField from "./ui/FormField";
import Button from "./ui/Button";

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
  const defaultSeason = seasonsData?.find((season) => season.currentSeason);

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
    [addPlayer]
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
              position: FootballPosition.FORWARD,
              playerRole: PlayerRole.PLAYER,
              profileImage: "",
            }}
            validationSchema={AddPlayerSchema}
            onSubmit={handleAddPlayer}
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
                  {addPlayerIsError && (
                    <Alert color="failure" className="py-3">
                      <span className="font-medium" id="error-alert">
                        {getApiErrorMessage(addPlayerError)}
                      </span>
                    </Alert>
                  )}

                  <FormField
                    id="add-player-season"
                    label="Select Season*"
                    layout="row"
                    error={fieldError("season")}
                  >
                    <select
                      id="add-player-season"
                      name="season"
                      required
                      value={values.season}
                      aria-describedby={
                        fieldError("season")
                          ? "add-player-season-error"
                          : undefined
                      }
                      aria-invalid={Boolean(fieldError("season"))}
                      onBlur={() => setFieldTouched("season", true)}
                      className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
                      onChange={(e) => updateField("season", e.target.value)}
                    >
                      {seasonsData?.map((season) => (
                        <option key={season._id} value={season._id}>
                          {`${season.season}`}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <FormField
                    id="add-player-team"
                    label="Select Team*"
                    layout="row"
                    error={fieldError("team")}
                  >
                    <select
                      id="add-player-team"
                      name="team"
                      required
                      value={values.team}
                      aria-describedby={
                        fieldError("team") ? "add-player-team-error" : undefined
                      }
                      aria-invalid={Boolean(fieldError("team"))}
                      onBlur={() => setFieldTouched("team", true)}
                      className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
                      onChange={(e) => {
                        updateField("team", e.target.value);
                        const selectedTeam = teamsData?.find(
                          (team) => team._id === e.target.value
                        );
                        setSelectedTeamSport(selectedTeam?.sport ?? "");
                      }}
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
                    id="add-player-firstname"
                    label="First Name*"
                    layout="row"
                    error={fieldError("firstname")}
                  >
                    <input
                      id="add-player-firstname"
                      name="firstname"
                      type="text"
                      autoComplete="given-name"
                      className="bg-gray-50 border w-full border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-custom-primary-1 focus:border-custom-primary-1 block p-2.5"
                      placeholder="Enter first name"
                      value={values.firstname}
                      aria-describedby={
                        fieldError("firstname")
                          ? "add-player-firstname-error"
                          : undefined
                      }
                      aria-invalid={Boolean(fieldError("firstname"))}
                      onChange={(e) => updateField("firstname", e.target.value)}
                      onBlur={() => setFieldTouched("firstname", true)}
                      required
                    />
                  </FormField>

                  <FormField
                    id="add-player-lastname"
                    label="Last Name*"
                    layout="row"
                    error={fieldError("lastname")}
                  >
                    <input
                      id="add-player-lastname"
                      name="lastname"
                      type="text"
                      autoComplete="family-name"
                      className="bg-gray-50 border w-full border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-custom-primary-1 focus:border-custom-primary-1 block p-2.5"
                      placeholder="Enter last name"
                      value={values.lastname}
                      aria-describedby={
                        fieldError("lastname")
                          ? "add-player-lastname-error"
                          : undefined
                      }
                      aria-invalid={Boolean(fieldError("lastname"))}
                      onChange={(e) => updateField("lastname", e.target.value)}
                      onBlur={() => setFieldTouched("lastname", true)}
                      required
                    />
                  </FormField>

                  <FormField
                    id="add-player-image"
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
                        id="add-player-image"
                        name="profileImage"
                        className="bg-gray-50 border w-full border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-custom-primary-1 focus:border-custom-primary-1 block p-2.5"
                        placeholder="e.g. https://imagestock.com/francis.png"
                        onChange={(e) =>
                          updateField("profileImage", e.target.value)
                        }
                        value={values.profileImage}
                        aria-describedby={[
                          "add-player-image-hint",
                          fieldError("profileImage")
                            ? "add-player-image-error"
                            : undefined,
                        ]
                          .filter(Boolean)
                          .join(" ")}
                        aria-invalid={Boolean(fieldError("profileImage"))}
                        onBlur={() => setFieldTouched("profileImage", true)}
                      />
                    </div>
                  </FormField>

                  <FormField
                    id="add-player-number"
                    label="Player Number*"
                    layout="row"
                    hint="Enter a whole number greater than zero."
                    error={fieldError("playerNumber")}
                  >
                    <input
                      type="number"
                      id="add-player-number"
                      name="playerNumber"
                      inputMode="numeric"
                      step="1"
                      className="bg-gray-50 border w-full border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-custom-primary-1 focus:border-custom-primary-1 block p-2.5"
                      placeholder="66"
                      value={values.playerNumber}
                      aria-describedby={[
                        "add-player-number-hint",
                        fieldError("playerNumber")
                          ? "add-player-number-error"
                          : undefined,
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      aria-invalid={Boolean(fieldError("playerNumber"))}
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
                    />
                  </FormField>

                  <FormField
                    id="add-player-position"
                    label="Position*"
                    layout="row"
                    error={fieldError("position")}
                  >
                    <select
                      id="add-player-position"
                      name="position"
                      value={values.position}
                      aria-describedby={
                        fieldError("position")
                          ? "add-player-position-error"
                          : undefined
                      }
                      aria-invalid={Boolean(fieldError("position"))}
                      onBlur={() => setFieldTouched("position", true)}
                      className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
                      onChange={(e) => updateField("position", e.target.value)}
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
                    id="add-player-role"
                    label="Player Role*"
                    layout="row"
                    error={fieldError("playerRole")}
                  >
                    <select
                      id="add-player-role"
                      name="playerRole"
                      value={values.playerRole}
                      aria-describedby={
                        fieldError("playerRole")
                          ? "add-player-role-error"
                          : undefined
                      }
                      aria-invalid={Boolean(fieldError("playerRole"))}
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
                        isAddPlayerLoading
                          ? "bg-white border-custom-primary-1 text-custom-primary-1"
                          : "bg-custom-primary-1 border-white text-white"
                      } font-semibold rounded-[0.5125rem] w-full sm:w-60 min-h-11 px-4 justify-center items-center hover:bg-custom-primary-2 hover:border border-3 hover:border-white hover:text-white`}
                      loading={isAddPlayerLoading}
                      loadingLabel="Adding player..."
                      type="submit"
                    >
                      Add player
                    </Button>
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
          message={
            getApiErrorMessage(addPlayerError) ??
            "We couldn't save the player. Check the form and try again."
          }
        />
      </Dialog>
    </>
  );
};

export default AddPlayerModal;
