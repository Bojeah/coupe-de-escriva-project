import { Modal, Alert } from "flowbite-react";
import { Form, Formik, getIn } from "formik";
import { useCallback,  useState } from "react";
import { AddFixtureResultProps } from "../store/interfaces/user.interface";
import {
  useCreateFixtureResultMutation,
  useGetSeasonsQuery,
  useGetTeamsQuery,
} from "../store/slices/appSlice";
import ButtonSpinner from "./ButtonSpinner";
import AddItemSuccessModal from "./AddItemSuccessModal";
import AddItemErrorModal from "./AddItemErrorModal";
import { AddFixtureResultSchema } from "../utils/Yup";
import { GameWeek } from "../utils/constants";
import PageLoader from "./PageLoader";
import { getApiErrorMessage } from "../utils/constants";
import Dialog from "./ui/Dialog";
import FocusFirstError from "./ui/FocusFirstError";

interface AddMatchModalProps {
  openModal: boolean;
  setOpenModal: (open: boolean) => void;
}

const AddMatchModal = ({ openModal, setOpenModal }: AddMatchModalProps) => {
  const [isAddMatchLoading, setIsAddMatchLoading] = useState(false);
  const [openStatusModal, setOpenStatusModal] = useState(false);
  const [openStatussModal, setOpenStatussModal] = useState(false);

  const { data: seasonsData } = useGetSeasonsQuery();
  const defaultSeason = seasonsData?.find(
    (season) => season.currentSeason
  );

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
    [
      addMatch,
      setIsAddMatchLoading,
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
        title="Add match"
      >

        {!teamsData ? (
          <PageLoader />
        ) : (
          <Modal.Body className="overflow-y-visible flex flex-col justify-center w-full max-w-[62rem] bg-[#ffffff] gap-8 rounded-[1.1875rem] px-8 pb-8">
            <Formik
              validateOnChange={false}
              initialValues={{
                sport: "", // Provide initial values for all fields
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
              {({ errors, touched, values, setFieldValue, setFieldTouched, submitCount }) => {
                const updateField = (field: string, value: string) =>
                  setFieldValue(field, value, Boolean(getIn(touched, field) || submitCount));
                const hasError = (field: string) =>
                  Boolean(getIn(touched, field) || submitCount > 0) && Boolean(getIn(errors, field));

                return (
                <Form noValidate className="flex w-full flex-col gap-7 overflow-auto">
                  <FocusFirstError />
                  {addMatchIsError && (
                    <Alert color="failure" className="py-3">
                      <span className="font-medium" id="error-alert">
                        {getApiErrorMessage(addMatchError)}
                      </span>
                    </Alert>
                  )}

                  {/* Select Season */}
                  <div className="w-full flex flex-col gap-3 md:gap-0 md:flex-row">
                    <label htmlFor="add-match-season" className="w-40 text-slate-700 text-sm font-medium leading-tight">
                      Select Season*
                    </label>
                    <div className="flex flex-col w-full">
                      <select
                        id="add-match-season"
                        name="season"
                        value={values.season}
                        aria-describedby={hasError("season") ? "add-match-season-error" : undefined}
                        aria-invalid={hasError("season")}
                        onBlur={() => setFieldTouched("season", true)}
                        className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
                        onChange={(e) => {
                          updateField("season", e.target.value);
                        }}
                      >
                        <option value="" disabled>Select season</option>
                        {seasonsData?.map((season) => (
                          <option key={season._id} value={season._id}>
                            {`${season.season}`}
                          </option>
                        ))}
                      </select>
                      {hasError("season") && (
                        <p id="add-match-season-error" role="alert" className="text-[12px] mt-1 text-custom-danger">
                          {getIn(errors, "season")}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Select Sport */}
                  <div className="w-full flex flex-col gap-3 md:gap-0 md:flex-row">
                    <label htmlFor="add-match-sport" className="w-40 text-slate-700 text-sm font-medium leading-tight">
                      Select Sport*
                    </label>
                    <div className="flex flex-col w-full">
                      <select
                        id="add-match-sport"
                        name="sport"
                        value={values.sport}
                        aria-describedby={hasError("sport") ? "add-match-sport-error" : undefined}
                        aria-invalid={hasError("sport")}
                        onBlur={() => setFieldTouched("sport", true)}
                        className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
                        onChange={(e) => {
                          updateField("sport", e.target.value);
                        }}
                      >
                        <option value="" disabled>Select Sport</option>
                        <option key={"football"} value={"football"}>
                          Football
                        </option>
                        <option key={"basketball"} value={"basketball"}>
                          Basketball
                        </option>
                        <option key={"volleyball"} value={"volleyball"}>
                          Volleyball
                        </option>
                      </select>
                      {hasError("sport") && (
                        <p id="add-match-sport-error" role="alert" className="text-[12px] mt-1 text-custom-danger">
                          {getIn(errors, "sport")}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Select Season */}
                  <div className="w-full flex flex-col gap-3 md:gap-0 md:flex-row">
                    <label htmlFor="add-match-division" className="w-40 text-slate-700 text-sm font-medium leading-tight">
                      Select Division*
                    </label>
                    <div className="flex flex-col w-full">
                      <select
                        id="add-match-division"
                        name="division"
                        value={values.division}
                        aria-describedby={hasError("division") ? "add-match-division-error" : undefined}
                        aria-invalid={hasError("division")}
                        onBlur={() => setFieldTouched("division", true)}
                        className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
                        onChange={(e) => {
                          updateField("division", e.target.value);
                        }}
                      >
                        <option value="" disabled>Select Division</option>
                        <option key={"mens"} value={"mens"}>
                          Mens
                        </option>
                        <option key={"womens"} value={"womens"}>
                         Womens
                        </option>
                      </select>
                      {hasError("division") && (
                        <p id="add-match-division-error" role="alert" className="text-[12px] mt-1 text-custom-danger">
                          {getIn(errors, "division")}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Select Team */}
                  <div className="w-full flex flex-col gap-3 md:gap-0 md:flex-row">
                    <label htmlFor="add-match-home-team" className="w-40 text-slate-700 text-sm font-medium leading-tight">
                      Select Home Team*
                    </label>
                    <div className="flex flex-col w-full">
                      <select
                        id="add-match-home-team"
                        name="fixtures.home_team_id"
                        value={values.fixtures.home_team_id}
                        aria-describedby={hasError("fixtures.home_team_id") ? "add-match-home-team-error" : undefined}
                        aria-invalid={hasError("fixtures.home_team_id")}
                        onBlur={() => setFieldTouched("fixtures.home_team_id", true)}
                        className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
                        onChange={(e) => {
                          updateField("fixtures.home_team_id", e.target.value);
                          // Find the selected team object from teams array based on e.target.value
                    
                        }}
                      >
                        <option value="" disabled>Select home team</option>
                        {teamsData?.map((team) => (
                          <option key={team._id} value={team._id}>
                            {`${team.name} - ${team.sport} - ${team.division}`}
                          </option>
                        ))}
                      </select>
                      {hasError("fixtures.home_team_id") && (
                        <p id="add-match-home-team-error" role="alert" className="text-[12px] mt-1 text-custom-danger">
                          {getIn(errors, "fixtures.home_team_id")}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="w-full flex flex-col gap-3 md:gap-0 md:flex-row">
                    <label htmlFor="add-match-away-team" className="w-40 text-slate-700 text-sm font-medium leading-tight">
                      Select Away Team*
                    </label>
                    <div className="flex flex-col w-full">
                      <select
                        id="add-match-away-team"
                        name="fixtures.away_team_id"
                        value={values.fixtures.away_team_id}
                        aria-describedby={hasError("fixtures.away_team_id") ? "add-match-away-team-error" : undefined}
                        aria-invalid={hasError("fixtures.away_team_id")}
                        onBlur={() => setFieldTouched("fixtures.away_team_id", true)}
                        className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
                        onChange={(e) => {
                          updateField("fixtures.away_team_id", e.target.value);
                         
                        }}
                      >
                        <option value="" disabled>Select away team</option>
                        {teamsData?.map((team) => (
                          <option key={team._id} value={team._id}>
                            {`${team.name} - ${team.sport} - ${team.division}`}
                          </option>
                        ))}
                      </select>
                      {hasError("fixtures.away_team_id") && (
                        <p id="add-match-away-team-error" role="alert" className="text-[12px] mt-1 text-custom-danger">
                          {getIn(errors, "fixtures.away_team_id")}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="w-full flex flex-col gap-3 md:gap-0 md:flex-row">
                    <label htmlFor="add-match-date" className="w-40 text-slate-700 text-sm font-medium leading-tight">
                      Date*
                    </label>

                    <div className="flex flex-col w-full">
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
                          value={values.fixtures.date}
                          aria-describedby={hasError("fixtures.date") ? "add-match-date-error" : undefined}
                          aria-invalid={hasError("fixtures.date")}
                          onBlur={() => setFieldTouched("fixtures.date", true)}
                          onChange={(e) =>
                            updateField("fixtures.date", e.target.value)
                          }
                          datepicker-orientation="top"
                          type="date"
                          className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-custom-primary-1 focus:border-custom-primary-1 block w-full ps-10 p-2.5  "
                          placeholder="Select date"
                        />
                      </div>
                      {hasError("fixtures.date") && (
                        <p id="add-match-date-error" role="alert" className="text-[12px] mt-1 text-custom-danger">
                          {getIn(errors, "fixtures.date")}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="w-full flex flex-col gap-3 md:gap-0 md:flex-row">
                    <label htmlFor="add-match-gameweek" className="w-40 text-slate-700 text-sm font-medium leading-tight">
                      Select Gameweek*
                    </label>
                    <div className="flex flex-col w-full">
                      <select
                        id="add-match-gameweek"
                        name="fixtures.gameweek"
                        value={values.fixtures.gameweek}
                        aria-describedby={hasError("fixtures.gameweek") ? "add-match-gameweek-error" : undefined}
                        aria-invalid={hasError("fixtures.gameweek")}
                        onBlur={() => setFieldTouched("fixtures.gameweek", true)}
                        className="flex shadow-none px-4 py-2 bg-white rounded-lg border-[#D9D9D9] w-full items-center"
                        onChange={(e) => {
                          updateField("fixtures.gameweek", e.target.value);
                        }}
                      >
                        {Object.values(GameWeek).map((week) => (
                          <option key={week} value={week}>
                            {week}
                          </option>
                        ))}
                      </select>
                      {hasError("fixtures.gameweek") && (
                          <p id="add-match-gameweek-error" role="alert" className="text-[12px] mt-1 text-custom-danger">
                            {getIn(errors, "fixtures.gameweek")}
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
                      type="submit"
                      className={`${
                        isAddMatchLoading ? "bg-white" : "bg-custom-primary-1"
                      }  ${
                        isAddMatchLoading
                          ? "border-custom-primary-1"
                          : "border-white"
                      }  font-semibold rounded-[0.5125rem]  text-white w-60 h-[2.5rem] px-4 justify-center items-center self-end hover:bg-custom-primary-2 hover:border border-3 hover:border-white hover:text-white`}
                      disabled={isAddMatchLoading}
                      aria-busy={isAddMatchLoading}
                    >
                      {isAddMatchLoading ? <><ButtonSpinner /> Saving fixture...</> : "Save fixture"}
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
          message={"You have successfully added a Fixture."}
        />
        <AddItemErrorModal
          openModal={openStatussModal}
          setOpenModal={setOpenStatussModal}
          message={getApiErrorMessage(addMatchError) ?? "We couldn't save the fixture. Check the form and try again."}
        />
      </Dialog>
    </>
  );
};

export default AddMatchModal;
