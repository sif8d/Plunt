import {
  ArrowLeftIcon,
  CalendarDaysIcon,
  GlobeIcon,
  HeartIcon,
  MailIcon,
  MessageCircleIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UsersIcon,
} from "lucide-react"
import { Link } from "react-router"

import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "~/components/ui/item"

const stats = [
  { value: "12.4K", label: "Community members" },
  { value: "4.8K", label: "Active groups" },
  { value: "38K", label: "Stories shared" },
]

const values = [
  {
    icon: HeartIcon,
    title: "Community first",
    description:
      "A welcoming space where players, organizers, and creators can connect.",
  },
  {
    icon: SparklesIcon,
    title: "Built for creativity",
    description:
      "Share characters, costumes, campaigns, and the moments that make them memorable.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Safety by design",
    description:
      "Simple controls for privacy, muting, blocking, and reporting keep the community comfortable.",
  },
]

const features = [
  {
    icon: MessageCircleIcon,
    title: "Share your stories",
    description:
      "Post updates, photos, and highlights from your latest events and campaigns.",
  },
  {
    icon: UsersIcon,
    title: "Find your people",
    description:
      "Follow other players, join conversations, and discover groups near you.",
  },
  {
    icon: CalendarDaysIcon,
    title: "Keep up with events",
    description:
      "See what the community is planning and stay connected between sessions.",
  },
]

export default function About() {
  return (
    <div className="flex min-h-screen flex-col bg-muted/30">
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-4 px-4 py-8 sm:px-6 lg:py-12">
        <div>
          <Button variant="ghost" render={<Link to="/" />} nativeButton={false}>
            <ArrowLeftIcon /> Back to Plunt
          </Button>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">
                <SparklesIcon /> About
              </Badge>
              <Badge variant="outline">
                <GlobeIcon /> Social platform
              </Badge>
            </div>
            <CardTitle
              role="heading"
              aria-level={1}
              className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              A social home for the LARP community.
            </CardTitle>
            <CardDescription className="max-w-3xl text-base leading-7">
              Plunt brings live-action role-players together in one place.
              Share your stories, find your next group, follow other players,
              and keep the community connected between sessions.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {stats.map((stat) => (
                <Item key={stat.label} variant="muted">
                  <ItemContent className="gap-1">
                    <ItemTitle className="font-heading text-2xl font-semibold text-foreground">
                      {stat.value}
                    </ItemTitle>
                    <ItemDescription>{stat.label}</ItemDescription>
                  </ItemContent>
                </Item>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {values.map((value) => (
            <Card key={value.title} size="sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <value.icon /> {value.title}
                </CardTitle>
                <CardDescription>{value.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>What you can do on Plunt</CardTitle>
            <CardDescription>
              Everything you need to stay part of the community, whether you are
              planning a game or looking for one.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ItemGroup>
              {features.map((feature) => (
                <Item key={feature.title} variant="outline">
                  <ItemMedia variant="icon">
                    <feature.icon />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>{feature.title}</ItemTitle>
                    <ItemDescription>{feature.description}</ItemDescription>
                  </ItemContent>
                </Item>
              ))}
            </ItemGroup>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Join the conversation</CardTitle>
            <CardDescription>
              Create an account to share your next adventure, or sign in if you
              are already part of Plunt.
            </CardDescription>
          </CardHeader>
          <CardFooter className="flex-wrap gap-2">
            <Button render={<Link to="/join" />} nativeButton={false}>
              Join Plunt
            </Button>
            <Button
              variant="outline"
              render={<Link to="/login" />}
              nativeButton={false}
            >
              Sign in
            </Button>
            <Button
              variant="ghost"
              render={<a href="mailto:hello@plunt.app" />}
              nativeButton={false}
            >
              <MailIcon /> hello@plunt.app
            </Button>
          </CardFooter>
        </Card>
      </main>

      <footer className="flex justify-center px-4 pb-6">
        <CardDescription>© 2026 Plunt. All rights reserved.</CardDescription>
      </footer>
    </div>
  )
}
