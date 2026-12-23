import { appUi } from "~/lib/ui"
import BrowsingData from "./BrowsingData"
import Storage from "./Storage"

export default function DataControle() {
  return (
    <div className={appUi("settingsPanel")}>
      <Storage />
      <BrowsingData />
    </div>
  )
}
