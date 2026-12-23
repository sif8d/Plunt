import { SearchIcon } from "lucide-react"
import { useState } from "react"

import { Button } from "~/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "~/components/ui/input-group"
import { Spinner } from "~/components/ui/spinner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs"
import { routeParamConfigs, useRouteParam } from "~/lib/route-params"
import { appUi } from "~/lib/ui"
import type { ExploreViewItem } from "~/types"
import ScrollContent from "./ScrollContent"

const config = routeParamConfigs["/explore"]

const tabcontentItems: ExploreViewItem[] = [
  {
    value: "posts",
    content: "grid",
  },
  {
    value: "tags",
    content: "flex",
  },
  {
    value: "users",
    content: "flex",
  },
]

export default function Explore() {
  const { value, setParamValue } = useRouteParam(config)
  const [search, setSearch] = useState("")
  const [query, setQuery] = useState("")
  const [searchRequest, setSearchRequest] = useState(0)
  const [isSearching, setIsSearching] = useState(false)

  function handleValueChange(nextValue: string | null) {
    if (nextValue) {
      setParamValue(nextValue)
    }
  }

  function handleSearch() {
    const nextQuery = search.trim()

    if (!nextQuery) {
      return
    }

    setQuery(nextQuery)
    setSearchRequest(current => current + 1)
    setIsSearching(true)
  }

  return (
    <Tabs
      value={value}
      onValueChange={handleValueChange}
      className={appUi(
        "pageWithHeader",
        "flex flex-col items-center justify-start gap-4"
      )}
    >
      <div className={appUi("pageHeader", "flex-col items-stretch")}>
        <form
          className="flex flex-row items-center gap-2 pt-1"
          onSubmit={event => {
            event.preventDefault()
            handleSearch()
          }}
        >
          <InputGroup className="w-full">
            <InputGroupInput
              placeholder="Search..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
          </InputGroup>
          <Button
            type="submit"
            disabled={!search.trim() || isSearching}
            size="icon"
            aria-label="Search"
          >
            {isSearching ? <Spinner /> : <SearchIcon />}
          </Button>
        </form>
        <div className="flex w-full flex-row items-center justify-between gap-2">
          <TabsList variant="line" className="h-auto max-w-full flex-wrap p-0">
            {config.options.map(option => (
              <TabsTrigger
                key={option.value}
                className="px-3"
                value={option.value}
              >
                {option.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
      </div>
      <div className="w-full py-6 sm:py-10">
        {tabcontentItems.map(item => (
          <TabsContent key={item.value} value={item.value}>
            <ScrollContent
              key={`${item.value}-${query}-${searchRequest}`}
              value={item.value}
              content={item.content}
              query={query}
              onSearchingChange={setIsSearching}
            />
          </TabsContent>
        ))}
      </div>
    </Tabs>
  )
}
