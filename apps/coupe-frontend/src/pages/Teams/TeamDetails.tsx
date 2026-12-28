import { Link, useParams } from "react-router-dom";
import PageLayout from "../../components/PageLayout";
import {
  groupPlayersByPosition,
  TeamsProps,
  formatDate,
  teamsList,
} from "../../utils/constants";
import { useState, useRef, useEffect } from "react";
import {
  useGetFixtureResultsBySeasonDivisionSportQuery,
  useGetPlayersBySeasonDivisionSportQuery,
  useGetSeasonsQuery,
  useGetStandingsBySeasonDivisionSportQuery,
  useGetTeamsQuery,
} from "../../store/slices/appSlice";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import { Avatar, Dropdown, DropdownItem } from "flowbite-react";
import PageLoader from "../../components/PageLoader";
import {
  BasketballStandingMetric,
  BasketballStandingMetricAbbreviation,
  FootballStandingMetric,
  FootballStandingMetricAbbreviation,
  Sports,
  VolleyballStandingMetric,
  VolleyballStandingMetricAbbreviation,
} from "../../store/interfaces/user.interface";
import { FaChevronDown, FaChevronUp, FaMinus } from "react-icons/fa";
import MetaTags from "../../components/MetaTags";
import EmptyState from "../../components/ui/EmptyState";
import RequestError from "../../components/ui/RequestError";

