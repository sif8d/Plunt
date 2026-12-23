import { appUi } from "~/lib/ui"
import PersonalDeaitls from "./PersonalDetalis"
import PersonalInformation from "./PersonalInfo"
import ProfilePicture from "./ProfilePicture"

export default function Profile() {
  return (
    <div className={appUi("settingsPanel")}>
      <ProfilePicture />
      <PersonalInformation />
      <PersonalDeaitls />
    </div>
  )
}
