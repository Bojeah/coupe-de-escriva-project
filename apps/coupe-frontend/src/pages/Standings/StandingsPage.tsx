import { Dropdown, DropdownItem } from "flowbite-react";
import PageLayout from "../../components/PageLayout";
import { useState } from "react";
import { FaChevronDown, FaChevronUp, FaMinus } from "react-icons/fa";
import {
  useGetFixtureResultsBySeasonDivisionSportQuery,
  useGetSeasonsQuery,
  useGetStandingsBySeasonDivisionSportQuery,
} from "../../store/slices/appSlice";
import { useSelector } from "react-redux";
import {
  BasketballStandingMetric,
  BasketballStandingMetricAbbreviation,
  FootballStandingMetric,
  FootballStandingMetricAbbreviation,
  Sports,
  VolleyballStandingMetric,
  VolleyballStandingMetricAbbreviation,
} from "../../store/interfaces/user.interface";
import { RootState } from "../../store/store";
import PageLoader from "../../components/PageLoader";
import MetaTags from "../../components/MetaTags";
import EmptyState from "../../components/ui/EmptyState";
import RequestError from "../../components/ui/RequestError";

const StandingsPage = () => {
  const [selectedType, setSelectedType] = useState("mens");

  const activeSportMenu = useSelector((state: RootState) => state.sport);

  const {
    data: seasonsData,
    isLoading: isLoadingSeasons,
    isError: seasonsError,
    refetch: refetchSeasons,
  } = useGetSeasonsQuery();
  const defaultSeason = seasonsData?.find((season) => season.currentSeason);

  const [selectedSeason, setSelectedSeason] = useState(defaultSeason);

  const {
    data: standingsData,
    isLoading: isLoadingStandings,
    isError: standingsError,
    refetch: refetchStandings,
  } = useGetStandingsBySeasonDivisionSportQuery(
    {
      seasonId: selectedSeason?._id,
      division: selectedType,
      sport: activeSportMenu?.sport,
    },
    {
      refetchOnMountOrArgChange: 10,
    }
  );

  const {
    data: fixtureResultsData,
    isLoading: isLoadingfixtureResults,
    isError: fixturesError,
    refetch: refetchFixtures,
  } = useGetFixtureResultsBySeasonDivisionSportQuery(
    {
      seasonId: defaultSeason?._id,
      division: selectedType,
      sport: activeSportMenu?.sport,
    },
    {
      refetchOnMountOrArgChange: 10,
    }
  );

  const handleSeasonChange = (season: NonNullable<typeof selectedSeason>) => {
    setSelectedSeason(season);
  };

  const handleTypeChange = (type: string) => {
    setSelectedType(type);
  };

  const metricEntries: Array<[string, string]> =
    activeSportMenu.sport === Sports.Football
      ? Object.entries(FootballStandingMetricAbbreviation).map(
          ([key, abbr]) => [
            abbr,
            FootballStandingMetric[key as keyof typeof FootballStandingMetric],
          ]
        )
      : activeSportMenu.sport === Sports.Basketball
        ? Object.entries(BasketballStandingMetricAbbreviation).map(
            ([key, abbr]) => [
              abbr,
              BasketballStandingMetric[
                key as keyof typeof BasketballStandingMetric
              ],
            ]
          )
        : Object.entries(VolleyballStandingMetricAbbreviation).map(
            ([key, abbr]) => [
              abbr,
              VolleyballStandingMetric[
                key as keyof typeof VolleyballStandingMetric
              ],
            ]
          );

  const qualificationLabel =
    activeSportMenu.sport === Sports.Basketball ? "Play-offs" : "Finals";

  return (
    <PageLayout>
      <>
        <MetaTags
          title={"Standings | Coupe de Escriva"}
          pageUrl={window.location.href}
        />
        <div className="flex flex-col gap-8 md:gap-12">
          <h1 className="text-3xl md:text-4xl font-bold">Standings</h1>
          <div className="flex flex-col md:flex-row md:gap-12 gap-4">
            <div className="flex flex-col gap-2">
              <p
                id="standings-season-label"
                className="font-medium text-base md:text-lg"
              >
                Season
              </p>
              <div className="border-2 w-full sm:w-[15.25rem] border-[#D9D9D9] rounded-[0.5rem]">
                <Dropdown
                  color=""
                  style={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "flex-start",
                  }}
                  label={selectedSeason?.season || "Select Season"}
                  placement="bottom"
                  arrowIcon={false}
                  aria-labelledby="standings-season-label"
                >
                  {seasonsData?.map((season) => (
                    <DropdownItem
                      key={season._id}
                      onClick={() => handleSeasonChange(season)}
                    >
                      {season.season}
                    </DropdownItem>
                  ))}
                </Dropdown>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <p
                id="standings-type-label"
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
                  aria-labelledby="standings-type-label"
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

          {isLoadingSeasons || isLoadingStandings || isLoadingfixtureResults ? (
            <PageLoader label="Loading standings..." />
          ) : seasonsError || standingsError || fixturesError ? (
            <RequestError
              onRetry={() => {
                if (seasonsError) void refetchSeasons();
                if (standingsError) void refetchStandings();
                if (fixturesError) void refetchFixtures();
              }}
            />
          ) : !standingsData?.length ? (
            <EmptyState
              title="No standings available"
              description="There are no standings for this season and division yet."
            />
          ) : (
            <div
              className="w-full overflow-x-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-custom-primary-1"
              tabIndex={0}
              role="region"
              aria-label="Standings table"
            >
              <table className="w-full min-w-[46rem] border-collapse text-left">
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
                    {metricEntries.map(([abbr, fullName]) => (
                      <th
                        key={abbr}
                        scope="col"
                        className="px-2 py-5 text-center"
                      >
                        <abbr title={fullName} className="no-underline">
                          {abbr}
                        </abbr>
                      </th>
                    ))}
                    <th
                      scope="col"
                      className="px-3 py-5 whitespace-nowrap text-center"
                    >
                      Last 5 Games
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {standingsData.map((standing, rowIndex) => {
                    const qualifies =
                      (rowIndex < 2 &&
                        (activeSportMenu.sport === Sports.Football ||
                          activeSportMenu.sport === Sports.Volleyball)) ||
                      (rowIndex < 3 &&
                        activeSportMenu.sport === Sports.Basketball);

                    const movementLabel =
                      standing.prevPosition &&
                      standing.prevPosition < standing.position
                        ? "Moved down"
                        : standing.prevPosition &&
                            standing.prevPosition > standing.position
                          ? "Moved up"
                          : "No position change";

                    const normalizedTeamName = standing.team.name
                      .toLowerCase()
                      .replace(/\s/g, "-");

                    const latestFixtures =
                      fixtureResultsData
                        ?.filter((fixture) => {
                          const homeTeamName =
                            fixture.fixtures.home_team_id.name
                              .toLowerCase()
                              .replace(/\s/g, "-");
                          const awayTeamName =
                            fixture.fixtures.away_team_id.name
                              .toLowerCase()
                              .replace(/\s/g, "-");
                          return (
                            homeTeamName === normalizedTeamName ||
                            awayTeamName === normalizedTeamName
                          );
                        })
                        .sort(
                          (a, b) =>
                            new Date(b.fixtures.date).getTime() -
                            new Date(a.fixtures.date).getTime()
                        )
                        .slice(0, 5) || [];

                    return (
                      <tr
                        key={standing.team._id ?? rowIndex}
                        className={`border-b-2 border-gray-300 ${
                          qualifies ? "border-l-4 border-l-[#4D8A2F]" : ""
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
                            <span className="sr-only">
                              {" "}
                              ({movementLabel}
                              {qualifies
                                ? `, qualifies for ${qualificationLabel}`
                                : ""}
                              )
                            </span>
                          </span>
                        </td>
                        <th scope="row" className="px-3 py-5 font-bold">
                          <span className="flex items-center gap-3">
                            <img
                              src={`/assets/images/${standing.team.name
                                ?.toLowerCase()
                                .replace(/\s+/g, "-")}-logo.svg`}
                              alt=""
                              className="w-fit h-7 shrink-0"
                            />
                            <span className="whitespace-nowrap">
                              {standing.team.name}
                            </span>
                          </span>
                        </th>
                        {standing.metrics.map((metric, metricIndex) => (
                          <td
                            key={`${standing.team._id ?? rowIndex}-${metricIndex}`}
                            className={`px-2 py-5 text-center ${
                              metricIndex === standing.metrics.length - 1
                                ? "font-bold"
                                : ""
                            }`}
                          >
                            {metric.value}
                          </td>
                        ))}
                        <td className="px-3 py-5">
                          <div className="flex items-center justify-center gap-1.5">
                            {Array.from({ length: 5 }).map((_, i) => {
                              const fixture = latestFixtures[i];
                              let badgeText = "–";
                              let badgeLabel = "Not played";
                              let badgeClasses = "bg-[#fff] text-gray-600";

                              if (fixture?.fixtures?.result) {
                                const homeScore =
                                  fixture.fixtures.result.home_team_score;
                                const awayScore =
                                  fixture.fixtures.result.away_team_score;
                                const isHomeTeam =
                                  fixture.fixtures.home_team_id.name
                                    .toLowerCase()
                                    .replace(/\s/g, "-") === normalizedTeamName;
                                const isAwayTeam =
                                  fixture.fixtures.away_team_id.name
                                    .toLowerCase()
                                    .replace(/\s/g, "-") === normalizedTeamName;

                                if (
                                  (isHomeTeam && homeScore > awayScore) ||
                                  (isAwayTeam && awayScore > homeScore)
                                ) {
                                  badgeText = "W";
                                  badgeLabel = "Win";
                                  badgeClasses = "bg-[#00DB74] text-black";
                                } else if (
                                  (isHomeTeam && homeScore < awayScore) ||
                                  (isAwayTeam && awayScore < homeScore)
                                ) {
                                  badgeText = "L";
                                  badgeLabel = "Loss";
                                  badgeClasses = "bg-[#E0005E] text-white";
                                } else {
                                  badgeText = "D";
                                  badgeLabel = "Draw";
                                  badgeClasses = "bg-[#fff] text-gray-800";
                                }
                              }

                              return (
                                <span
                                  key={i}
                                  aria-label={badgeLabel}
                                  title={badgeLabel}
                                  className={`h-6 w-6 border flex justify-center items-center rounded-full text-xs font-bold border-[#D9D9D9] ${badgeClasses}`}
                                >
                                  {badgeText}
                                </span>
                              );
                            })}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="w-full px-4 flex flex-col md:mt-6 md:flex-row gap-6 md:gap-24 justify-between">
            <section className="flex flex-col w-full gap-8 items-start">
              <h2 className="font-bold text-sm">QUALIFICATION</h2>
              <div className="p-2 border-l-4 border-l-[#4D8A2F]">
                <p className="text-sm text-[#888C90]">{qualificationLabel}</p>
              </div>
            </section>
            <section className="flex flex-col gap-8 w-full">
              <h2 className="font-bold text-sm">LEGEND</h2>
              <div className="grid gap-4 text-sm grid-cols-2">
                {metricEntries.map(([abbr, fullName]) => (
                  <p key={abbr} className="text-sm">
                    {`${abbr} - ${fullName}`}
                  </p>
                ))}
              </div>
            </section>
          </div>
        </div>
      </>
    </PageLayout>
  );
};

export default StandingsPage;