const TeamDetails = () => {
  const params = useParams();
  const teamName = params?.name;

  const activeSportMenu = useSelector((state: RootState) => state.sport);

  const [activeDetailTab, setActiveDetailTab] = useState("squad");
  const [selectedType, setSelectedType] = useState("mens");

  const {
    data: seasonsData,
    isLoading: isLoadingSeasons,
    isError: seasonsError,
    refetch: refetchSeasons,
  } = useGetSeasonsQuery();
  const defaultSeason = seasonsData?.find((season) => season.currentSeason);

  const {
    data: teamsData,
    isLoading: isLoadingTeams,
    isError: teamsError,
    refetch: refetchTeams,
  } = useGetTeamsQuery();

  const {
    data: playersData,
    isLoading: isLoadingPlayers,
    isError: playersError,
    refetch: refetchPlayers,
  } = useGetPlayersBySeasonDivisionSportQuery(
    {
      seasonId: defaultSeason?._id,
      division: selectedType,
      sport: activeSportMenu?.sport,
    },
    {
      refetchOnMountOrArgChange: 10,
    }
  );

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

  const handleTypeChange = (type: string) => {
    setSelectedType(type);
  };

  const handleChangeTab = (tabId: string) => {
    setActiveDetailTab(tabId);
    const tabElement = document.getElementById(tabId);
    if (tabElement) {
      const navbarHeight = 170;
      const offsetTop = tabElement.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: offsetTop - navbarHeight, behavior: "smooth" });
    }
  };

  const confirmedSelectedTeam: TeamsProps[] = (teamsData || [])?.filter(
    (team) =>
      team.name.toLowerCase().replace(/\s/g, "-") === teamName &&
      team.division === selectedType &&
      team.sport === activeSportMenu?.sport
  );

  const selectedTeam = teamsList.find((team) => team.label === teamName);

  const [isSticky, setIsSticky] = useState(false);
  const stickyRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (!stickyRef.current || !contentRef.current) return;

      const contentRect = contentRef.current.getBoundingClientRect();
      const stickyRect = stickyRef.current.getBoundingClientRect();

      setIsSticky(
        stickyRect.top <= 80 && contentRect.bottom > stickyRect.height + 80
      );
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  if (!selectedTeam) {
    return (
      <PageLayout>
        <section>
          <h1 className="sr-only">Team not found</h1>
          <EmptyState
            title="Team not found"
            description="This team page is unavailable. Return to the teams list and choose another team."
            action={
              <Link
                to="/teams"
                className="text-custom-primary-1 font-medium hover:underline"
              >
                View all teams
              </Link>
            }
          />
        </section>
      </PageLayout>
    );
  }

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

  const squadGroups = groupPlayersByPosition(
    playersData?.filter(
      (player) =>
        player?.team?._id.toString() ===
        confirmedSelectedTeam[0]?._id.toString()
    ) || []
  );

  const teamFixtures =
    fixtureResultsData?.filter(
      (fixture) =>
        fixture.fixtures.home_team_id.name
          .toLowerCase()
          .replace(/\s/g, "-") === teamName ||
        fixture.fixtures.away_team_id.name
          .toLowerCase()
          .replace(/\s/g, "-") === teamName
    ) ?? [];

  return (
    <PageLayout>
      <>
        <MetaTags
          title={`${selectedTeam?.title || ""} | Coupe de Escriva`}
          pageUrl={window.location.href}
        />
        {isLoadingSeasons ||
        isLoadingTeams ||
        isLoadingPlayers ||
        isLoadingStandings ||
        isLoadingfixtureResults ? (
          <PageLoader label="Loading team information..." />
        ) : seasonsError ||
          teamsError ||
          playersError ||
          standingsError ||
          fixturesError ? (
          <RequestError
            onRetry={() => {
              if (seasonsError) void refetchSeasons();
              if (teamsError) void refetchTeams();
              if (playersError) void refetchPlayers();
              if (standingsError) void refetchStandings();
              if (fixturesError) void refetchFixtures();
            }}
          />
        ) : (
          <div ref={contentRef}>
            <div
              className="py-8 px-8 border-2 border-[#D9D9D9] rounded-2xl"
              style={{
                backgroundImage: `url(${selectedTeam?.backgroundBanner})`,
                backgroundSize: "contain",
                backgroundRepeat: "repeat",
                backgroundPosition: "center",
              }}
            >
              <div className="flex gap-8 items-center">
                <div className="rounded-full p-2 bg-white border-4 border-[#D9D9D9]">
                  <img
                    src={selectedTeam?.logo}
                    alt=""
                    className="w-fit h-[5rem] md:h-[7rem] flex self-start"
                  />
                </div>
                <h1
                  className="lg:text-5xl md:text-4xl text-3xl font-bold uppercase"
                  style={{ color: selectedTeam?.textColor }}
                >
                  {selectedTeam?.title}
                </h1>
              </div>
            </div>
            <div className="flex flex-col p-4 gap-2">
              <p id="team-details-type-label" className="font-medium text-base">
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
                  aria-labelledby="team-details-type-label"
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
            <nav
              ref={stickyRef}
              aria-label="Team details sections"
              className={`flex bg-white md:gap-8 w-full justify-between md:justify-normal p-4 sticky-element whitespace-nowrap overflow-x-auto ${
                isSticky ? "sticky top-20 z-10" : ""
              }`}
            >
              <button
                type="button"
                aria-controls="squad"
                aria-pressed={activeDetailTab === "squad"}
                className={`min-h-11 uppercase p-2 ${
                  activeDetailTab === "squad"
                    ? "text-custom-primary-1 font-bold border-b-2 border-custom-primary-1"
                    : "text-black"
                }`}
                onClick={() => handleChangeTab("squad")}
              >
                Squad
              </button>
              <button
                type="button"
                aria-controls="table"
                aria-pressed={activeDetailTab === "table"}
                className={`min-h-11 uppercase p-2 ${
                  activeDetailTab === "table"
                    ? "text-custom-primary-1 font-bold border-b-2 border-custom-primary-1"
                    : "text-black"
                }`}
                onClick={() => handleChangeTab("table")}
              >
                Table
              </button>
              <button
                type="button"
                aria-controls="fixtures"
                aria-pressed={activeDetailTab === "fixtures"}
                className={`min-h-11 uppercase p-2 ${
                  activeDetailTab === "fixtures"
                    ? "text-custom-primary-1 font-bold border-b-2 border-custom-primary-1"
                    : "text-black"
                }`}
                onClick={() => handleChangeTab("fixtures")}
              >
                Fixtures & Results
              </button>
            </nav>

            <div className="flex flex-col gap-12">
              <section id="squad" aria-labelledby="team-squad-heading">
                <h2 id="team-squad-heading" className="sr-only">
                  Squad
                </h2>
                {squadGroups.length === 0 ? (
                  <EmptyState
                    title="No players listed"
                    description="No squad members are registered for this team and division yet."
                  />
                ) : (
                  squadGroups.map(({ position, players }) => (
                    <div className="py-4" key={position}>
                      <h3 className="text-lg font-bold text-[#888C90] uppercase">
                        {position}
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8 md:py-4">
                        {players.map((player) => (
                          <div
                            key={player._id}
                            className="border border-[#D9D9D9] text-base md:text-lg flex rounded-md gap-4 py-3 px-4 items-center"
                          >
                            <Avatar alt="" img={player.profileImage} rounded />
                            <p className="font-bold text-base md:text-lg">
                              {player.playerNumber}
                            </p>
                            <p>
                              {player.firstname}{" "}
                              <span className="uppercase font-medium">
                                {player.lastname}{" "}
                                {player.playerRole === "Captain" && " (C)"}
                              </span>
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </section>

              <section id="table" aria-labelledby="team-table-heading">
                <h2 id="team-table-heading" className="sr-only">
                  Standings table
                </h2>
                {!standingsData?.length ? (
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
                          const isCurrentTeam =
                            standing.team.name
                              .toLowerCase()
                              .replace(/\s+/g, "-") === teamName;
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
                                  fixture?.fixtures?.home_team_id?.name
                                    .toLowerCase()
                                    .replace(/\s/g, "-");
                                const awayTeamName =
                                  fixture?.fixtures?.away_team_id?.name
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
                              className={`${
                                isCurrentTeam ? "bg-[#D9D9D9]" : ""
                              } border-b-2 border-gray-300 ${
                                qualifies ? "border-l-4 border-l-[#4D8A2F]" : ""
                              }`}
                            >
                              <td className="px-3 py-5">
                                <span className="flex items-center justify-center gap-2 font-bold">
                                  {standing.prevPosition &&
                                  standing.prevPosition < standing.position ? (
                                    <FaChevronDown
                                      color="red"
                                      aria-hidden="true"
                                    />
                                  ) : standing.prevPosition &&
                                    standing.prevPosition >
                                      standing.position ? (
                                    <FaChevronUp
                                      color="green"
                                      aria-hidden="true"
                                    />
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
                                      .toLowerCase()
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
                                    let badgeClasses =
                                      "bg-[#fff] text-gray-600";

                                    if (fixture?.fixtures?.result) {
                                      const homeScore =
                                        fixture.fixtures.result.home_team_score;
                                      const awayScore =
                                        fixture.fixtures.result.away_team_score;
                                      const isHomeTeam =
                                        fixture.fixtures.home_team_id?.name
                                          ?.toLowerCase()
                                          .replace(/\s/g, "-") ===
                                        normalizedTeamName;
                                      const isAwayTeam =
                                        fixture.fixtures.away_team_id?.name
                                          ?.toLowerCase()
                                          .replace(/\s/g, "-") ===
                                        normalizedTeamName;

                                      if (
                                        (isHomeTeam &&
                                          homeScore > awayScore) ||
                                        (isAwayTeam && awayScore > homeScore)
                                      ) {
                                        badgeText = "W";
                                        badgeLabel = "Win";
                                        badgeClasses =
                                          "bg-[#00DB74] text-black";
                                      } else if (
                                        (isHomeTeam &&
                                          homeScore < awayScore) ||
                                        (isAwayTeam && awayScore < homeScore)
                                      ) {
                                        badgeText = "L";
                                        badgeLabel = "Loss";
                                        badgeClasses =
                                          "bg-[#E0005E] text-white";
                                      } else {
                                        badgeText = "D";
                                        badgeLabel = "Draw";
                                        badgeClasses =
                                          "bg-[#fff] text-gray-800";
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
              </section>

              <section id="fixtures" aria-labelledby="team-fixtures-heading">
                <h2 id="team-fixtures-heading" className="sr-only">
                  Fixtures and results
                </h2>
                {teamFixtures.length === 0 ? (
                  <EmptyState
                    title="No fixtures available"
                    description="No fixtures or results are listed for this team yet."
                  />
                ) : (
                  <div className="flex flex-col gap-4">
                    {teamFixtures.map((fixture) => {
                      const homeName = fixture.fixtures.home_team_id.name;
                      const awayName = fixture.fixtures.away_team_id.name;
                      const isLive = Boolean(
                        fixture.fixtures.result && fixture.fixtures.isLive
                      );
                      const matchSummary = `${homeName} vs ${awayName}, ${formatDate(
                        fixture.fixtures.date
                      )}${isLive ? ", live" : ""}`;

                      return (
                        <Link
                          key={fixture._id}
                          to={`/matches/${fixture._id}`}
                          aria-label={matchSummary}
                        >
                          <div className="border flex p-4 justify-center items-center flex-col gap-4 border-[#D9D9D9] rounded-xl hover:border-2 hover:shadow-md w-full">
                            <div className="flex flex-wrap items-center justify-center gap-4">
                              <p className="font-bold">
                                {formatDate(fixture.fixtures.date)}
                              </p>
                              {isLive && (
                                <div className="px-[0.6rem] font-bold rounded-full text-[0.75rem] text-[#0e4a20] bg-[#bff9c7] flex gap-2 w-fit h-fit items-center justify-center">
                                  <span
                                    aria-hidden="true"
                                    className="rounded-full bg-[#0e4a20] w-2 h-2"
                                  ></span>
                                  Live
                                </div>
                              )}
                            </div>
                            <div className="flex items-center gap-2 sm:gap-4 w-full justify-center min-w-0">
                              <div className="flex items-center justify-end gap-1.5 flex-1 min-w-0">
                                <p className="font-semibold text-right break-words">
                                  {homeName}
                                </p>
                                <img
                                  src={`/assets/images/${homeName
                                    ?.toLowerCase()
                                    .replace(/\s+/g, "-")}-logo.svg`}
                                  alt=""
                                  className="w-fit h-[2.5rem] sm:h-[3.5rem] shrink-0"
                                />
                              </div>
                              <div className="border flex border-[#D9D9D9] px-2 py-2 shrink-0">
                                {fixture.fixtures.result ? (
                                  <>
                                    <p className="border-r-2 px-2 border-black">
                                      {fixture.fixtures.result.home_team_score}
                                    </p>
                                    <p className="px-2">
                                      {fixture.fixtures.result.away_team_score}
                                    </p>
                                  </>
                                ) : (
                                  <p className="px-2">vs</p>
                                )}
                              </div>
                              <div className="flex items-center flex-1 min-w-0 gap-1.5">
                                <img
                                  src={`/assets/images/${awayName
                                    ?.toLowerCase()
                                    .replace(/\s+/g, "-")}-logo.svg`}
                                  alt=""
                                  className="w-fit h-[2.5rem] sm:h-[3.5rem] shrink-0"
                                />
                                <p className="font-semibold break-words">
                                  {awayName}
                                </p>
                              </div>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          </div>
        )}
      </>
    </PageLayout>
  );
};

export default TeamDetails;
