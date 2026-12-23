import { baseApi } from "./base-api"
import type {
  ApiEnvelope,
  ApiLoginResponse,
  ApiRefreshResult,
  ApiVerifyEmailResult,
} from "~/types"
import type { ClientSession } from "~/lib/client-session"

export type RegisterBody = {
  name: string
  username: string
  email: string
  password: string
  avatar?: string
  gender?: "male" | "female" | "prefer_not_to_say"
  country: string
  dateOfBirth: string
  session: ClientSession
}

export type RegisterResult = {
  message: string
  devCode?: string
}

export type ResendCodeResult = {
  message: string
  devCode?: string
}

export type UsernameAvailability = {
  username: string
  available: boolean
}

export type LoginBody = {
  emailOrUsername: string
  password: string
  session?: ClientSession
}

export const authApi = baseApi.injectEndpoints({
  endpoints: build => ({
    register: build.mutation<RegisterResult, RegisterBody>({
      query: body => ({
        url: "/auth/register",
        method: "POST",
        body,
      }),
    }),
    checkUsernameAvailability: build.query<UsernameAvailability, string>({
      query: username => ({
        url: "/auth/username-availability",
        params: { username },
      }),
      transformResponse: (response: ApiEnvelope<UsernameAvailability>) =>
        response.data,
    }),
    verifyEmail: build.mutation<
      ApiVerifyEmailResult,
      { email: string; code: string }
    >({
      query: body => ({
        url: "/auth/verify",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Auth"],
    }),
    resendCode: build.mutation<ResendCodeResult, { email: string }>({
      query: body => ({
        url: "/auth/resend",
        method: "POST",
        body,
      }),
    }),
    forgotPassword: build.mutation<{ message: string }, { email: string }>({
      query: body => ({
        url: "/auth/forgot-password",
        method: "POST",
        body,
      }),
    }),
    resendForgotCode: build.mutation<{ message: string }, { email: string }>({
      query: body => ({
        url: "/auth/forgot-password/resend",
        method: "POST",
        body,
      }),
    }),
    resetPassword: build.mutation<
      { message: string },
      { email: string; code: string; newPassword: string }
    >({
      query: body => ({
        url: "/auth/reset-password",
        method: "POST",
        body,
      }),
    }),
    login: build.mutation<ApiLoginResponse, LoginBody>({
      query: body => ({
        url: "/auth/login",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Auth"],
    }),
    refresh: build.mutation<ApiRefreshResult, { token: string }>({
      query: body => ({
        url: "/auth/refresh",
        method: "POST",
        body,
      }),
      transformResponse: (response: ApiEnvelope<ApiRefreshResult>) =>
        response.data,
    }),
  }),
})

export const {
  useRegisterMutation,
  useCheckUsernameAvailabilityQuery,
  useVerifyEmailMutation,
  useResendCodeMutation,
  useForgotPasswordMutation,
  useResendForgotCodeMutation,
  useResetPasswordMutation,
  useLoginMutation,
  useRefreshMutation,
} = authApi
