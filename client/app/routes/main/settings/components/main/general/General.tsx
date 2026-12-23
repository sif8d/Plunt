import { appUi } from "~/lib/ui"
import Appearance from "./Appearance"
import Language from "./Langauge"

export default function General() {
  return (
    <div className={appUi("settingsPanel")}>
      <Appearance />
      <Language />
    </div>
  )
}
