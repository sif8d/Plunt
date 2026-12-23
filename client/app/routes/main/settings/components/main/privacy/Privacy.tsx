import { appUi } from "~/lib/ui"
import AccountStatus from "./AccountStatus"
import MuteAndBlock from "./MuteAndBlock"
import PrivateAccount from "./PrivateAccount"
import YourActivities from "./YourActivities"
import YourInformation from "./YourInformation"

export default function Privacy() {
  return (
    <div className={appUi("settingsPanel")}>
      <PrivateAccount />
      <MuteAndBlock />
      <YourInformation />
      <AccountStatus />
      <YourActivities />
    </div>
  )
}
