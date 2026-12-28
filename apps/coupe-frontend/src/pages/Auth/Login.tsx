import {
  LoginProps,
  GoogleLoginProps,
  Role,
  UserStateProps,
} from "../../store/interfaces/user.interface";
import { LoginSchema } from "../../utils/Yup";
import { Alert, Checkbox, Label } from "flowbite-react";
import { Form, Formik } from "formik";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LiaEyeSlashSolid, LiaEyeSolid } from "react-icons/lia";
import ConditionalRoute from "../../routes/ConditionalRoute";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../store/store";
import {
  login,
  loginWithGoogle,
  resetRegErrMsg,
  resetRegistered,
  resetUser,
} from "../../store/slices/userSlice";
import { FcGoogle } from "react-icons/fc";
import UserRegisterSuccessModal from "../../components/UserRegisterSuccessModal";
import MetaTags from "../../components/MetaTags";
import FormField from "../../components/ui/FormField";
import FocusFirstError from "../../components/ui/FocusFirstError";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import {
  useGoogleLogin,
} from "@react-oauth/google";

const Login = () => {
  const [openSignupModal, setOpenSignupModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [googleError, setGoogleError] = useState("");
  const dispatch = useDispatch<AppDispatch>();

  const userSlice = useSelector<RootState, UserStateProps>(
    (state) => state.user
  );

  const onLogin = useCallback((props: LoginProps) => {
    return dispatch(login(props));
  }, [dispatch]);

  const onLoginWithGoogle = useCallback((props: GoogleLoginProps) => {
    return dispatch(loginWithGoogle(props));
  }, [dispatch]);

  const googleLogin = useGoogleLogin({
    onSuccess: async (codeResponse) => {
      onLoginWithGoogle({
        accessToken: codeResponse.access_token,
      });
    },
    onError: () =>
      setGoogleError("Google sign-in couldn't be completed. Try again or use email and password."),
  });

  const handleClose = useCallback(() => {
    setOpenSignupModal(false);
    dispatch(resetUser());
  }, [dispatch]);

  useEffect(() => {
    dispatch(resetRegistered());
  }, [dispatch]);

  useEffect(() => {
    if (userSlice.errMsg && userSlice.errMsg.Id === "LOGIN_ERROR") {
      setTimeout(() => {
        dispatch(resetRegErrMsg());
      }, 5000);
    }

    if (userSlice.user && !userSlice.user?.isVerified) {
      setOpenSignupModal(true);
      setTimeout(() => {
        dispatch(resetUser());
      }, 10000);
    }
  }, [dispatch, userSlice.errMsg, userSlice.user]);

  return (
    <ConditionalRoute
      redirectTo="/home"
      condition={
        userSlice.user &&
        userSlice.user.isVerified &&
        userSlice.isAuthenticated &&
        (userSlice.user.roles.includes(Role.User) ||
          userSlice.user.roles.includes(Role.Admin))
          ? false
          : true
      }
    >
      <>
        <MetaTags
          title={"Login | Coupe de Escriva"}
          description={"Login to Coupe de Escriva"}
          pageUrl={window.location.href}
        />
        <main className="justify-center items-center min-h-screen w-full px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 min-h-screen w-full items-center">
            <div className="hidden md:flex p-8 justify-center ">
              <img
                src="/assets/images/login_illustration.svg"
                alt=""
                className="h-[35rem]"
              ></img>
            </div>
            <div className="flex w-full  justify-center">
              <div className="flex flex-col justify-center w-full lg:w-[72%] gap-8 p-4 sm:p-8">
                <div className="flex w-full justify-between items-center">
                  <h1 className="text-[2rem] font-bold">Login</h1>
                  <Link to={"/home"} aria-label="Coupe de Escriva home">
                    <img
                      className="flex w-[3rem] h-[3rem]"
                      src="/assets/images/coupe-logo.svg"
                      alt=""
                    />
                  </Link>
                </div>
                <Formik
                  validateOnChange={false}
                  initialValues={{
                    email: "",
                    password: "",
                    loginAlways: false,
                  }}
                  validationSchema={LoginSchema}
                  onSubmit={(values) => {
                    onLogin(values);
                  }}
                >
                  {({ errors, touched, values, setFieldValue, setFieldTouched, submitCount }) => {
                    const emailError = touched.email || submitCount > 0 ? errors.email : undefined;
                    const passwordError = touched.password || submitCount > 0 ? errors.password : undefined;
                    return (
                    <Form noValidate>
                      <FocusFirstError />
                      <div className="flex flex-col gap-5">
                        {userSlice.errMsg &&
                          userSlice.errMsg.Id === "LOGIN_ERROR" && (
                            <Alert color="failure" className="py-3">
                              <span className="font-medium">
                                {userSlice.errMsg.msg}
                              </span>
                            </Alert>
                          )}
                        {googleError && (
                          <Alert color="failure" role="alert" className="py-3">
                            {googleError}
                          </Alert>
                        )}
                        <FormField id="login-email" label="Email" error={emailError}>
                          <Input
                            id="login-email"
                            type="email"
                            name="email"
                            autoComplete="email"
                            inputMode="email"
                            aria-describedby={emailError ? "login-email-error" : undefined}
                            aria-invalid={Boolean(emailError)}
                            value={values.email}
                            onChange={(e) => setFieldValue("email", e.target.value, Boolean(touched.email || submitCount))}
                            onBlur={() => setFieldTouched("email", true)}
                            placeholder="Your email address"
                          />
                        </FormField>
                        <FormField
                          id="login-password"
                          label="Password"
                          hint="Use at least 5 characters."
                          error={passwordError}
                        >
                          <div className="relative">
                            <Input
                              className="pr-14"
                              id="login-password"
                              name="password"
                              autoComplete="current-password"
                              aria-describedby={[
                                "login-password-hint",
                                passwordError ? "login-password-error" : undefined,
                              ].filter(Boolean).join(" ")}
                              aria-invalid={Boolean(passwordError)}
                              type={showPassword ? "text" : "password"}
                              value={values["password"]}
                              placeholder="Enter your password"
                              onChange={(e) =>
                                setFieldValue("password", e.target.value, Boolean(touched.password || submitCount))
                              }
                              onBlur={() => setFieldTouched("password", true)}
                            />
                            <div className="absolute inset-y-0 right-0 flex items-center pr-1">
                              <button
                                type="button"
                                className="flex min-h-11 min-w-11 items-center justify-center rounded"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={
                                  showPassword
                                    ? "Hide password"
                                    : "Show password"
                                }
                              >
                                {showPassword ? (
                                  <LiaEyeSlashSolid />
                                ) : (
                                  <LiaEyeSolid />
                                )}
                              </button>
                            </div>
                          </div>
                        </FormField>
                        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
                          <div className="flex text-sm font-medium items-center gap-2">
                            <Checkbox id="remember-me" />
                            <Label htmlFor="remember-me">Remember Me</Label>
                          </div>
                          <Link to={"/recover-password"}>
                            <span className="flex font-bold text-sm justify-end transition-all duration-200 ease-in-out hover:text-custom-primary-1">
                              Forgot Password?
                            </span>
                          </Link>
                        </div>
                        <Button
                          className={`${
                            userSlice?.isLoggin
                              ? "bg-white border-custom-primary-1 text-custom-primary-1 border"
                              : "bg-custom-primary-1 border-white text-white"
                          } font-bold rounded-[0.3125rem] shadow-md w-full h-[2.5rem] justify-center items-center hover:bg-white hover:border hover:border-custom-primary-1 hover:text-custom-primary-1`}
                          type="submit"
                          loading={userSlice?.isLoggin}
                          loadingLabel="Signing in..."
                        >
                          Login
                        </Button>
                        <div className="w-full flex flex-col gap-4">
                          <Link to={"/signup"}>
                            <p className="font-medium text-sm flex text-center w-full hover:text-custom-primary-1 cursor-pointer hover:underline">
                              Don&apos;t have an account? Sign up
                            </p>
                          </Link>
                          <p className="font-medium text-sm flex text-center w-full justify-center">
                            Or
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setGoogleError("");
                              googleLogin();
                            }}
                            className="flex items-center bg-white border border-gray-300 shadow-md justify-center gap-4 rounded-lg px-6 py-3 text-sm font-medium text-gray-800 hover:bg-gray-200"
                          >
                            <FcGoogle size={20} aria-hidden="true" />
                            <span>Continue with Google</span>
                          </button>
                        </div>
                      </div>
                    </Form>
                    );
                  }}
                </Formik>
              </div>
            </div>
          </div>
        </main>
        {userSlice.user && !userSlice.user.isVerified && (
          <UserRegisterSuccessModal
            openModal={openSignupModal}
            setOpenModal={handleClose}
            email={userSlice.user?.email}
          />
        )}
      </>
    </ConditionalRoute>
  );
};

export default Login;
