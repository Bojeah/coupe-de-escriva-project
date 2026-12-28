import { Dropdown, DropdownItem } from "flowbite-react";
import { useState } from "react";
import {
  FaArrowRight,
  FaChevronDown,
  FaChevronUp,
  FaMinus,
} from "react-icons/fa";
import { Link } from "react-router-dom";
import {
  useGetSeasonsQuery,
  useGetStandingsBySeasonDivisionSportQuery,
} from "../store/slices/appSlice";
import { RootState } from "../store/store";
import { useSelector } from "react-redux";
import {
  BasketballStandingMetric,
  BasketballStandingMetricAbbreviation,
  FootballStandingMetric,
  FootballStandingMetricAbbreviation,
  Sports,
  VolleyballStandingMetric,
  VolleyballStandingMetricAbbreviation,
} from "../store/interfaces/user.interface";
import PageLoader from "./PageLoader";
import RequestError from "./ui/RequestError";
import EmptyState from "./ui/EmptyState";

const HomeStandings = () => {
  const [selectedType, setSelectedType] = useState("mens");

  const activeSportMenu = useSelector((state: RootState) => state.sport);

  const {
    data: seasonsData,
    isLoading: isLoadingSeasons,
    isError: seasonsError,
    refetch: refetchSeasons,
  } = useGetSeasonsQuery();
  const defaultSeason = seasonsData?.find((season) => season.currentSeason);

  const {
    data: standingsData,
    isLoading: isLoadingStandings,
    isError: standingsError,
    refetch: refetchStandings,
  } = useGetStandingsBySeasonDivisionSportQuery(
    {
      seasonId: defaultSeason?._id,
      division: selectedType,
      sport: activeSportMenu?.sport,
    },
    {
      refetchOnMountOrArgChange: 10,
    }
  );

  const handleTypeChange = (type: string) => {
    setSelectedType(type);
  };

  const metricAbbreviations =
    activeSportMenu.sport === Sports.Football
      ? Object.values(FootballStandingMetricAbbreviation)
      : activeSportMenu.sport === Sports.Basketball
        ? Object.values(BasketballStandingMetricAbbreviation)
        : Object.values(VolleyballStandingMetricAbbreviation);

  const metricFullNames =
    activeSportMenu.sport === Sports.Football
      ? Object.values(FootballStandingMetric)
      : activeSportMenu.sport === Sports.Basketball
        ? Object.values(BasketballStandingMetric)
        : Object.values(VolleyballStandingMetric);

  const isMetricVisibleMobile = (index: number, total: number) =>
    index < 1 || index >= total - 2;

  return (
    <section className="flex flex-col gap-8">
      <div className="flex w-full items-center justify-between gap-4">
        <h2 className="md:text-3xl text-2xl font-bold">Standings</h2>
        <Link
          to={"/standings"}
          className="flex gap-2 items-center hover:text-custom-primary-1 shrink-0"
        >
          <span className="md:text-base text-sm">View Standings</span>
          <FaArrowRight size={"13"} aria-hidden="true" />
        </Link>
      </div>
      <div className="flex w-full flex-col lg:flex-row justify-between gap-16 lg:gap-20">
        <div className="flex flex-col gap-8 min-w-0 flex-1">
          <div className="flex flex-col md:flex-row md:gap-12 gap-4">
            <div className="flex flex-col gap-2">
              <p
                id="home-standings-type-label"
                className="font-medium text-base md:text-lg"
              >
                Type
              </p>
              <div className="border-2 w-full sm:w-[15.25rem] border-[#D9D9D9] rounded-[0.5rem]">
                <Dropdown
                  color=""
                  style={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "flex-start",
                  }}
                  label={selectedType[0].toUpperCase() + selectedType.slice(1)}
                  placement="bottom"
                  arrowIcon={false}
                  aria-labelledby="home-standings-type-label"
                >
                  <DropdownItem onClick={() => handleTypeChange("mens")}>
                    Mens
                  </DropdownItem>
                  <DropdownItem onClick={() => handleTypeChange("womens")}>
                    Womens
                  </DropdownItem>
                </Dropdown>
              </div>
            </div>
          </div>

          {isLoadingSeasons || isLoadingStandings ? (
            <PageLoader label="Loading standings..." />
          ) : seasonsError || standingsError ? (
            <RequestError
              onRetry={() => {
                if (seasonsError) void refetchSeasons();
                if (standingsError) void refetchStandings();
              }}
            />
          ) : !standingsData?.length ? (
            <EmptyState
              title="No standings available"
              description="Standings for this division aren't available yet."
            />
          ) : (
            <div
              className="w-full overflow-x-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-custom-primary-1"
              tabIndex={0}
              role="region"
              aria-label="Standings table"
            >
              <table className="w-full border-collapse text-left">
                <caption className="sr-only">
                  {activeSportMenu.sport} {selectedType} standings
                </caption>
                <thead>
                  <tr className="text-gray-600 font-semibold">
                    <th scope="col" className="px-3 py-5 text-center">
                      Pos
                    </th>
                    <th scope="col" className="px-3 py-5">
                      Team
                    </th>
                    {metricAbbreviations.map((metricAbbreviation, index) => (
                      <th
                        key={metricAbbreviation}
                        scope="col"
                        className={`px-2 py-5 text-center ${
                          isMetricVisibleMobile(
                            index,
                            metricAbbreviations.length
                          )
                            ? ""
                            : "hidden md:table-cell"
                        }`}
                      >
                        <abbr
                          title={metricFullNames[index] ?? metricAbbreviation}
                          className="no-underline"
                        >
                          {metricAbbreviation}
                        </abbr>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {standingsData.map((standing, rowIndex) => {
                    const movementLabel =
                      standing.prevPosition &&
                      standing.prevPosition < standing.position
                        ? "Moved down"
                        : standing.prevPosition &&
                            standing.prevPosition > standing.position
                          ? "Moved up"
                          : "No change";

                    return (
                      <tr
                        key={standing.team._id ?? rowIndex}
                        className={`border-b-2 border-gray-300 ${
                          rowIndex < 2 ? "border-l-4 border-l-[#4D8A2F]" : ""
                        }`}
                      >
                        <td className="px-3 py-5">
                          <span className="flex items-center justify-center gap-2 font-bold">
                            {standing.prevPosition &&
                            standing.prevPosition < standing.position ? (
                              <FaChevronDown color="red" aria-hidden="true" />
                            ) : standing.prevPosition &&
                              standing.prevPosition > standing.position ? (
                              <FaChevronUp color="green" aria-hidden="true" />
                            ) : (
                              <FaMinus color="grey" aria-hidden="true" />
                            )}
                            <span>{standing.position}</span>
                            <span className="sr-only"> ({movementLabel})</span>
                          </span>
                        </td>
                        <th scope="row" className="px-3 py-5 font-bold">
                          <span className="flex items-center gap-3">
                            <img
                              src={`/assets/images/${standing.team.name
                                .toLowerCase()
                                .replace(/\s+/g, "-")}-logo.svg`}
                              alt=""
                              className="w-fit h-7 shrink-0"
                            />
                            <span>{standing.team.name}</span>
                          </span>
                        </th>
                        {standing.metrics.map((metric, metricIndex) => {
                          const total = standing.metrics.length;
                          const isPointsCol =
                            (standing.team.sport === "football" &&
                              metricIndex === 7) ||
                            (standing.team.sport === "basketball" &&
                              metricIndex === 6) ||
                            (standing.team.sport === "volleyball" &&
                              metricIndex === 6);
                          const hiddenMobile =
                            (standing.team.sport === "football" &&
                              metricIndex >= 1 &&
                              metricIndex <= 5) ||
                            (standing.team.sport === "basketball" &&
                              metricIndex >= 1 &&
                              metricIndex <= 4) ||
                            (standing.team.sport === "volleyball" &&
                              metricIndex >= 1 &&
                              metricIndex <= 4);

                          return (
                            <td
                              key={`${standing.team._id ?? rowIndex}-${metricIndex}`}
                              className={`px-2 py-5 text-center ${
                                hiddenMobile && !isMetricVisibleMobile(metricIndex, total)
                                  ? "hidden md:table-cell"
                                  : ""
                              } ${isPointsCol ? "font-bold" : ""}`}
                            >
                              {metric.value}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <div
          className="rounded-2xl border border-[#D9D9D9] p-4 w-full relative overflow-hidden justify-center items-center shadow-md flex flex-col gap-10 lg:max-w-sm"
          style={{ background: "linear-gradient(135deg, #ffffff, #f5f5f5)" }}
        >
          <h3 className="md:text-3xl text-2xl font-bold text-center">
            Introducing <br /> Fantasy Coupe
          </h3>
          <div className="flex flex-col gap-4">
            <p className="text-base text-center font-medium">
              Assemble your dream team, manage your squad, and compete for glory
              against friends.
            </p>
            <p className="text-base text-center font-medium">
              Earn points based on real-life performances and win exclusive
              prizes.
            </p>
            <p className="text-base text-center font-medium">
              Experience Coupe De Escriva like never before with Fantasy Coupe!
            </p>
          </div>
          <div className="w-full flex justify-center items-center">
            <Link
              to={"/fantasy"}
              className="w-auto h-auto flex justify-center items-center bg-custom-primary-1 hover:bg-custom-primary-2 text-white rounded-[0.5rem] px-4 py-3 text-sm"
            >
              Join Fantasy Coupe Now
            </Link>
            <img
              src="/assets/images/ball-in-net.png"
              alt=""
              className="absolute h-40 top-0 left-0 transform -translate-x-1/4 z-10 pointer-events-none"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeStandings;
