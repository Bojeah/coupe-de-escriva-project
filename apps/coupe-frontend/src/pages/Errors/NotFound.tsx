import { useNavigate } from "react-router-dom";

const NotFound = () => {
  const navigate = useNavigate();

  const onClickGoHome = () => {
    navigate("/home", {
      replace: true,
    });
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  return (
    <main className="flex min-h-screen p-4 justify-center items-center">
      <div className="w-full md:w-1/2 mx-auto lg:p-16 lg:mt-10 flex flex-col gap-8 justify-center items-center">
        <h1 className="lg:mt-8 text-xl lg:text-2xl text-secondary font-bold text-center">
          This page does not exist
        </h1>

        <img
          className="w-1/2 h-1/2"
          src="/assets/images/error404.svg"
          alt=""
        />

        <div className="w-full flex flex-col sm:flex-row justify-between gap-5 mt-4">
          <button
            type="button"
            className="w-full sm:w-1/2 rounded-xl min-h-[48px] text-white bg-custom-primary-1 text-base font-medium hover:bg-transparent hover:text-custom-primary-1 border-2 border-custom-primary-1"
            onClick={handleGoBack}
          >
            Go back
          </button>
          <button
            type="button"
            className="w-full sm:w-1/2 rounded-xl bg-white min-h-[48px] text-custom-primary-1 text-base font-medium hover:bg-custom-primary-1 hover:text-white border-2 border-custom-primary-1"
            onClick={onClickGoHome}
          >
            Go home
          </button>
        </div>
      </div>
    </main>
  );
};

export default NotFound;
