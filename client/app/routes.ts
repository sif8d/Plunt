import {
  type RouteConfig,
  index,
  layout,
  route,
} from "@react-router/dev/routes"

export default [
  route("login", "routes/Login.tsx"),
  route("join", "routes/Join.tsx"),
  route("email-verification", "routes/EmailVerification.tsx"),
  route("forgot-password", "routes/ForgotPassword.tsx"),
  route("reset-password", "routes/ResetPasswordForm.tsx"),
  route("restricted-account", "routes/account/RestrictedAccount.tsx"),
  route("cancel-account-deletion", "routes/account/CancelAccountDeletion.tsx"),
  route("account-deactivated", "routes/account/DeactivatedAccount.tsx"),
  route("about", "routes/About.tsx"),
  route("terms", "routes/Terms.tsx"),
  route("privacy", "routes/Privacy.tsx"),

  layout("routes/main/layout.tsx", [
    index("routes/main/home/components/Home.tsx"),
    route("profile", "routes/main/profile/components/Profile.tsx"),
    route(
      "notifications",
      "routes/main/notifications/components/Notifications.tsx"
    ),
    route("explore", "routes/main/explore/components/Explore.tsx"),
    route("chat", "routes/main/chat/components/Chat.tsx"),
    route("activity", "routes/main/activity/components/Activity.tsx"),
    route("p", "routes/main/post/components/PostPage.tsx"),
    route("tags", "routes/main/hashtag/components/Hashtag.tsx"),
    route("settings", "routes/main/settings/components/Settings.tsx"),
    route("muted", "routes/main/ignored/components/Ignored.tsx"),
    route("blocked", "routes/main/blocked/components/Blocked.tsx"),
    route("*", "routes/main/NotFound.tsx"),
  ]),
] satisfies RouteConfig
