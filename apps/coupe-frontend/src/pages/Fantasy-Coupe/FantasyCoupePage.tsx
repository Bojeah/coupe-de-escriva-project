import { Link } from "react-router-dom";
import PageLayout from "../../components/PageLayout";
import MetaTags from "../../components/MetaTags";

const FantasyCoupePage = () => {
  return (
    <PageLayout>
      <>
        <MetaTags
          title={"Fantasy Coupe | Coupe de Escriva"}
          pageUrl={window.location.href}
        />
        <section className="flex flex-col items-center justify-center gap-4 min-h-40 py-8 text-center">
          <h1 className="text-lg md:text-xl font-bold text-gray-400">
            Fantasy Coupe Coming Soon...
          </h1>
          <Link
            to="/home"
            className="text-custom-primary-1 font-medium hover:underline"
          >
            Back to home
          </Link>
        </section>
      </>
    </PageLayout>
  );
};

export default FantasyCoupePage;
