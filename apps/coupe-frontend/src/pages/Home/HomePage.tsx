import PageLayout from "../../components/PageLayout";
import PageLoader from "../../components/PageLoader";
import { Suspense, lazy } from "react";
import "swiper/css";
import MetaTags from "../../components/MetaTags";

const HeroSection = lazy(() => import("../../components/HeroSection"));
const HomeFixtures = lazy(() => import("../../components/HomeFixtures"));
const HomeStandings = lazy(() => import("../../components/HomeStandings"));
const HomeTeams = lazy(() => import("../../components/HomeTeams"));
const HomeBanner = lazy(() => import("../../components/HomeBanner"));
const HomeHighlights = lazy(() => import("../../components/HomeHighlights"));
const HomePosts = lazy(() => import("../../components/HomePosts"));

const HomePage = () => {
  return (
    <PageLayout>
      <>
        <MetaTags />
        <div className="w-full flex flex-col gap-20">
          <Suspense fallback={<PageLoader label="Loading overview..." />}>
            <HeroSection />
          </Suspense>
          <Suspense fallback={<PageLoader label="Loading upcoming fixtures..." />}>
            <HomeFixtures />
          </Suspense>
          <Suspense fallback={<PageLoader label="Loading standings..." />}>
            <HomeStandings />
          </Suspense>
          <Suspense fallback={<PageLoader label="Loading banner..." />}>
            <HomeBanner />
          </Suspense>
          <Suspense fallback={<PageLoader label="Loading teams..." />}>
            <HomeTeams />
          </Suspense>
          <Suspense fallback={<PageLoader label="Loading highlights..." />}>
            <HomeHighlights />
          </Suspense>
          <Suspense fallback={<PageLoader label="Loading news and stories..." />}>
            <HomePosts />
          </Suspense>
        </div>
      </>
    </PageLayout>
  );
};

export default HomePage;
