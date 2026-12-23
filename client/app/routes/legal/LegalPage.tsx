import {
  ArrowLeftIcon,
  CalendarDaysIcon,
  CheckIcon,
  FileTextIcon,
  InfoIcon,
  ListIcon,
  MailIcon,
  ScaleIcon,
  ShieldCheckIcon,
} from "lucide-react"
import { Link, useLocation } from "react-router"

import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert"
import { Badge } from "~/components/ui/badge"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "~/components/ui/breadcrumb"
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

export type LegalSection = {
  id: string
  title: string
  paragraphs?: string[]
  bullets?: string[]
}

type LegalPageProps = {
  title: string
  description: string
  lastUpdated: string
  sections: LegalSection[]
  contactEmail: string
}

export default function LegalPage({
  title,
  description,
  lastUpdated,
  sections,
  contactEmail,
}: LegalPageProps) {
  const { pathname } = useLocation()
  const isTerms = pathname === "/terms"
  const alternatePage = isTerms
    ? { to: "/privacy", label: "Privacy Policy" }
    : { to: "/terms", label: "Terms of Service" }

  return (
    <div className="flex min-h-screen flex-col bg-muted/30">
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Button
            variant="ghost"
            className="px-2"
            render={<Link to="/" />}
            aria-label="Plunt home"
          >
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-xs font-semibold text-primary-foreground">
              T
            </span>
            Plunt
          </Button>

          <div>
            <Button
              variant={isTerms ? "secondary" : "ghost"}
              size="sm"
              render={<Link to="/terms" />}
              aria-current={isTerms ? "page" : undefined}
            >
              Terms
            </Button>
            <Button
              variant={!isTerms ? "secondary" : "ghost"}
              size="sm"
              render={<Link to="/privacy" />}
              aria-current={!isTerms ? "page" : undefined}
            >
              Privacy
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
        <Card>
          <CardHeader>
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink render={<Link to="/" />}>Home</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{title}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">
                <ScaleIcon /> Legal
              </Badge>
              <Badge variant="outline">
                <CalendarDaysIcon /> Last updated {lastUpdated}
              </Badge>
            </div>

            <CardTitle
              role="heading"
              aria-level={1}
              className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              {title}
            </CardTitle>
            <CardDescription className="max-w-3xl text-base leading-7">
              {description}
            </CardDescription>
          </CardHeader>
          <CardFooter className="flex-wrap gap-2">
            <Link to="/">
              <Button variant="outline">
                <ArrowLeftIcon /> Back to home
              </Button>
            </Link>
            <a href={`mailto:${contactEmail}`}>
              <Button>
                <MailIcon /> Contact us
              </Button>
            </a>
          </CardFooter>
        </Card>

        <div className="grid items-start gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
          <aside className="order-2 flex flex-col gap-4 lg:sticky lg:top-20 lg:order-1">
            <Card size="sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ListIcon /> On this page
                </CardTitle>
                <CardDescription>{sections.length} sections</CardDescription>
              </CardHeader>
              <CardContent>
                <ItemGroup>
                  {sections.map((section) => (
                    <Item
                      key={section.id}
                      render={<a href={`#${section.id}`} />}
                      variant="muted"
                      size="xs"
                    >
                      <ItemContent>
                        <ItemTitle className="line-clamp-none text-muted-foreground hover:text-primary">
                          {section.title}
                        </ItemTitle>
                      </ItemContent>
                    </Item>
                  ))}
                </ItemGroup>
              </CardContent>
            </Card>

            <Card size="sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheckIcon /> Need help?
                </CardTitle>
                <CardDescription>
                  Questions about this document? Our team can help.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <a href={`mailto:${contactEmail}`}>
                  <Button variant="outline" className="w-full">
                    <MailIcon /> {contactEmail}
                  </Button>
                </a>
              </CardContent>
            </Card>
          </aside>

          <div className="order-1 flex min-w-0 flex-col gap-4 lg:order-2">
            <Alert>
              <InfoIcon />
              <AlertTitle>Demo document</AlertTitle>
              <AlertDescription>
                This page uses mock content for demonstration purposes and is
                not legal advice.
              </AlertDescription>
            </Alert>

            {sections.map((section) => (
              <Card key={section.id} id={section.id} className="scroll-mt-24">
                <CardHeader>
                  <CardTitle role="heading" aria-level={2}>
                    {section.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  {section.paragraphs?.map((paragraph) => (
                    <CardDescription
                      key={paragraph}
                      className="leading-6 text-foreground/80"
                    >
                      {paragraph}
                    </CardDescription>
                  ))}

                  {section.bullets && (
                    <ItemGroup>
                      {section.bullets.map((bullet) => (
                        <Item key={bullet} variant="muted" size="sm">
                          <ItemMedia variant="icon">
                            <CheckIcon />
                          </ItemMedia>
                          <ItemContent>
                            <ItemDescription className="line-clamp-none text-foreground/80">
                              {bullet}
                            </ItemDescription>
                          </ItemContent>
                        </Item>
                      ))}
                    </ItemGroup>
                  )}
                </CardContent>
              </Card>
            ))}

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileTextIcon /> Still have questions?
                </CardTitle>
                <CardDescription>
                  If you need clarification about this document, contact our
                  team or review the other legal document.
                </CardDescription>
              </CardHeader>
              <CardFooter className="flex-wrap gap-2">
                <a href={`mailto:${contactEmail}`}>
                  <Button>
                    <MailIcon /> Email us
                  </Button>
                </a>
                <Link to={alternatePage.to}>
                  <Button variant="outline">{alternatePage.label}</Button>
                </Link>
              </CardFooter>
            </Card>

            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <CardDescription>
                © 2026 Plunt. All rights reserved.
              </CardDescription>
              <Badge variant="outline">Mock data</Badge>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
