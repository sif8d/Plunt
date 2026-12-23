import { useState } from "react"

import { ListSortAscendingIcon } from "lucide-react"
import { Button } from "../../../../components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "../../../../components/ui/dropdown-menu"

const items = [
  {
    value: "date_created",
    label: "Date created",
  },
  {
    value: "name",
    label: "Name",
  },
  {
    value: "size",
    label: "Size",
  },
  {
    value: "oldest",
    label: "Oldest",
  },
  {
    value: "newest",
    label: "Newest",
  },
]

export default function FilterDropdownMenu() {
  const [position, setPosition] = useState<
    "date_created" | "name" | "size" | "oldest" | "newest"
  >("date_created")

  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button variant="ghost" className="text-muted-foreground" size="icon">
          <ListSortAscendingIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-32">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Sort by</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={position} onValueChange={setPosition}>
            {items.map((item) => (
              <DropdownMenuRadioItem key={item.value} value={item.value}>
                {item.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
