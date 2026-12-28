import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  AuthProps,
  GoogleLoginProps,
  LoginProps,
  UserSignupProps,
  UserStateProps,
} from "../interfaces/user.interface";
import axios from "axios";
import {
  proxyAddress,
} from "../../utils/constants";

const initialState: UserStateProps = {};

const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError<{ error?: { message?: string } }>(error)) {
    return error.response?.data?.error?.message ?? error.message;
  }
  return error instanceof Error ? error.message : "Request failed";
};

export const signupUser = createAsyncThunk<UserStateProps, UserSignupProps>(
  "user-signup",
  async (values) => {
    try {
      const { data } = await axios.post<UserStateProps>(
        `${proxyAddress}/user/register`,
        values
      );
      return data;
    } catch (e: unknown) {
      throw new Error(getErrorMessage(e));
    }
  }
);

export const login = createAsyncThunk<UserStateProps, LoginProps>(
  "login-user",
  async (values) => {
    try {
      const { data } = await axios.post<UserStateProps>(
        `${proxyAddress}/user/login`,
        values
      );
      return data;
    } catch (e: unknown) {
      throw new Error(getErrorMessage(e));
    }
  }
);

export const loginWithGoogle = createAsyncThunk<UserStateProps, GoogleLoginProps>(
  "login-with-google",
  async (values) => {
    try {
      const { data } = await axios.post<UserStateProps>(
        `${proxyAddress}/user/login-with-google`,
        values
      );
      return data;
    } catch (e: unknown) {
      throw new Error(getErrorMessage(e));
    }
  }
);

export const requestPassword = createAsyncThunk<
  { msg: string; passwordRequested: boolean; email: string },
  AuthProps
>("request-password", async (values) => {
  try {
    const { data } = await axios.post<{
      msg: string;
      passwordRequested: boolean;
      email: string;
    }>(
      `${proxyAddress}/user/request-password`,
      values
    );
    return data;
  } catch (e: unknown) {
    throw new Error(getErrorMessage(e));
  }
});

export const changePassword = createAsyncThunk<
  { msg: string; changed: boolean },
  AuthProps
>(
  "change-password",
  async (values) => {
    try {
      const { data } = await axios.post<{ msg: string; changed: boolean }>(
        `${proxyAddress}/user/change-password`,
        values
      );
      return data;
    } catch (e: unknown) {
      throw new Error(getErrorMessage(e));
    }
  }
);

export const loadUser = createAsyncThunk<UserStateProps>(
  "load-user",
  async () => {
    const token = localStorage.getItem("token");

    try {
      const { data } = await axios.get<UserStateProps>(
        `${proxyAddress}/user`,
        {
          headers: { "x-access-token": token },
        }
      );
      return data;
    } catch (e: unknown) {
      throw new Error(getErrorMessage(e));
    }
  }
);

