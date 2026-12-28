import PageLayout from "../../components/PageLayout";
import EmptyState from "../../components/ui/EmptyState";

const TablePredictorPage = () => {
  return (
    <PageLayout>
      <section>
        <h1 className="text-3xl md:text-4xl font-bold">Table Predictor</h1>
        <EmptyState
          title="Coming soon"
          description="The table predictor isn't available yet. Check back later."
        />
      </section>
    </PageLayout>
  );
};

export default TablePredictorPage;
