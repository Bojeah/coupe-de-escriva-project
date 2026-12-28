import { useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperInstance } from "swiper";
import YoutubeTile from "./HighlightTile";
import "swiper/css";
import { Autoplay } from "swiper/modules";
import { FaArrowRight } from "react-icons/fa";
import { Link } from "react-router-dom";
import { VideoDetails } from "../utils/constants";
import { useGetVideosWithLimitQuery } from "../store/slices/appSlice";
import PageLoader from "./PageLoader";
import RequestError from "./ui/RequestError";
import EmptyState from "./ui/EmptyState";

const HomeHighlights = () => {
  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [isPaused, setIsPaused] = useState(prefersReducedMotion);
  const swiperRef = useRef<SwiperInstance | null>(null);

  const {
    data: videoData,
    isLoading,
    isError,
    refetch,
  } = useGetVideosWithLimitQuery(10, {
    refetchOnMountOrArgChange: 10,
  });

  const autoplaySettings = prefersReducedMotion
    ? false
    : {
        delay: 4000,
        disableOnInteraction: false,
        pauseOnMouseEnter: true,
      };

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
        <h2 className="md:text-3xl text-2xl font-bold">Latest Highlights</h2>
        <div className="flex items-center gap-4">
          {!prefersReducedMotion && Boolean(videoData?.length) && (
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
            to={"/videos"}
            className="flex gap-2 items-center hover:text-custom-primary-1"
          >
            <span className="md:text-base text-sm">More Videos</span>
            <FaArrowRight size={"13"} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {isLoading ? (
        <PageLoader label="Loading highlights..." />
      ) : isError ? (
        <RequestError onRetry={() => void refetch()} />
      ) : !videoData?.length ? (
        <EmptyState
          title="No highlights yet"
          description="Check back soon for match highlights."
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
            loop={videoData.length > 4}
            autoplay={autoplaySettings}
            modules={[Autoplay]}
          >
            {videoData.map((video: VideoDetails) => (
              <SwiperSlide
                key={video.videoId}
                style={{ backgroundColor: "unset" }}
              >
                <YoutubeTile
                  useType={"home-page"}
                  videoId={video.videoId}
                  description={video.description}
                  title={video.title}
                  publishedAt={video.publishedAt}
                  duration={video.duration}
                  tags={video.tags}
                />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      )}
    </section>
  );
};

export default HomeHighlights;
