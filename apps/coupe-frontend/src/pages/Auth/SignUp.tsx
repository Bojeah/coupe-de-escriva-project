import {
  Role,
  GoogleLoginProps,
  UserSignupProps,
  UserStateProps,
} from "../../store/interfaces/user.interface";
import { UserSignupSchema } from "../../utils/Yup";
import { Alert } from "flowbite-react";
import { Form, Formik } from "formik";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LiaEyeSlashSolid, LiaEyeSolid } from "react-icons/lia";
import ConditionalRoute from "../../routes/ConditionalRoute";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../store/store";
import { FcGoogle } from "react-icons/fc";
import UserRegisterSuccessModal from "../../components/UserRegisterSuccessModal";
import {
  loginWithGoogle,
  resetRegErrMsg,
  resetRegistered,
  resetUser,
  signupUser,
} from "../../store/slices/userSlice";
import MetaTags from "../../components/MetaTags";
import { useGoogleLogin } from "@react-oauth/google";
import FormField from "../../components/ui/FormField";
import FocusFirstError from "../../components/ui/FocusFirstError";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";

const SignUp = () => {
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState<boolean>(false);
  const [openSignupModal, setOpenSignupModal] = useState<boolean>(false);
  const [googleError, setGoogleError] = useState("");

  const dispatch = useDispatch<AppDispatch>();
  const userSlice = useSelector<RootState, UserStateProps>(
    (state) => state.user
  );

  const onRegister = useCallback(
    (props: UserSignupProps) => {
      return dispatch(signupUser(props));
    },
    [dispatch]
  );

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
    dispatch(resetRegistered());
  }, [dispatch]);

  useEffect(() => {
    dispatch(resetRegistered());
  }, [dispatch]);

  useEffect(() => {
    if (userSlice.errMsg && userSlice.errMsg.Id === "USER_REGISTER_ERROR") {
      setTimeout(() => {
        dispatch(resetRegErrMsg());
      }, 5000);
    }

    if (
      userSlice.isRegistered &&
      userSlice.user &&
      !userSlice.user?.isVerified
    ) {
      setOpenSignupModal(true);
      setTimeout(() => {
        dispatch(resetUser());
        dispatch(resetRegistered());
      }, 10000);
    }
  }, [dispatch, userSlice]);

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
          title={"Sign Up | Coupe de Escriva"}
          description={"Signup"}
          pageUrl={window.location.href}
        />
        <main className="justify-center items-center min-h-screen w-full px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 min-h-screen w-full items-center">
            <div className="hidden md:flex p-8 justify-center ">
              <img
                src="/assets/images/signup_illustration.svg"
                alt=""
                className="h-[35rem]  "
              ></img>
            </div>
            <div className="flex w-full justify-center">
              <div className="flex flex-col justify-center w-full lg:w-[72%] gap-4 px-4 sm:px-8 py-4">
                <div className="flex w-full justify-between items-center">
                  <h1 className="text-[2rem] font-bold">Sign Up</h1>
                  <Link to={"/home"} aria-label="Coupe de Escriva home">
                    <img
                      className="flex w-[2.5rem] h-[2.5rem]"
                      src="/assets/images/coupe-logo.svg"
                      alt=""
                    />
                  </Link>
                </div>
                <Formik
                  validateOnChange={false}
                  initialValues={{
                    firstname: "",
                    lastname: "",
                    email: "",
                    password: "",
                    cpassword: "",
                  }}
                  validationSchema={UserSignupSchema}
                  onSubmit={(values) => {
                    onRegister(values);
                  }}
                >
                  {({ errors, touched, values, setFieldValue, setFieldTouched, submitCount }) => {
                    const firstnameError = touched.firstname || submitCount > 0 ? errors.firstname : undefined;
                    const lastnameError = touched.lastname || submitCount > 0 ? errors.lastname : undefined;
                    const emailError = touched.email || submitCount > 0 ? errors.email : undefined;
                    const passwordError = touched.password || submitCount > 0 ? errors.password : undefined;
                    const cpasswordError = touched.cpassword || submitCount > 0 ? errors.cpassword : undefined;
                    return (
                    <Form noValidate>
                      <FocusFirstError />
                      <div className="flex flex-col gap-4">
                        {userSlice.errMsg &&
                          userSlice.errMsg.Id === "USER_REGISTER_ERROR" && (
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
                        <FormField id="signup-firstname" label="First name" error={firstnameError}>
                          <Input
                            id="signup-firstname"
                            name="firstname"
                            type="text"
                            autoComplete="given-name"
                            value={values.firstname}
                            aria-describedby={firstnameError ? "signup-firstname-error" : undefined}
                            aria-invalid={Boolean(firstnameError)}
                            onChange={(e) => setFieldValue("firstname", e.target.value, Boolean(touched.firstname || submitCount))}
                            onBlur={() => setFieldTouched("firstname", true)}
                            placeholder="Your firstname"
                          />
                        </FormField>
                        <FormField id="signup-lastname" label="Last name" error={lastnameError}>
                          <Input
                            id="signup-lastname"
                            name="lastname"
                            type="text"
                            autoComplete="family-name"
                            value={values.lastname}
                            aria-describedby={lastnameError ? "signup-lastname-error" : undefined}
                            aria-invalid={Boolean(lastnameError)}
                            onChange={(e) => setFieldValue("lastname", e.target.value, Boolean(touched.lastname || submitCount))}
                            onBlur={() => setFieldTouched("lastname", true)}
                            placeholder="Your lastname"
                          />
                        </FormField>
                        <FormField id="signup-email" label="Email" error={emailError}>
                          <Input
                            id="signup-email"
                            name="email"
                            type="email"
                            inputMode="email"
                            autoComplete="email"
                            value={values.email}
                            aria-describedby={emailError ? "signup-email-error" : undefined}
                            aria-invalid={Boolean(emailError)}
                            onChange={(e) => setFieldValue("email", e.target.value, Boolean(touched.email || submitCount))}
                            onBlur={() => setFieldTouched("email", true)}
                            placeholder="Your email address"
                          />
                        </FormField>
                        <FormField id="signup-password" label="Password" hint="Use at least 5 characters." error={passwordError}>
                          <div className="relative">
                            <Input
                              className="pr-14"
                              id="signup-password"
                              name="password"
                              autoComplete="new-password"
                              aria-describedby={["signup-password-hint", passwordError ? "signup-password-error" : undefined].filter(Boolean).join(" ")}
                              aria-invalid={Boolean(passwordError)}
                              type={showPassword ? "text" : "password"}
                              value={values["password"]}
                              placeholder="Enter your password"
                              onChange={(e) => setFieldValue("password", e.target.value, Boolean(touched.password || submitCount))}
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
                        <FormField id="signup-confirm-password" label="Confirm password" error={cpasswordError}>
                          <div className="relative">
                            <Input
                              className="pr-14"
                              id="signup-confirm-password"
                              name="cpassword"
                              autoComplete="new-password"
                              aria-describedby={cpasswordError ? "signup-confirm-password-error" : undefined}
                              aria-invalid={Boolean(cpasswordError)}
                              type={showConfirmPassword ? "text" : "password"}
                              value={values["cpassword"]}
                              placeholder="Confirm your password"
                              onChange={(e) => setFieldValue("cpassword", e.target.value, Boolean(touched.cpassword || submitCount))}
                              onBlur={() => setFieldTouched("cpassword", true)}
                            />
                            <div className="absolute inset-y-0 right-0 flex items-center pr-1">
                              <button
                                type="button"
                                className="flex min-h-11 min-w-11 items-center justify-center rounded"
                                onClick={() =>
                                  setShowConfirmPassword(!showConfirmPassword)
                                }
                                aria-label={
                                  showConfirmPassword
                                    ? "Hide confirm password"
                                    : "Show confirm password"
                                }
                              >
                                {showConfirmPassword ? (
                                  <LiaEyeSlashSolid />
                                ) : (
                                  <LiaEyeSolid />
                                )}
                              </button>
                            </div>
                          </div>
                        </FormField>

                        <Button
                          className={`${
                            userSlice?.isRegistering
                              ? "bg-white border-custom-primary-1 text-custom-primary-1 border"
                              : "bg-custom-primary-1 border-white text-white"
                          } font-bold rounded-[0.3125rem] shadow-md w-full h-[2.5rem] justify-center items-center hover:bg-white hover:border hover:border-custom-primary-1 hover:text-custom-primary-1`}
                          type="submit"
                          loading={userSlice?.isRegistering}
                          loadingLabel="Creating account..."
                        >
                          Sign up
                        </Button>
                        <div className="w-full flex flex-col gap-3">
                          <Link to={"/login"}>
                            <p className="font-medium text-sm flex text-center w-full hover:text-custom-primary-1 cursor-pointer hover:underline">
                              Already have an account? Login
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

export default SignUp;
