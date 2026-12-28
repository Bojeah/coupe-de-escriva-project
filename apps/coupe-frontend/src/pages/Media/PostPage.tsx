import { useParams } from "react-router-dom";
import { useGetPostsByIdQuery } from "../../store/slices/appSlice";
import PageLayout from "../../components/PageLayout";
import { formatDateWithoutTime } from "../../utils/constants";
import PageLoader from "../../components/PageLoader";
import MetaTags from "../../components/MetaTags";
import EmptyState from "../../components/ui/EmptyState";
import RequestError from "../../components/ui/RequestError";

const PostPage = () => {
  const params = useParams();
  const postId = params?.id;

  const { data: postData, isLoading: postIsLoading, isError, refetch } = useGetPostsByIdQuery(
    postId,
    {
      refetchOnMountOrArgChange: 10,
    }
  );

  return (
    <PageLayout>
      <>
        <MetaTags
          title={"Post | Coupe de Escriva"}
          pageUrl={window.location.href}
        />
        {postIsLoading ? (
          <PageLoader label="Loading story..." />
        ) : isError ? (
          <RequestError onRetry={() => void refetch()} />
        ) : !postData ? (
          <EmptyState title="Story not found" description="This story may have been removed." />
        ) : (
          <div className=" flex flex-col gap-12">
            <div className="md:px-4 px-2 flex flex-col justify-between">
              <h1 className="text-2xl md:text-3xl lg:text-4xl mb-4 font-bold">
                {postData?.title}
              </h1>
              <p className="text-lg mb-4 text-[#888C90]">
                By {postData?.author}
              </p>
              <p className="text-[#888C90]">
                {formatDateWithoutTime(postData?.createdAt)}
              </p>
            </div>
            <div className="relative overflow-hidden rounded-2xl">
              <div
                className="w-full bg-[#D9D9D9] border border-[#D9D9D9] h-64 md:h-96 lg:h-screen"
                style={{
                  backgroundImage: `url(${postData?.image || "/assets/images/hero-sports.svg"})`,
                  backgroundSize: "cover",
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "center",
                }}
              ></div>
            </div>
            <div
              dangerouslySetInnerHTML={{
                // @ts-expect-error post content may be absent from API response
                __html: postData?.content?.replace(
                  /<a\b([^>]*)>(.*?)<\/a>/g,
                  `<a $1 style='color: #0F5EFE;'>$2</a>`
                ),
              }}
              className="text-lg"
            ></div>
          </div>
        )}
      </>
    </PageLayout>
  );
};

export default PostPage;