export const profileUpdate = createAsyncThunk<UserStateProps, LoginProps>(
  "update-user-profile",
  async (values) => {
    const token = localStorage.getItem("token");
    const headers = { "x-access-token": token };

    try {
      const { data } = await axios.put<UserStateProps>(
        `${proxyAddress}/user`,
        values,
        {
          headers,
        }
      );
      return data;
    } catch (e: unknown) {
      throw new Error(getErrorMessage(e));
    }
  }
);

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    resetRegErrMsg: (state) => {
      state.errMsg = null;
    },
    resetRegistered: (state) => {
      state.isRegistered = false;
    },
    resetUser: (state) => {
      state.user = null;
    },
    resetPasswordRequested: (state) => ({
      ...state,
      passwordRequestedProps: null,
    }),
    resetChangedRequested: (state) => {
      state.changedPasswordProps = null;
    },
    logoutUser: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.token = null;
      localStorage.removeItem("token");
    },
    resetReqdPass: (state) => ({ ...state, reqdResetPass: false }),
    resetCreatedUser: (state) => ({ ...state, createdUsers: null }),
    resetProfileUpdated: (state) => ({ ...state, updatedProfile: false }),
    setAuthToken: (state, action) => {
      state.token = action.payload;
    },
  },
  extraReducers: (builder) => {
    //signup user
    builder.addCase(signupUser.pending, (state) => {
      state.isRegistering = true;
    });

    builder.addCase(signupUser.fulfilled, (state, { payload }) => {
      state.isRegistering = false;
      state.isRegistered = payload.isRegistered;
      state.user = payload.user;
    });

    builder.addCase(signupUser.rejected, (state) => {
      state.isRegistering = false;
      state.errMsg = {
        msg: "We couldn't create your account. Check your details and try again.",
        Id: "USER_REGISTER_ERROR",
      };
    });

    //login user
    builder.addCase(login.pending, (state) => {
      state.loggin = true;
    });

    builder.addCase(login.fulfilled, (state, { payload }) => {
      state.loggin = false;
      state.isAuthenticated = payload.isAuthenticated;
      state.user = payload.user;
      state.token = payload.token;
      if (payload.token) localStorage.setItem("token", payload.token);
    });

    builder.addCase(login.rejected, (state) => {
      state.loggin = false;
      state.user = null;
      state.errMsg = {
        msg: "Incorrect email or password. Try again, or reset your password.",
        Id: "LOGIN_ERROR",
      };
    });

    //login user
    builder.addCase(loginWithGoogle.pending, (state) => {
      state.loggin = true;
    });

    builder.addCase(loginWithGoogle.fulfilled, (state, { payload }) => {
      state.loggin = false;
      state.isAuthenticated = payload.isAuthenticated;
      state.user = payload.user;
      state.token = payload.token;
      if (payload.token) localStorage.setItem("token", payload.token);
    });

    builder.addCase(loginWithGoogle.rejected, (state) => {
      state.loggin = false;
      state.user = null;
      state.errMsg = {
        msg: "Google sign-in couldn't be completed. Try again or use email and password.",
        Id: "LOGIN_ERROR",
      };
    });


    // forgot password
    builder.addCase(requestPassword.pending, (state) => {
      state.reqResettingPass = true;
    });

    builder.addCase(requestPassword.fulfilled, (state, { payload }) => {
      state.reqResettingPass = false;
      state.passwordRequestedProps = payload;
    });

    builder.addCase(requestPassword.rejected, (state, action) => {
      state.reqResettingPass = false;
      state.errMsg = {
        msg: action.error.message ?? "Request failed",
        Id: "REQUEST_PASSWORD_ERROR",
      };
    });

    // change password
    builder.addCase(changePassword.pending, (state) => {
      state.reqResettingPass = false;
    });

    builder.addCase(changePassword.fulfilled, (state, { payload }) => {
      state.reqResettingPass = false;
      state.changedPasswordProps = payload;
    });

    builder.addCase(changePassword.rejected, (state, action) => {
      state.reqResettingPass = false;
      state.errMsg = {
        msg: action.error.message ?? "Request failed",
        Id: "CHANGE_PASSWORD_ERROR",
      };
    });

    //load user
    builder.addCase(loadUser.pending, (state) => ({ ...state }));

    builder.addCase(loadUser.fulfilled, (state, { payload }) => {
      state.user = payload.user;
      state.isAuthenticated = true;
    });

    builder.addCase(loadUser.rejected, (state, action) => {
      state.isAuthenticated = false;
      localStorage.removeItem("token");
      state.errMsg = {
        msg: action.error.message ?? "Request failed",
        Id: "LOAD_USER_ERROR",
      };
    });
  }
});

export const {
  resetUser,
  logoutUser,
  resetReqdPass,
  resetRegErrMsg,
  resetRegistered,
  resetCreatedUser,
  resetProfileUpdated,
  resetChangedRequested,
  resetPasswordRequested,
} = userSlice.actions;
export default userSlice.reducer;

// export const selectCurrentUser = (state: RootState) => state.auth.user;
