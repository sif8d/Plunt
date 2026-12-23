import { routeParamConfigs, useRouteParam } from "~/lib/route-params"
import { appUi } from "~/lib/ui"
import type { ActivityViewItem } from "~/types"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../../../components/ui/tabs"
import ScrollContent from "./ScrollContent"

const config = routeParamConfigs["/activity"]

const tabcontentItems: ActivityViewItem[] = [
  {
    value: "likes",
    content: "grid",
  },
  {
    value: "saved",
    content: "grid",
  },
  {
    value: "dislikes",
    content: "grid",
  },
  {
    value: "comments",
    content: "flex",
  },
]

export default function Activity() {
  const { value, setParamValue } = useRouteParam(config)

  function handleValueChange(nextValue: string | null) {
    if (nextValue) {
      setParamValue(nextValue)
    }
  }

  return (
    <Tabs
      value={value}
      onValueChange={handleValueChange}
      className={appUi("pageWithHeader", "flex flex-col")}
    >
      <div className={appUi("pageHeader")}>
        <TabsList variant="line" className="h-auto max-w-full flex-wrap p-0">
          {config.options.map((option) => (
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
      <div className="w-full py-6 sm:py-10">
        {tabcontentItems.map((item) => (
          <TabsContent key={item.value} value={item.value}>
            <ScrollContent value={item.value} content={item.content} />
          </TabsContent>
        ))}
      </div>
    </Tabs>
  )
}
