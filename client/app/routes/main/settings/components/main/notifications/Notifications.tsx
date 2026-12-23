import { appUi } from "~/lib/ui"
import Follows from "./Follows"
import GeneralNotifications from "./GeneralNotifications"
import YourContent from "./YourContent"

export default function Notifications() {
  return (
    <div className={appUi("settingsPanel")}>
      <GeneralNotifications />
      <YourContent />
      <Follows />
    </div>
  )
}
