import { Modal, Alert } from "flowbite-react";
import { Form, Formik } from "formik";
import { useCallback, useState } from "react";
import { AddMatchStatsProps } from "../store/interfaces/user.interface";
import {
  useGetFixtureResultByIdQuery,
  useGetPlayersByTeamIdQuery,
  useUpdateFixtureResultStatsMutation,
} from "../store/slices/appSlice";
import AddItemSuccessModal from "./AddItemSuccessModal";
import AddItemErrorModal from "./AddItemErrorModal";
import { AddMatchStatsSchema } from "../utils/Yup";
import { useParams } from "react-router-dom";
import { getApiErrorMessage, getRelevantStats } from "../utils/constants";
import Dialog from "./ui/Dialog";
import FormField from "./ui/FormField";
import FocusFirstError from "./ui/FocusFirstError";
import Button from "./ui/Button";

interface AddMatchStatsModalProps {
  openModal: boolean;
  setOpenModal: (open: boolean) => void;
}

const AddMatchStatsModal = ({
  openModal,
  setOpenModal,
}: AddMatchStatsModalProps) => {
  const [isAddMatchStatsLoading, setIsAddMatchStatsLoading] = useState(false);
  const [openStatusModal, setOpenStatusModal] = useState(false);
  const [openStatussModal, setOpenStatussModal] = useState(false);

  const [team, setTeam] = useState<string>("");
  const { id: fixtureResultId } = useParams<{ id: string }>();

  const { data: fixtureResultData } =
    useGetFixtureResultByIdQuery(fixtureResultId);

  const { data: playersData } = useGetPlayersByTeamIdQuery(team);

  const [
    addMatchStats,
    { error: addMatchStatsError, isError: addMatchStatsIsError },
  ] = useUpdateFixtureResultStatsMutation();

  const scrollToTarget = () => {
    const targetElement = document.getElementById("error-alert");
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleAddMatchStats = useCallback(
    async (values: {
      team: string;
      player_id: string;
      selectedStat: string;
      selectedNumber: string | number;
    }) => {
      setIsAddMatchStatsLoading(true);

      try {
        // Prepare the payload for adding match stats
        const payload: AddMatchStatsProps = {
          team: values.team,
          player_id: values.player_id,
          stat: {
            [values.selectedStat]: parseInt(String(values.selectedNumber), 10),
          },
        };

        // Add the match stats
        const response = await addMatchStats({
          id: fixtureResultId,
          props: payload,
        });

        // Check if the operation was successful
        if ("data" in response) {
          setOpenStatusModal(true);
        }

        // Handle errors
        if ("error" in response) {
          scrollToTarget();
          setOpenStatussModal(true);
        }
      } catch (error) {
        console.error(error);
        setOpenStatussModal(true);
      } finally {
        setIsAddMatchStatsLoading(false);
      }
    },
    [addMatchStats, fixtureResultId]
  );

  return (
    <>
      <Dialog
        dismissible
        size={"2xl"}
        open={openModal}
        onClose={() => setOpenModal(false)}
        title="Add match stats"
      >

        <Modal.Body className="overflow-y-visible flex flex-col justify-center w-full max-w-[62rem] bg-[#ffffff] gap-8 rounded-[1.1875rem] px-8 pb-8">
          <Formik
            validateOnChange={false}
            initialValues={{
              team: "",
              player_id: "",
              selectedStat: "",
              selectedNumber: 0,
            }}
            validationSchema={AddMatchStatsSchema}
            onSubmit={handleAddMatchStats}
          >
            {({ errors, touched, submitCount, setFieldValue, setFieldTouched }) => (
              <Form noValidate className="flex w-full flex-col gap-7 overflow-auto">
                <FocusFirstError />
                {addMatchStatsIsError && (
                  <Alert color="failure" className="py-3">
                    <span className="font-medium" id="error-alert">
                      {getApiErrorMessage(addMatchStatsError)}
                    </span>
                  </Alert>
                )}

                {/* Select Team */}
                <FormField id="match-stats-team" label="Team" layout="row" error={touched.team || submitCount > 0 ? errors.team : undefined}>
                    <select
                      id="match-stats-team"
                      name="team"
                      required
                      aria-describedby={touched.team || submitCount > 0 ? "match-stats-team-error" : undefined}
                      aria-invalid={Boolean((touched.team || submitCount > 0) && errors.team)}
                      className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
                      onChange={(e) => {
                        setFieldValue("team", e.target.value, Boolean(touched.team || submitCount));
                        setTeam(e.target.value);
                      }}
                      onBlur={() => setFieldTouched("team", true)}
                    >
                      <option value="">Select team</option>
                      {fixtureResultData &&
                        [
                          fixtureResultData?.fixtures?.home_team_id,
                          fixtureResultData?.fixtures?.away_team_id,
                        ].map((team) => (
                          <option key={team?._id} value={team?._id}>
                            {`${team?.name} - ${team?.sport} - ${team?.division}`}
                          </option>
                        ))}
                    </select>
                </FormField>

                <FormField id="match-stats-player" label="Player" layout="row" error={touched.player_id || submitCount > 0 ? errors.player_id : undefined}>
                    <select
                      id="match-stats-player"
                      name="player_id"
                      required
                      aria-describedby={touched.player_id || submitCount > 0 ? "match-stats-player-error" : undefined}
                      aria-invalid={Boolean((touched.player_id || submitCount > 0) && errors.player_id)}
                      className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
                      onChange={(e) => {
                        setFieldValue("player_id", e.target.value, Boolean(touched.player_id || submitCount));
                      }}
                      onBlur={() => setFieldTouched("player_id", true)}
                    >
                      <option value="">Select Player</option>
                      {playersData &&
                        playersData?.map((player) => (
                          <option key={player?._id} value={player?._id}>
                            {player.firstname} {player.lastname}
                          </option>
                        ))}
                    </select>
                </FormField>

                {/* Select Stat */}
                <FormField id="match-stats-stat" label="Stat" layout="row" error={touched.selectedStat || submitCount > 0 ? errors.selectedStat : undefined}>
                    <select
                      id="match-stats-stat"
                      name="selectedStat"
                      required
                      aria-describedby={touched.selectedStat || submitCount > 0 ? "match-stats-stat-error" : undefined}
                      aria-invalid={Boolean((touched.selectedStat || submitCount > 0) && errors.selectedStat)}
                      className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
                      onChange={(e) => {
                        setFieldValue("selectedStat", e.target.value, Boolean(touched.selectedStat || submitCount));
                      }}
                      onBlur={() => setFieldTouched("selectedStat", true)}
                    >
                      <option value="">Select stat</option>
                      {fixtureResultData?.sport &&
                        getRelevantStats(fixtureResultData.sport).map(
                          (stat) => (
                            <option key={stat} value={stat}>
                              {stat}
                            </option>
                          )
                        )}
                    </select>
                </FormField>

                {/* Select Number */}
                <FormField id="match-stats-number" label="Number" layout="row" hint="Enter a whole number greater than zero." error={touched.selectedNumber || submitCount > 0 ? errors.selectedNumber : undefined}>
                    <input
                      id="match-stats-number"
                      name="selectedNumber"
                      type="number"
                      inputMode="numeric"
                      step="1"
                      min="1"
                      aria-describedby={["match-stats-number-hint", touched.selectedNumber || submitCount > 0 ? "match-stats-number-error" : undefined].filter(Boolean).join(" ")}
                      aria-invalid={Boolean((touched.selectedNumber || submitCount > 0) && errors.selectedNumber)}
                      className="shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full"
                      required
                      placeholder="1"
                      onChange={(e) => {
                        setFieldValue("selectedNumber", e.target.value, Boolean(touched.selectedNumber || submitCount));
                      }}
                      onBlur={() => setFieldTouched("selectedNumber", true)}
                    />
                </FormField>

                <div className="flex border-0 justify-between w-full">
                  <Button
                    type="button"
                    className={`font-semibold rounded-[0.5125rem] text-custom-primary-1 w-60 h-[2.5rem] px-4 justify-center items-center self-end hover:bg-white hover:border border-3 hover:border-custom-primary-1 hover:text-custom-primary-1`}
                    onClick={() => setOpenModal(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    className={`${
                      isAddMatchStatsLoading
                        ? "bg-white"
                        : "bg-custom-primary-1"
                    }  ${
                      isAddMatchStatsLoading
                        ? "border-custom-primary-1"
                        : "border-white"
                    }  font-semibold rounded-[0.5125rem]  text-white w-60 h-[2.5rem] px-4 justify-center items-center self-end hover:bg-custom-primary-2 hover:border border-3 hover:border-white hover:text-white`}
                    disabled={isAddMatchStatsLoading}
                    loading={isAddMatchStatsLoading}
                    loadingLabel="Saving match stats..."
                    type="submit"
                  >
                    Save match stats
                  </Button>
                </div>
              </Form>
            )}
          </Formik>
        </Modal.Body>

        <AddItemSuccessModal
          openModal={openStatusModal}
          setOpenModal={setOpenStatusModal}
          setOpenParentModal={setOpenModal}
          message={"You have successfully added a MatchStats."}
        />
        <AddItemErrorModal
          openModal={openStatussModal}
          setOpenModal={setOpenStatussModal}
          message={"An error occurred while adding the MatchStats."}
        />
      </Dialog>
    </>
  );
};

export default AddMatchStatsModal;
