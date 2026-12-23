import { appUi } from "~/lib/ui"
import MessageControle from "./MessageControls"

export default function Messages() {
  return (
    <div className={appUi("settingsPanel")}>
      <MessageControle />
    </div>
  )
}
