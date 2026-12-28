import { useState } from "react";
import PageLayout from "../../components/PageLayout";
import { Dropdown, DropdownItem } from "flowbite-react";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import {
  useGetPlayersBySeasonDivisionSportQuery,
  useGetSeasonsQuery,
} from "../../store/slices/appSlice";
import MetaTags from "../../components/MetaTags";
import PageLoader from "../../components/PageLoader";
import { getRelevantStats } from "../../utils/constants";
import type { PlayerProps } from "../../utils/constants";
import EmptyState from "../../components/ui/EmptyState";
import RequestError from "../../components/ui/RequestError";

const StatsPage = () => {
  const [selectedType, setSelectedType] = useState("mens");

  const {
    data: seasonsData,
    isLoading: isLoadingSeasons,
    isError: seasonsError,
    refetch: refetchSeasons,
  } = useGetSeasonsQuery();
  const defaultSeason = seasonsData?.find(
    (season) => season.currentSeason
  );
  const [selectedSeason, setSelectedSeason] = useState(defaultSeason);

  const activeSportMenu = useSelector((state: RootState) => state.sport);

  const { data: playersData, isLoading: isLoadingPlayers, isError: playersError, refetch: refetchPlayers } =
    useGetPlayersBySeasonDivisionSportQuery(
      {
        seasonId: selectedSeason?._id,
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

  const relevantStats = getRelevantStats(activeSportMenu?.sport);

  const [selectedStat, setSelectedStat] = useState(relevantStats[0] ?? "");

  const handleStatChange = (stat: string) => {
    setSelectedStat(stat);
  };

  let filteredPlayers: PlayerProps[] | undefined;

  if (playersData) {
    filteredPlayers = playersData.filter(
      (player) =>
        player.stats?.[selectedStat] !== undefined &&
        player.stats?.[selectedStat] !== 0
    );
  }

  const sortedPlayers = [...(filteredPlayers || [])].sort((a, b) => {
    return (b.stats?.[selectedStat] ?? 0) - (a.stats?.[selectedStat] ?? 0);
  });

  type RankedPlayer = Omit<PlayerProps, "position"> & { position: number };
  const processedPlayers = sortedPlayers.reduce<RankedPlayer[]>((acc, player, index) => {
    const playerStat = player.stats?.[selectedStat] ?? 0;
    const previousStat = sortedPlayers[index - 1]?.stats?.[selectedStat] ?? 0;
    if (
      index === 0 ||
      playerStat !== previousStat
    ) {
      // If it's the first player or the current player's stat is different from the previous player's stat
      acc.push({ ...player, position: index + 1 }); // Assign new position
    } else {
      // If the current player's stat is the same as the previous player's stat
      const prevPlayer = acc[index - 1];
      if (prevPlayer.firstname.localeCompare(player.firstname) < 0) {
        acc.push({ ...player, position: prevPlayer.position }); // Use the same position as the previous player
      } else {
        // If the current player's firstname comes before the previous player's firstname alphabetically
        let newIndex = index;
        while (
          newIndex > 0 &&
          playerStat ===
            (sortedPlayers[newIndex - 1].stats?.[selectedStat] ?? 0) &&
          prevPlayer.firstname.localeCompare(player.firstname) > 0
        ) {
          newIndex--;
        }
        acc.splice(newIndex, 0, { ...player, position: prevPlayer.position });
      }
    }
    return acc;
  }, []);

  return (
    <PageLayout>
      <>
        <MetaTags
          title={"Stats | Coupe de Escriva"}
          pageUrl={window.location.href}
        />
        <div className="flex flex-col gap-8 md:gap-12">
          <h1 className="text-3xl md:text-4xl font-bold">Stats</h1>
          {isLoadingSeasons || isLoadingPlayers ? (
            <PageLoader label="Loading player stats..." />
          ) : seasonsError || playersError ? (
            <RequestError onRetry={() => {
              if (seasonsError) void refetchSeasons();
              if (playersError) void refetchPlayers();
            }} />
          ) : (
            <>
              <div className="flex flex-col md:flex-row md:gap-12 gap-4">
                <div className="flex flex-col gap-2">
                  <p id="stats-season-label" className="font-medium text-base">Season</p>
                  <div className="border-2 md:w-[15.25rem] border-[#D9D9D9] rounded-[0.5rem]">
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
                      aria-labelledby="stats-season-label"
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
                  <p id="stats-type-label" className="font-medium text-base">Type</p>
                  <div className="border-2 md:w-[15.25rem] border-[#D9D9D9] rounded-[0.5rem]">
                    <Dropdown
                      color=""
                      style={{
                        width: "100%",
                        display: "flex",
                        justifyContent: "flex-start",
                      }}
                      label={
                        selectedType[0].toUpperCase() + selectedType.slice(1)
                      }
                      placement="bottom"
                      arrowIcon={false}
                      aria-labelledby="stats-type-label"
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
                <div className="flex flex-col gap-2">
                  <p id="stats-stat-label" className="font-medium text-base">Stat</p>
                  <div className="border-2 md:w-[15.25rem] border-[#D9D9D9] rounded-[0.5rem]">
                    <Dropdown
                      color=""
                      style={{
                        width: "100%",
                        display: "flex",
                        justifyContent: "flex-start",
                      }}
                      label={
                        selectedStat[0].toUpperCase() + selectedStat.slice(1)
                      }
                      placement="bottom"
                      arrowIcon={false}
                      aria-labelledby="stats-stat-label"
                    >
                      {relevantStats?.map((stat: string) => (
                        <DropdownItem
                          key={stat}
                          onClick={() => handleStatChange(stat)}
                        >
                          {stat[0].toUpperCase() + stat.slice(1)}
                        </DropdownItem>
                      ))}
                    </Dropdown>
                  </div>
                </div>
              </div>
              <section className="flex flex-col gap-8">
              <h2 className="font-bold uppercase text-2xl md:text-3xl">
                {selectedStat}
              </h2>
              {processedPlayers.length !== 0 ? (
                <div
                  className="w-full overflow-x-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-custom-primary-1"
                  tabIndex={0}
                  role="region"
                  aria-label={`${selectedStat} leaderboard`}
                >
                  <table className="w-full border-collapse text-left">
                    <caption className="sr-only">
                      {activeSportMenu?.sport} {selectedType} {selectedStat} rankings
                    </caption>
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 font-semibold">
                      <tr>
                        <th scope="col" className="px-3 py-5 text-center">
                          Pos
                        </th>
                        <th scope="col" className="px-3 py-5">
                          Player
                        </th>
                        <th scope="col" className="hidden md:table-cell px-3 py-5">
                          Team
                        </th>
                        <th scope="col" className="px-3 py-5 text-center">
                          Stats
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {processedPlayers.map((player) => (
                        <tr
                          key={player._id}
                          className="border-b border-gray-300"
                        >
                          <td className="px-3 py-5 font-bold">
                            <span className="flex items-center justify-center gap-2">
                              <span>{player.position}.</span>
                              <img
                                src={`/assets/images/${player.team.name?.toLowerCase().replace(/\s+/g, "-")}-logo.svg`}
                                alt=""
                                className="w-fit h-8 md:hidden"
                              />
                            </span>
                          </td>
                          <th scope="row" className="px-3 py-5 font-semibold">
                            <span>{`${player.firstname} ${player.lastname}`}</span>
                            <span className="block text-xs font-normal text-gray-600 md:hidden">
                              {player.team.name}
                            </span>
                          </th>
                          <td className="hidden md:table-cell px-3 py-5">
                            <span className="flex items-center gap-4">
                              <img
                                src={`/assets/images/${player.team.name?.toLowerCase().replace(/\s+/g, "-")}-logo.svg`}
                                alt=""
                                className="w-fit h-8 shrink-0"
                              />
                              <span className="font-semibold whitespace-nowrap">
                                {player.team.name}
                              </span>
                            </span>
                          </td>
                          <td className="px-3 py-5 font-bold text-center">
                            {player.stats?.[selectedStat] ?? 0}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <EmptyState
                  title={`No ${selectedStat} stats available`}
                  description={`No player stats are available for ${activeSportMenu?.sport} ${selectedType} in this season.`}
                />
              )}
              </section>
            </>
          )}
        </div>
      </>
    </PageLayout>
  );
};

export default StatsPage;
