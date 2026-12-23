import { appUi } from "~/lib/ui"
import AccountControl from "./AccountControl"
import ContactInfo from "./ContactInfo"
import PasswordAndSecurity from "./PasswordAndSecurity"

export default function SecuritySettings() {
  return (
    <div className={appUi("settingsPanel")}>
      <ContactInfo />
      <PasswordAndSecurity />
      <AccountControl />
    </div>
  )
}
