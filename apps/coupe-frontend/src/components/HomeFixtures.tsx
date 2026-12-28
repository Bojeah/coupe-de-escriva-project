import { Dropdown, DropdownItem } from "flowbite-react";
import { useEffect, useState } from "react";
import { GameWeek, formatDate } from "../utils/constants";
import {
  useGetFixtureResultsBySeasonDivisionSportQuery,
  useGetSeasonsQuery,
} from "../store/slices/appSlice";
import { useSelector } from "react-redux";
import { RootState } from "../store/store";
import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa";
import PageLoader from "./PageLoader";
import RequestError from "./ui/RequestError";
import EmptyState from "./ui/EmptyState";

const HomeFixtures = () => {
  const [selectedType, setSelectedType] = useState("mens");
  const [selectedGameWeek, setSelectedGameWeek] = useState(GameWeek.GameWeek1);

  const activeSportMenu = useSelector((state: RootState) => state.sport);

  const {
    data: seasonsData,
    isLoading: isLoadingSeasons,
    isError: seasonsError,
    refetch: refetchSeasons,
  } = useGetSeasonsQuery();
  const defaultSeason = seasonsData?.find((season) => season.currentSeason);

  const {
    data: fixtureResultsData,
    isLoading: isLoadingFixtures,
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

  function getISOWeek(date: Date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + 4 - (d.getDay() || 7));
    const yearStart = new Date(d.getFullYear(), 0, 1);
    return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  }

  useEffect(() => {
    if (!fixtureResultsData) return;

    const todayWeek = getISOWeek(new Date());
    let closestDiff = Number.MAX_SAFE_INTEGER;
    let closestGameweek: GameWeek = GameWeek.GameWeek1;

    for (const fixture of fixtureResultsData) {
      const fixtureDate = new Date(fixture.fixtures.date);
      const fixtureWeek = getISOWeek(fixtureDate);

      const diff = Math.abs(todayWeek - fixtureWeek);
      if (diff < closestDiff) {
        closestDiff = diff;
        closestGameweek = fixture?.fixtures?.gameweek;
      }
    }

    setSelectedGameWeek(closestGameweek);
  }, [fixtureResultsData]);

  const currentFixtures =
    fixtureResultsData?.filter(
      (fixture) => fixture.fixtures.gameweek === selectedGameWeek
    ) ?? [];

  return (
    <section className="flex flex-col gap-8">
      <div className="flex w-full items-center justify-between gap-4">
        <h2 className="md:text-3xl text-2xl font-bold">Upcoming Fixtures</h2>
        <Link
          to={"/matches"}
          className="flex gap-2 items-center hover:text-custom-primary-1 shrink-0"
        >
          <span className="md:text-base text-sm">View Fixtures</span>
          <FaArrowRight size={"13"} aria-hidden="true" />
        </Link>
      </div>
      <div className="flex flex-col md:flex-row md:gap-12 gap-4">
        <div className="flex flex-col gap-2">
          <p
            id="home-fixtures-type-label"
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
              aria-labelledby="home-fixtures-type-label"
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

      {isLoadingSeasons || isLoadingFixtures ? (
        <PageLoader label="Loading upcoming fixtures..." />
      ) : seasonsError || fixturesError ? (
        <RequestError
          onRetry={() => {
            if (seasonsError) void refetchSeasons();
            if (fixturesError) void refetchFixtures();
          }}
        />
      ) : currentFixtures.length === 0 ? (
        <EmptyState
          title="No upcoming fixtures"
          description="There are no fixtures scheduled for this gameweek yet."
        />
      ) : (
        <div className="flex lg:flex-row w-full flex-col gap-6 lg:gap-[7rem]">
          {currentFixtures.map((fixture) => {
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
                className="w-full"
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
                      <p className="font-semibold break-words">{awayName}</p>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default HomeFixtures;
