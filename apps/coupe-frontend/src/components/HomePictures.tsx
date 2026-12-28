import { useEffect, useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperInstance } from "swiper";
import "swiper/css";
import { Autoplay } from "swiper/modules";
import { GameWeek, formatDateWithoutTime } from "../utils/constants";
import { FaArrowRight } from "react-icons/fa";
import { Link } from "react-router-dom";
import {
  useGetPicturesBySeasonSportWithLimitQuery,
  useGetSeasonsQuery,
} from "../store/slices/appSlice";
import { RootState } from "../store/store";
import { useSelector } from "react-redux";
import { Dropdown, DropdownItem } from "flowbite-react";
import PageLoader from "./PageLoader";
import RequestError from "./ui/RequestError";
import EmptyState from "./ui/EmptyState";

const HomePictures = () => {
  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [isPaused, setIsPaused] = useState(prefersReducedMotion);
  const swiperRef = useRef<SwiperInstance | null>(null);

  const autoplaySettings = prefersReducedMotion
    ? false
    : {
        delay: 4000,
        disableOnInteraction: false,
        pauseOnMouseEnter: true,
      };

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
    data: picturesData,
    isLoading: isLoadingPictures,
    isError: picturesError,
    refetch: refetchPictures,
  } = useGetPicturesBySeasonSportWithLimitQuery(
    {
      seasonId: defaultSeason?._id,
      sport: activeSportMenu?.sport,
      maxLimit: 10,
    },
    {
      refetchOnMountOrArgChange: 10,
    }
  );

  function getISOWeek(date: Date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + 4 - (d.getDay() || 7));
    const yearStart = new Date(d.getFullYear(), 0, 1);
    return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  }

  useEffect(() => {
    if (!picturesData) return;

    const todayWeek = getISOWeek(new Date());
    let closestDiff = Number.MAX_SAFE_INTEGER;
    let closestGameweek: GameWeek = GameWeek.GameWeek1;

    for (const picture of picturesData) {
      const pictureDate = new Date(picture.date);
      const pictureWeek = getISOWeek(pictureDate);

      const diff = Math.abs(todayWeek - pictureWeek);
      if (diff < closestDiff) {
        closestDiff = diff;
        closestGameweek = picture?.gameweek;
      }
    }

    setSelectedGameWeek(closestGameweek);
  }, [picturesData]);

  const handleGameweekChange = (gameweek: GameWeek) => {
    setSelectedGameWeek(gameweek);
  };

  const filteredPictures = Array.isArray(picturesData)
    ? picturesData.filter((picture) => picture.gameweek === selectedGameWeek)
    : [];

  const toggleAutoplay = () => {
    const swiper = swiperRef.current;
    if (!swiper?.autoplay) return;
    if (isPaused) {
      swiper.autoplay.start();
      setIsPaused(false);
    } else {
      swiper.autoplay.stop();
      setIsPaused(true);
    }
  };

  return (
    <section className="flex flex-col gap-8">
      <div className="flex w-full flex-wrap items-center justify-between gap-4">
        <h2 className="md:text-3xl text-2xl font-bold">Image Gallery</h2>
        <div className="flex items-center gap-4">
          {!prefersReducedMotion && filteredPictures.length > 0 && (
            <button
              type="button"
              onClick={toggleAutoplay}
              aria-pressed={isPaused}
              className="min-h-9 rounded-lg border border-[#D9D9D9] px-3 py-1 text-sm font-medium hover:border-custom-primary-1"
            >
              {isPaused ? "Play" : "Pause"}
            </button>
          )}
          <Link
            to={"/images"}
            className="flex gap-2 items-center hover:text-custom-primary-1"
          >
            <span className="md:text-base text-sm">More Images</span>
            <FaArrowRight size={"13"} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:gap-12 gap-4">
        <div className="flex flex-col gap-2">
          <p
            id="home-pictures-gameweek-label"
            className="font-medium text-base md:text-lg"
          >
            Gameweek
          </p>
          <div className="border-2 w-full sm:w-[15.25rem] border-[#D9D9D9] rounded-[0.5rem]">
            <Dropdown
              color=""
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "flex-start",
              }}
              label={selectedGameWeek || "Select GameWeek"}
              placement="bottom"
              arrowIcon={false}
              aria-labelledby="home-pictures-gameweek-label"
            >
              {Object.values(GameWeek).map((gameweek) => (
                <DropdownItem
                  key={gameweek}
                  onClick={() => handleGameweekChange(gameweek)}
                >
                  {gameweek}
                </DropdownItem>
              ))}
            </Dropdown>
          </div>
        </div>
      </div>

      {isLoadingSeasons || isLoadingPictures ? (
        <PageLoader label="Loading images..." />
      ) : seasonsError || picturesError ? (
        <RequestError
          onRetry={() => {
            if (seasonsError) void refetchSeasons();
            if (picturesError) void refetchPictures();
          }}
        />
      ) : filteredPictures.length === 0 ? (
        <EmptyState
          title="No images for this gameweek"
          description="Try another gameweek or check back later."
        />
      ) : (
        <div className="w-full overflow-hidden">
          <Swiper
            onSwiper={(swiper) => {
              swiperRef.current = swiper;
            }}
            slidesPerView={4}
            spaceBetween={10}
            breakpoints={{
              300: { slidesPerView: 2, spaceBetween: 10 },
              750: { slidesPerView: 3, spaceBetween: 20 },
              1280: { slidesPerView: 4, spaceBetween: 10 },
            }}
            loop={filteredPictures.length > 4}
            autoplay={autoplaySettings}
            modules={[Autoplay]}
          >
            {filteredPictures.map((picture) => (
              <SwiperSlide
                key={picture._id}
                style={{ backgroundColor: "unset" }}
              >
                <Link
                  to={`/images/${picture._id}`}
                  className="flex flex-col gap-3 group"
                >
                  <div className="relative overflow-hidden rounded-2xl">
                    <img
                      src={picture?.image || "/assets/images/hero-sports.svg"}
                      alt={`Match gallery photo from ${formatDateWithoutTime(picture.date)}`}
                      className="w-full bg-[#D9D9D9] border border-[#D9D9D9] object-cover h-36 md:h-44 transition-transform duration-200 group-hover:scale-105"
                    />
                  </div>
                  <div className="md:px-4 px-2 flex flex-col justify-between md:h-24 h-28 group-hover:underline">
                    <p className="text-sm">
                      {formatDateWithoutTime(picture.date)}
                    </p>
                  </div>
                </Link>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      )}
    </section>
  );
};

export default HomePictures;
