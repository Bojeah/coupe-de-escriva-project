import { Modal, Alert } from "flowbite-react";
import { Form, Formik } from "formik";
import React, { useCallback, useEffect, useState } from "react";
import { PlayerLineup, TeamLineup } from "../store/interfaces/user.interface";
import {
  useAddLineUpMutation,
  useGetFixtureResultByIdQuery,
  useGetPlayersByTeamIdQuery,
} from "../store/slices/appSlice";
import AddItemSuccessModal from "./AddItemSuccessModal";
import AddItemErrorModal from "./AddItemErrorModal";
import { AddLineupSchema } from "../utils/Yup";
import { useParams } from "react-router-dom";
import { getApiErrorMessage } from "../utils/constants";
import Dialog from "./ui/Dialog";
import FormField from "./ui/FormField";
import FocusFirstError from "./ui/FocusFirstError";
import Button from "./ui/Button";
import EmptyState from "./ui/EmptyState";

interface AddLineUpModalProps {
  openModal: boolean;
  setOpenModal: (open: boolean) => void;
}

const AddLineUpModal: React.FC<AddLineUpModalProps> = ({
  openModal,
  setOpenModal,
}) => {
  const [isAddLineUpLoading, setIsAddLineUpLoading] = useState(false);
  const [openStatusModal, setOpenStatusModal] = useState(false);
  const [openStatussModal, setOpenStatussModal] = useState(false);
  const [team, setTeam] = useState<string>("");
  const [selectedPlayers, setSelectedPlayers] = useState<PlayerLineup[]>([]);
  const { id: fixtureResultId } = useParams<{ id: string }>();

  const { data: fixtureResultData } = useGetFixtureResultByIdQuery(
    fixtureResultId,
    {
      refetchOnMountOrArgChange: 10,
    }
  );

  const [addLineUp, { error: addLineUpError, isError: addLineUpIsError }] =
    useAddLineUpMutation();

  const { data: playersData } = useGetPlayersByTeamIdQuery(team, {
    refetchOnMountOrArgChange: 10, 
  });

  useEffect(() => {
    if (playersData) {
      setSelectedPlayers(
        playersData?.map((player) => ({
          player_id: player._id,
          isSubstitute: true,
        }))
      );
    }
  }, [playersData, team]);

  const handlePlayerSelection = (selectedPlayer: PlayerLineup) => {
    setSelectedPlayers((prevPlayers) =>
      prevPlayers.map((p) =>
        p.player_id === selectedPlayer.player_id
          ? { ...p, isSubstitute: !p.isSubstitute }
          : p
      )
    );
  };

  const handleAddLineUp = useCallback(
    async (props: TeamLineup) => {
      setIsAddLineUpLoading(true);
      try {
        const lineupObject = {
          id: fixtureResultId,
          ...props,
          players: selectedPlayers,
        };
        const response = await addLineUp(lineupObject);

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
        setIsAddLineUpLoading(false);
      }
    },
    [
      addLineUp,
      setIsAddLineUpLoading,
      setOpenStatusModal,
      setOpenStatussModal,
      selectedPlayers,
      fixtureResultId,
    ]
  );

  const scrollToTarget = () => {
    const targetElement = document.getElementById("error-alert");
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      <Dialog
        dismissible
        size={"2xl"}
        open={openModal}
        onClose={() => setOpenModal(false)}
        title="Add lineup"
      >

        <Modal.Body className="overflow-y-visible flex flex-col justify-center w-full max-w-[62rem] bg-[#ffffff] gap-8 rounded-[1.1875rem] px-8 pb-8">
          <Formik
            validateOnChange={false}
            initialValues={{
              team_id: "",
              players: selectedPlayers,
            }}
            validationSchema={AddLineupSchema}
            onSubmit={handleAddLineUp}
          >
            {({ errors, touched, submitCount, setFieldValue, setFieldTouched }) => {
              const teamError = touched.team_id || submitCount > 0 ? errors.team_id : undefined;
              return (
              <Form noValidate className="flex w-full flex-col gap-7 overflow-auto">
                <FocusFirstError />
                {addLineUpIsError && (
                  <Alert color="failure" className="py-3">
                    <span className="font-medium" id="error-alert">
                      {getApiErrorMessage(addLineUpError)}
                    </span>
                  </Alert>
                )}

                {/* Select Team */}
                <FormField id="lineup-team" label="Team" layout="row" error={teamError}>
                    <select
                      id="lineup-team"
                      name="team_id"
                      required
                      aria-describedby={teamError ? "lineup-team-error" : undefined}
                      aria-invalid={Boolean(teamError)}
                      className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
                      onChange={(e) => {
                        setFieldValue("team_id", e.target.value, Boolean(touched.team_id || submitCount));
                        setTeam(e.target.value);
                      }}
                      onBlur={() => setFieldTouched("team_id", true)}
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

                <fieldset className="w-full">
                  <legend className="mb-3 text-sm font-medium text-slate-700">
                    Select players for the starting lineup
                  </legend>
                    <div className="relative overflow-x-auto border sm:rounded-lg">
                      <table className="w-full text-sm text-left rtl:text-right text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 ">
                          <tr>
                            <th scope="col" className="px-6 py-3">
                              Select
                            </th>
                            <th scope="col" className="px-6 py-3">
                              Player Name
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {playersData?.map((player) => {
                              const selectedPlayer: PlayerLineup | undefined =
                                selectedPlayers.find(
                                  (selectedPlayer) =>
                                    selectedPlayer.player_id === player._id
                                );

                              const isChecked = selectedPlayer
                                ? !selectedPlayer.isSubstitute
                                : false;

                              return (
                                <tr
                                  key={player._id}
                                  className="bg-white border-b dark:bg-gray-800 hover:bg-gray-50"
                                >
                                  <td className="w-12 p-2">
                                    <label
                                      htmlFor={`lineup-player-${player._id}`}
                                      className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center"
                                    >
                                      <input
                                        id={`lineup-player-${player._id}`}
                                        type="checkbox"
                                        checked={isChecked}
                                        onChange={() => {
                                          if (selectedPlayer) {
                                            handlePlayerSelection(selectedPlayer);
                                          }
                                        }}
                                        className="w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                                      />
                                      <span className="sr-only">
                                        Include {player.firstname} {player.lastname} in the starting lineup
                                      </span>
                                    </label>
                                  </td>
                                  <td className="px-6 py-4">
                                    {player.firstname} {player.lastname}
                                  </td>
                                </tr>
                              );
                            })}
                        </tbody>
                      </table>
                    </div>
                    {!playersData?.length && <EmptyState title="No players available" description="Choose a team with registered players." />}
                </fieldset>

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
                      isAddLineUpLoading
                        ? "bg-white border-custom-primary-1 text-custom-primary-1"
                        : "bg-custom-primary-1 border-white text-white"
                    } font-semibold rounded-[0.5125rem] w-full sm:w-60 min-h-11 px-4 justify-center items-center hover:bg-custom-primary-2 hover:border border-3 hover:border-white hover:text-white`}
                    loading={isAddLineUpLoading}
                    loadingLabel="Saving lineup..."
                    type="submit"
                  >
                    Save lineup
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
          message={"Lineup saved."}
        />
        <AddItemErrorModal
          openModal={openStatussModal}
          setOpenModal={setOpenStatussModal}
          message={
            getApiErrorMessage(addLineUpError) ??
            "We couldn't save the lineup. Check the form and try again."
          }
        />
      </Dialog>
    </>
  );
};

export default AddLineUpModal;
