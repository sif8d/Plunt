import { useLocation, useNavigate, useSearchParams } from "react-router"
import type {
  RouteParamConfig,
  RouteParamLocation,
} from "~/types/ui/navigation"

export const routeParamConfigs: Record<string, RouteParamConfig> = {
  "/settings": {
    param: "section",
    title: "Settings",
    defaultValue: "profile",
    options: [
      { value: "profile", label: "Profile" },
      { value: "general", label: "General" },
      { value: "notifications", label: "Notifications" },
      { value: "security", label: "Security" },
      { value: "privacy", label: "Privacy & visibility" },
      { value: "messages", label: "Messages" },
      { value: "data", label: "Data" },
    ],
  },
  "/activity": {
    param: "tab",
    title: "Activity",
    defaultValue: "likes",
    options: [
      { value: "likes", label: "Likes" },
      { value: "saved", label: "Saved" },
      { value: "dislikes", label: "Dislikes" },
      { value: "comments", label: "Comments" },
    ],
  },
  "/explore": {
    param: "tab",
    title: "Explore",
    defaultValue: "posts",
    options: [
      { value: "posts", label: "Posts" },
      { value: "tags", label: "Tags" },
      { value: "users", label: "Users" },
    ],
  },
  "/notifications": {
    param: "tab",
    title: "Notifications",
    defaultValue: "all",
    options: [
      { value: "all", label: "All" },
      { value: "follows", label: "Follows" },
      { value: "mentions", label: "Mentions" },
      { value: "your_content", label: "Your content" },
      { value: "logs", label: "Logs" },
    ],
  },
}

export function getRouteParamConfig(pathname: string) {
  return routeParamConfigs[pathname]
}

export function resolveRouteParam(
  config: RouteParamConfig,
  rawValue: string | null
) {
  return (
    config.options.find((option) => option.value === rawValue) ??
    config.options.find((option) => option.value === config.defaultValue) ??
    config.options[0]
  )
}

export function createParamLocation(
  location: RouteParamLocation,
  config: RouteParamConfig,
  value: string
) {
  const searchParams = new URLSearchParams(location.search)
  searchParams.set(config.param, value)

  return {
    pathname: location.pathname,
    search: `?${searchParams.toString()}`,
    hash: location.hash,
  }
}

export function useRouteParam(config: RouteParamConfig) {
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const rawValue = searchParams.get(config.param)
  const option = resolveRouteParam(config, rawValue)

  function toParamLocation(value: string) {
    return createParamLocation(location, config, value)
  }

  function setParamValue(value: string) {
    navigate(toParamLocation(value))
  }

  return {
    rawValue,
    value: option.value,
    label: option.label,
    toParamLocation,
    setParamValue,
  }
}
