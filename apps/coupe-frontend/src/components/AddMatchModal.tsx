import { Modal, Alert } from "flowbite-react";
import { Form, Formik, getIn } from "formik";
import { useCallback, useState } from "react";
import { AddFixtureResultProps } from "../store/interfaces/user.interface";
import {
  useCreateFixtureResultMutation,
  useGetSeasonsQuery,
  useGetTeamsQuery,
} from "../store/slices/appSlice";
import AddItemSuccessModal from "./AddItemSuccessModal";
import AddItemErrorModal from "./AddItemErrorModal";
import { AddFixtureResultSchema } from "../utils/Yup";
import { GameWeek, getApiErrorMessage } from "../utils/constants";
import PageLoader from "./PageLoader";
import Dialog from "./ui/Dialog";
import FocusFirstError from "./ui/FocusFirstError";
import FormField from "./ui/FormField";
import Button from "./ui/Button";

interface AddMatchModalProps {
  openModal: boolean;
  setOpenModal: (open: boolean) => void;
}

const AddMatchModal = ({ openModal, setOpenModal }: AddMatchModalProps) => {
  const [isAddMatchLoading, setIsAddMatchLoading] = useState(false);
  const [openStatusModal, setOpenStatusModal] = useState(false);
  const [openStatussModal, setOpenStatussModal] = useState(false);

  const { data: seasonsData } = useGetSeasonsQuery();
  const defaultSeason = seasonsData?.find((season) => season.currentSeason);

  const [addMatch, { error: addMatchError, isError: addMatchIsError }] =
    useCreateFixtureResultMutation();

  const { data: teamsData } = useGetTeamsQuery();

  const scrollToTarget = () => {
    const targetElement = document.getElementById("error-alert");
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleAddMatch = useCallback(
    async (props: AddFixtureResultProps) => {
      setIsAddMatchLoading(true);

      try {
        const response = await addMatch(props);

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
        setIsAddMatchLoading(false);
      }
    },
    [addMatch]
  );

  return (
    <>
      <Dialog
        dismissible
        size={"2xl"}
        open={openModal}
        onClose={() => setOpenModal(false)}
        title="Add match"
      >
        {!teamsData ? (
          <PageLoader label="Loading teams..." />
        ) : (
          <Modal.Body className="overflow-y-visible flex flex-col justify-center w-full max-w-[62rem] bg-[#ffffff] gap-8 rounded-[1.1875rem] px-8 pb-8">
            <Formik
              validateOnChange={false}
              initialValues={{
                sport: "",
                division: "",
                season: defaultSeason?._id ?? "",
                fixtures: {
                  home_team_id: "",
                  away_team_id: "",
                  date: "",
                  gameweek: GameWeek.GameWeek1,
                },
              }}
              validationSchema={AddFixtureResultSchema}
              onSubmit={handleAddMatch}
            >
              {({
                errors,
                touched,
                values,
                setFieldValue,
                setFieldTouched,
                submitCount,
              }) => {
                const updateField = (field: string, value: string) =>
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
                    {addMatchIsError && (
                      <Alert color="failure" className="py-3">
                        <span className="font-medium" id="error-alert">
                          {getApiErrorMessage(addMatchError)}
                        </span>
                      </Alert>
                    )}

                    <FormField
                      id="add-match-season"
                      label="Select Season*"
                      layout="row"
                      error={fieldError("season")}
                    >
                      <select
                        id="add-match-season"
                        name="season"
                        required
                        value={values.season}
                        aria-describedby={
                          fieldError("season")
                            ? "add-match-season-error"
                            : undefined
                        }
                        aria-invalid={Boolean(fieldError("season"))}
                        onBlur={() => setFieldTouched("season", true)}
                        className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
                        onChange={(e) => updateField("season", e.target.value)}
                      >
                        <option value="" disabled>
                          Select season
                        </option>
                        {seasonsData?.map((season) => (
                          <option key={season._id} value={season._id}>
                            {`${season.season}`}
                          </option>
                        ))}
                      </select>
                    </FormField>

                    <FormField
                      id="add-match-sport"
                      label="Select Sport*"
                      layout="row"
                      error={fieldError("sport")}
                    >
                      <select
                        id="add-match-sport"
                        name="sport"
                        required
                        value={values.sport}
                        aria-describedby={
                          fieldError("sport")
                            ? "add-match-sport-error"
                            : undefined
                        }
                        aria-invalid={Boolean(fieldError("sport"))}
                        onBlur={() => setFieldTouched("sport", true)}
                        className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
                        onChange={(e) => updateField("sport", e.target.value)}
                      >
                        <option value="" disabled>
                          Select Sport
                        </option>
                        <option value="football">Football</option>
                        <option value="basketball">Basketball</option>
                        <option value="volleyball">Volleyball</option>
                      </select>
                    </FormField>

                    <FormField
                      id="add-match-division"
                      label="Select Division*"
                      layout="row"
                      error={fieldError("division")}
                    >
                      <select
                        id="add-match-division"
                        name="division"
                        required
                        value={values.division}
                        aria-describedby={
                          fieldError("division")
                            ? "add-match-division-error"
                            : undefined
                        }
                        aria-invalid={Boolean(fieldError("division"))}
                        onBlur={() => setFieldTouched("division", true)}
                        className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
                        onChange={(e) =>
                          updateField("division", e.target.value)
                        }
                      >
                        <option value="" disabled>
                          Select Division
                        </option>
                        <option value="mens">Mens</option>
                        <option value="womens">Womens</option>
                      </select>
                    </FormField>

                    <FormField
                      id="add-match-home-team"
                      label="Select Home Team*"
                      layout="row"
                      error={fieldError("fixtures.home_team_id")}
                    >
                      <select
                        id="add-match-home-team"
                        name="fixtures.home_team_id"
                        required
                        value={values.fixtures.home_team_id}
                        aria-describedby={
                          fieldError("fixtures.home_team_id")
                            ? "add-match-home-team-error"
                            : undefined
                        }
                        aria-invalid={Boolean(
                          fieldError("fixtures.home_team_id")
                        )}
                        onBlur={() =>
                          setFieldTouched("fixtures.home_team_id", true)
                        }
                        className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
                        onChange={(e) =>
                          updateField("fixtures.home_team_id", e.target.value)
                        }
                      >
                        <option value="" disabled>
                          Select home team
                        </option>
                        {teamsData?.map((team) => (
                          <option key={team._id} value={team._id}>
                            {`${team.name} - ${team.sport} - ${team.division}`}
                          </option>
                        ))}
                      </select>
                    </FormField>

                    <FormField
                      id="add-match-away-team"
                      label="Select Away Team*"
                      layout="row"
                      error={fieldError("fixtures.away_team_id")}
                    >
                      <select
                        id="add-match-away-team"
                        name="fixtures.away_team_id"
                        required
                        value={values.fixtures.away_team_id}
                        aria-describedby={
                          fieldError("fixtures.away_team_id")
                            ? "add-match-away-team-error"
                            : undefined
                        }
                        aria-invalid={Boolean(
                          fieldError("fixtures.away_team_id")
                        )}
                        onBlur={() =>
                          setFieldTouched("fixtures.away_team_id", true)
                        }
                        className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
                        onChange={(e) =>
                          updateField("fixtures.away_team_id", e.target.value)
                        }
                      >
                        <option value="" disabled>
                          Select away team
                        </option>
                        {teamsData?.map((team) => (
                          <option key={team._id} value={team._id}>
                            {`${team.name} - ${team.sport} - ${team.division}`}
                          </option>
                        ))}
                      </select>
                    </FormField>

                    <FormField
                      id="add-match-date"
                      label="Date*"
                      layout="row"
                      error={fieldError("fixtures.date")}
                    >
                      <div className="relative w-full">
                        <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none">
                          <svg
                            className="w-4 h-4 text-gray-500"
                            aria-hidden="true"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M20 4a2 2 0 0 0-2-2h-2V1a1 1 0 0 0-2 0v1h-3V1a1 1 0 0 0-2 0v1H6V1a1 1 0 0 0-2 0v1H2a2 2 0 0 0-2 2v2h20V4ZM0 18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8H0v10Zm5-8h10a1 1 0 0 1 0 2H5a1 1 0 0 1 0-2Z" />
                          </svg>
                        </div>
                        <input
                          id="add-match-date"
                          name="fixtures.date"
                          required
                          value={values.fixtures.date}
                          aria-describedby={
                            fieldError("fixtures.date")
                              ? "add-match-date-error"
                              : undefined
                          }
                          aria-invalid={Boolean(fieldError("fixtures.date"))}
                          onBlur={() => setFieldTouched("fixtures.date", true)}
                          onChange={(e) =>
                            updateField("fixtures.date", e.target.value)
                          }
                          type="date"
                          className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-custom-primary-1 focus:border-custom-primary-1 block w-full ps-10 p-2.5"
                          placeholder="Select date"
                        />
                      </div>
                    </FormField>

                    <FormField
                      id="add-match-gameweek"
                      label="Select Gameweek*"
                      layout="row"
                      error={fieldError("fixtures.gameweek")}
                    >
                      <select
                        id="add-match-gameweek"
                        name="fixtures.gameweek"
                        required
                        value={values.fixtures.gameweek}
                        aria-describedby={
                          fieldError("fixtures.gameweek")
                            ? "add-match-gameweek-error"
                            : undefined
                        }
                        aria-invalid={Boolean(fieldError("fixtures.gameweek"))}
                        onBlur={() =>
                          setFieldTouched("fixtures.gameweek", true)
                        }
                        className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
                        onChange={(e) =>
                          updateField("fixtures.gameweek", e.target.value)
                        }
                      >
                        {Object.values(GameWeek).map((week) => (
                          <option key={week} value={week}>
                            {week}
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
                        type="submit"
                        className={`${
                          isAddMatchLoading
                            ? "bg-white border-custom-primary-1 text-custom-primary-1"
                            : "bg-custom-primary-1 border-white text-white"
                        } font-semibold rounded-[0.5125rem] w-full sm:w-60 min-h-11 px-4 justify-center items-center hover:bg-custom-primary-2 hover:border border-3 hover:border-white hover:text-white`}
                        loading={isAddMatchLoading}
                        loadingLabel="Saving fixture..."
                      >
                        Save fixture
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
          message={"Fixture saved."}
        />
        <AddItemErrorModal
          openModal={openStatussModal}
          setOpenModal={setOpenStatussModal}
          message={
            getApiErrorMessage(addMatchError) ??
            "We couldn't save the fixture. Check the form and try again."
          }
        />
      </Dialog>
    </>
  );
};

export default AddMatchModal;
