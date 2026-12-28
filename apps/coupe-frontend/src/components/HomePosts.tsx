import { useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperInstance } from "swiper";
import "swiper/css";
import { Autoplay } from "swiper/modules";
import { formatDateWithoutTime } from "../utils/constants";
import { FaArrowRight } from "react-icons/fa";
import { Link } from "react-router-dom";
import {
  useGetPostsBySeasonWithLimitQuery,
  useGetSeasonsQuery,
} from "../store/slices/appSlice";
import PageLoader from "./PageLoader";
import RequestError from "./ui/RequestError";
import EmptyState from "./ui/EmptyState";

const HomePosts = () => {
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

  const {
    data: seasonsData,
    isLoading: isLoadingSeasons,
    isError: seasonsError,
    refetch: refetchSeasons,
  } = useGetSeasonsQuery();
  const defaultSeason = seasonsData?.find((season) => season.currentSeason);

  const {
    data: postsData,
    isLoading: isLoadingPosts,
    isError: postsError,
    refetch: refetchPosts,
  } = useGetPostsBySeasonWithLimitQuery(
    {
      seasonId: defaultSeason?._id,
      maxLimit: 10,
    },
    {
      refetchOnMountOrArgChange: 10,
    }
  );

  const posts = Array.isArray(postsData) ? postsData : [];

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
        <h2 className="md:text-3xl text-2xl font-bold">News & Stories</h2>
        <div className="flex items-center gap-4">
          {!prefersReducedMotion && posts.length > 0 && (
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
            to={"/posts"}
            className="flex gap-2 items-center hover:text-custom-primary-1"
          >
            <span className="md:text-base text-sm">More Posts</span>
            <FaArrowRight size={"13"} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {isLoadingSeasons || isLoadingPosts ? (
        <PageLoader label="Loading news and stories..." />
      ) : seasonsError || postsError ? (
        <RequestError
          onRetry={() => {
            if (seasonsError) void refetchSeasons();
            if (postsError) void refetchPosts();
          }}
        />
      ) : posts.length === 0 ? (
        <EmptyState
          title="No posts yet"
          description="Check back soon for news and stories."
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
            loop={posts.length > 4}
            autoplay={autoplaySettings}
            modules={[Autoplay]}
          >
            {posts.map((post) => (
              <SwiperSlide key={post._id} style={{ backgroundColor: "unset" }}>
                <Link
                  to={`/posts/${post._id}`}
                  className="flex flex-col gap-3 group"
                >
                  <div className="relative overflow-hidden rounded-2xl">
                    <img
                      src={post?.image || "/assets/images/hero-sports.svg"}
                      alt=""
                      className="w-full bg-[#D9D9D9] border border-[#D9D9D9] object-cover h-36 md:h-44 transition-transform duration-200 group-hover:scale-105"
                    />
                  </div>
                  <div className="md:px-4 px-2 flex flex-col justify-between sm:h-24 h-40 group-hover:underline">
                    <h3 className="text-sm font-medium">{post.title}</h3>
                    <div className="flex flex-col gap-2">
                      <p className="text-sm">{post.author}</p>
                      <p className="text-sm">
                        {formatDateWithoutTime(post.createdAt)}
                      </p>
                    </div>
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

export default HomePosts;
