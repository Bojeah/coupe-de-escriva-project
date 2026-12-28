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
  BasketballStandingMetricAbbreviation,
  FootballStandingMetricAbbreviation,
  Sports,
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

  const { data: seasonsData, isLoading: isLoadingSeasons, isError: seasonsError, refetch: refetchSeasons } = useGetSeasonsQuery();
  const defaultSeason = seasonsData?.find(
    (season) => season.currentSeason
  );

  const { data: teamsData, isLoading: isLoadingTeams, isError: teamsError, refetch: refetchTeams } = useGetTeamsQuery();

  const { data: playersData, isLoading: isLoadingPlayers, isError: playersError, refetch: refetchPlayers } =
    useGetPlayersBySeasonDivisionSportQuery(
      {
        seasonId: defaultSeason?._id,
        division: selectedType,
        sport: activeSportMenu?.sport,
      },
      {
        refetchOnMountOrArgChange: 10,
      }
    );

  const { data: standingsData, isLoading: isLoadingStandings, isError: standingsError, refetch: refetchStandings } =
    useGetStandingsBySeasonDivisionSportQuery(
      {
        seasonId: defaultSeason?._id,
        division: selectedType,
        sport: activeSportMenu?.sport,
      },
      {
        refetchOnMountOrArgChange: 10,
      }
    );

  const { data: fixtureResultsData, isLoading: isLoadingfixtureResults, isError: fixturesError, refetch: refetchFixtures } =
    useGetFixtureResultsBySeasonDivisionSportQuery(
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
      const navbarHeight = 170; // Adjust this value to match your navbar height
      const offsetTop = tabElement.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: offsetTop - navbarHeight, behavior: "smooth" });
    }
  };

  // Find the team object in teamsList that matches the label with params?.name
  const confirmedSelectedTeam: TeamsProps[] = (teamsData || [])?.filter(
    (team) =>
      team.name.toLowerCase().replace(/\s/g, "-") === teamName &&
      team.division === selectedType &&
      team.sport === activeSportMenu?.sport
  );

  // Find the team object in teamsList that matches the label with params?.name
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
        <EmptyState title="Team not found" description="This team page is unavailable. Return to the teams list and choose another team." />
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <>
        <MetaTags
          title={`${selectedTeam?.title || ""} | Coupe de Escriva`}
          pageUrl={window.location.href}
        />
        {isLoadingSeasons || isLoadingTeams || isLoadingPlayers || isLoadingStandings || isLoadingfixtureResults ? (
          <PageLoader label="Loading team information..." />
        ) : seasonsError || teamsError || playersError || standingsError || fixturesError ? (
          <RequestError onRetry={() => {
            if (seasonsError) void refetchSeasons();
            if (teamsError) void refetchTeams();
            if (playersError) void refetchPlayers();
            if (standingsError) void refetchStandings();
            if (fixturesError) void refetchFixtures();
          }} />
        ) : (
          <div ref={contentRef}>
            <div
              className={`py-8 px-8 border-2 border-[#D9D9D9] rounded-2xl`}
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
                    alt={`${selectedTeam.title} logo`}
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
              <p className="font-medium text-base">Type</p>
              <div className="border-2 md:w-[15.25rem] border-[#D9D9D9] rounded-[0.5rem]">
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
              className={`flex bg-white md:gap-8 w-full justify-between md:justify-normal  p-4 sticky-element whitespace-nowrap ${
                isSticky ? "sticky top-20 z-10" : ""
              }`}
            >
            <button
              type="button"
              aria-controls="squad"
              aria-pressed={activeDetailTab === "squad"}
              className={`min-h-11 uppercase p-2 ${activeDetailTab === "squad" ? "text-custom-primary-1 font-bold border-b-2 border-custom-primary-1" : "text-black"}`}
                onClick={() => handleChangeTab("squad")}
              >
                Squad
            </button>
            <button
              type="button"
              aria-controls="table"
              aria-pressed={activeDetailTab === "table"}
              className={`min-h-11 uppercase p-2 ${activeDetailTab === "table" ? "text-custom-primary-1 font-bold border-b-2 border-custom-primary-1 " : "text-black"}`}
                onClick={() => handleChangeTab("table")}
              >
                Table
            </button>
            <button
              type="button"
              aria-controls="fixtures"
              aria-pressed={activeDetailTab === "fixtures"}
              className={`min-h-11 uppercase p-2 ${activeDetailTab === "fixtures" ? "text-custom-primary-1 font-bold border-b-2 border-custom-primary-1" : "text-black"}`}
                onClick={() => handleChangeTab("fixtures")}
              >
                Fixtures & Results
            </button>
            </nav>
            <div className="flex flex-col gap-12">
              <div id="squad">
                {groupPlayersByPosition(
                  playersData?.filter(
                    (player) =>
                      player?.team?._id.toString() ===
                      confirmedSelectedTeam[0]?._id.toString()
                  ) || []
                )?.map(({ position, players }, idx: number) => (
                  <div className="py-4" key={idx}>
                    <p className="text-lg font-bold text-[#888C90] uppercase">
                      {position}
                    </p>
                    {/* Render individual players */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8 md:py-4">
                      {players.map((player, index: number) => (
                        <div
                          key={index}
                          className="border border-[#D9D9D9] text-base md:text-lg flex rounded-md gap-4 py-3 px-4 items-center"
                        >
                          <Avatar
                            alt="Player"
                            img={player.profileImage}
                            rounded
                          />
                          <p className="font-bold  text-base md:text-lg">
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
                ))}
              </div>
              <div id="table">
                <div className="flex flex-col md:w-full  overflow-x-auto">
                  <div className="flex text-gray-600 font-semibold md:justify-between px-3 py-5 items-center text-center gap-8 h-auto md:w-full w-[46rem]">
                    <div className="flex gap-4 md:gap-6 w-52 md:w-96 items-center">
                      <p className="px-2">Pos</p>
                      <p className="">Team</p>
                    </div>
                    <div className="flex text-center gap-4 md:gap-0 md:w-full md:justify-around">
                      {/* Football metrics */}
                      {activeSportMenu.sport === Sports.Football &&
                        Object.values(FootballStandingMetricAbbreviation).map(
                          (metricAbbreviation) => (
                            <p key={metricAbbreviation} className="md:w-8 w-6">
                              {metricAbbreviation}
                            </p>
                          )
                        )}
                      {/* Basketball metrics */}
                      {activeSportMenu.sport === Sports.Basketball &&
                        Object.values(BasketballStandingMetricAbbreviation).map(
                          (metricAbbreviation) => (
                            <p key={metricAbbreviation} className="md:w-8 w-6">
                              {metricAbbreviation}
                            </p>
                          )
                        )}
                      {/* Volleyball metrics */}
                      {activeSportMenu.sport === Sports.Volleyball &&
                        Object.values(VolleyballStandingMetricAbbreviation).map(
                          (metricAbbreviation) => (
                            <p key={metricAbbreviation} className="md:w-8 w-6">
                              {metricAbbreviation}
                            </p>
                          )
                        )}
                    </div>
                    <div className="flex md:w-60 gap-1.5 w-28 md:gap-0 md:justify-between">
                      <p className=" whitespace-nowrap">Last 5 Games</p>
                    </div>
                  </div>

                  {isLoadingStandings ? (
                    <PageLoader />
                  ) : (
                    <div className="flex flex-col w-[46rem] md:w-full md:items-center">
                      {standingsData?.map((standing, index) => (
                        <div
                          key={index}
                          className={`${standing.team.name.toLowerCase().replace(/\s+/g, "-") === teamName ? "bg-[#D9D9D9]" : ""} border-b-2 ${(index < 2 && (activeSportMenu.sport === Sports.Football || activeSportMenu.sport === Sports.Volleyball)) || (index < 3 && activeSportMenu.sport === Sports.Basketball) ? "border-l-4 border-l-[#4D8A2F]" : ""} flex h-auto gap-8 border-gray-300 px-3 py-5 md:w-full items-center md:justify-between`}
                        >
                          <div className="flex gap-4 md:gap-6 w-52 md:w-96 items-center">
                            <p className="flex justify-between font-bold w-10 text-center order items-center">
                              {standing.prevPosition &&
                              standing.prevPosition < standing.position ? (
                                <FaChevronDown color="red" /> // Render down arrow if previous position is greater
                              ) : standing.prevPosition &&
                                standing.prevPosition > standing.position ? (
                                <FaChevronUp color="green" /> // Render up arrow if previous position is smaller
                              ) : (
                                <FaMinus color="grey" /> // Render equals icon if positions are equal or previous position is not defined
                              )}
                              {standing.position}
                            </p>
                            <img
                              src={`/assets/images/${standing.team.name.toLowerCase().replace(/\s+/g, "-")}-logo.svg`}
                              alt="Logo"
                              className="w-fit h-7"
                            />
                            <p className="font-bold whitespace-nowrap">
                              {standing.team.name}
                            </p>
                          </div>
                          <div className="flex md:w-full text-center gap-4 md:gap-0 md:justify-around">
                            {/* Render other standing data */}
                            {standing.metrics.map((metric, index) => (
                              <p
                                key={index}
                                className={`md:w-8 w-6 ${index === standing.metrics.length - 1 ? "font-bold" : ""}`}
                              >
                                {metric.value}
                              </p>
                            ))}
                          </div>
                          <div className="flex md:w-60 gap-1.5 md:gap-0 md:justify-between">
                            {Array.from({ length: 5 }).map((_, i) => {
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
                                      homeTeamName ===
                                        standing.team.name
                                          .toLowerCase()
                                          .replace(/\s/g, "-") ||
                                      awayTeamName ===
                                        standing.team.name
                                          .toLowerCase()
                                          .replace(/\s/g, "-")
                                    );
                                  })
                                  .sort(
                                    (a, b) =>
                                      new Date(b.fixtures.date).getTime() -
                                      new Date(a.fixtures.date).getTime()
                                  )
                                  .slice(0, 5) || [];

                              let resultIcon;
                              let bgColorClass = "bg-[#fff]";

                              if (latestFixtures[i]) {
                                const fixture = latestFixtures[i];
                                if (fixture?.fixtures?.result) {
                                  const homeScore =
                                    fixture?.fixtures?.result?.home_team_score;
                                  const awayScore =
                                    fixture?.fixtures?.result?.away_team_score;
                                  const isHomeTeam =
                                    fixture?.fixtures?.home_team_id?.name
                                      ?.toLowerCase()
                                      .replace(/\s/g, "-") ===
                                    standing.team.name
                                      .toLowerCase()
                                      .replace(/\s/g, "-");
                                  const isAwayTeam =
                                    fixture.fixtures.away_team_id.name
                                      .toLowerCase()
                                      .replace(/\s/g, "-") ===
                                    standing.team.name
                                      .toLowerCase()
                                      .replace(/\s/g, "-");
                                  if (
                                    (isHomeTeam && homeScore > awayScore) ||
                                    (isAwayTeam && awayScore > homeScore)
                                  ) {
                                    resultIcon = (
                                      <img
                                        src="/assets/icons/tik-icon.svg"
                                        alt="Win"
                                        className="w-3 h-3"
                                      />
                                    );
                                    bgColorClass = "bg-[#00DB74]";
                                  } else if (
                                    (isHomeTeam && homeScore < awayScore) ||
                                    (isAwayTeam && awayScore < homeScore)
                                  ) {
                                    resultIcon = (
                                      <img
                                        src="/assets/icons/cancel-icon.svg"
                                        alt="Loss"
                                        className="w-3 h-3"
                                      />
                                    );
                                    bgColorClass = "bg-[#E0005E]";
                                  } else {
                                    resultIcon = (
                                      <FaMinus
                                        color="#666666"
                                        style={{ padding: 2 }}
                                      />
                                    );
                                  }
                                } else {
                                  resultIcon = (
                                    <div className="h-5 w-5 border flex border-[#D9D9D9] justify-center items-center rounded-full"></div>
                                  );
                                }
                              } else {
                                resultIcon = (
                                  <div className="h-5 w-5 border flex border-[#D9D9D9] justify-center items-center rounded-full"></div>
                                );
                              }

                              return (
                                <div
                                  key={i}
                                  className={`h-5 w-5 border flex justify-center items-center rounded-full ${bgColorClass} border-[#D9D9D9]`}
                                >
                                  {resultIcon}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div id="fixtures">
                <div className="flex flex-col gap-4">
                  {fixtureResultsData &&
                    fixtureResultsData?.map((fixture, index: number) => (
                      <>
                        {(fixture.fixtures.home_team_id.name
                          .toLowerCase()
                          .replace(/\s/g, "-") === teamName ||
                          fixture.fixtures.away_team_id.name
                            .toLowerCase()
                            .replace(/\s/g, "-") === teamName) && (
                          <Link to={`/matches/${fixture?._id}`}>
                            <div
                              key={index}
                              className="border flex p-4 justify-center items-center flex-col gap-4 border-[#D9D9D9] rounded-xl hover:border-2 hover:shadow-md w-full"
                            >
                              <div className="flex gap-4">
                                <p className="font-bold">
                                  {formatDate(fixture.fixtures.date)}
                                </p>
                                {fixture.fixtures.result &&
                                  fixture.fixtures.isLive && (
                                    <div className="px-[0.6rem] font-bold rounded-full text-[0.75rem] text-[#0e4a20] bg-[#bff9c7] flex gap-2 w-fit h-fit items-center justify-center ">
                                      <div className="rounded-full bg-[#0e4a20] w-2 h-2"></div>
                                      Live
                                    </div>
                                  )}
                              </div>
                              <div className="flex items-center gap-1 sm:gap-4 w-full justify-center">
                                <div className="flex items-center justify-end gap-1 w-full">
                                  <p className="font-semibold text-right">
                                    {fixture.fixtures.home_team_id.name}
                                  </p>
                                  <img
                                    src={`/assets/images/${fixture.fixtures.home_team_id.name?.toLowerCase().replace(/\s+/g, "-")}-logo.svg`}
                                    alt="Logo"
                                    className="w-fit h-[2.5rem] sm:h-[3.5rem]"
                                  />
                                </div>
                                <div className="border flex border-[#D9D9D9] px-2 py-2">
                                  {fixture.fixtures.result ? (
                                    <>
                                      <p className="border-r-2 px-2 border-black">
                                        {
                                          fixture.fixtures.result
                                            .home_team_score
                                        }
                                      </p>
                                      <p className="px-2">
                                        {
                                          fixture.fixtures.result
                                            .away_team_score
                                        }
                                      </p>
                                    </>
                                  ) : (
                                    <p className="px-2">vs</p>
                                  )}
                                </div>
                                <div className="flex items-center w-full gap-1">
                                  <img
                                    src={`/assets/images/${fixture.fixtures.away_team_id.name?.toLowerCase().replace(/\s+/g, "-")}-logo.svg`}
                                    alt="Logo"
                                    className="w-fit h-[2.5rem] sm:h-[3.5rem]"
                                  />
                                  <p className="font-semibold">
                                    {fixture.fixtures.away_team_id.name}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </Link>
                        )}
                      </>
                    ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </>
    </PageLayout>
  );
};

export default TeamDetails;
