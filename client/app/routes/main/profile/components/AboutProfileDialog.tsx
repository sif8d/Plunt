import { CalendarIcon, MapPinIcon, User2Icon } from "lucide-react"
import type React from "react"

import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "~/components/ui/item"
import { useDialog } from "~/hooks/use-dialog"
import { countries } from "~/lib/countries"

type AboutProfileDialogProps = {
  children: React.ReactNode
  username: string
  avatar: string
  createdAt: string
  country: string
  formerUsernamesCount: number
}

export default function AboutProfileDialog({
  children,
  username,
  avatar,
  createdAt,
  country,
  formerUsernamesCount,
}: AboutProfileDialogProps) {
  const dialog = useDialog("aboutProfile")
  const createdOn = createdAt
    ? new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      }).format(new Date(createdAt))
    : "Hidden"
  const countryName = country
    ? countries.find(
        option => option.iso.toUpperCase() === country.trim().toUpperCase()
      )?.name ?? country
    : "Hidden"

  return (
    <Dialog open={dialog.isOpen} onOpenChange={dialog.setOpen}>
      <DialogTrigger>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>About this account</DialogTitle>
        </DialogHeader>

        <div className="flex w-full flex-col items-center justify-center gap-2">
          <Avatar className="size-20">
            <AvatarImage src={avatar} />
            <AvatarFallback>
              <User2Icon className="text-muted-foreground" />
            </AvatarFallback>
          </Avatar>

          <DialogTitle>{username}</DialogTitle>

          <Item className="px-0" variant="default">
            <CalendarIcon className="text-muted-foreground" />
            <ItemContent className="flex flex-row items-center justify-between">
              <ItemTitle>Account created on</ItemTitle>
              <ItemDescription>{createdOn}</ItemDescription>
            </ItemContent>
          </Item>

          <Item className="px-0" variant="default">
            <MapPinIcon className="text-muted-foreground" />
            <ItemContent className="flex flex-row items-center justify-between">
              <ItemTitle>Account based on</ItemTitle>
              <ItemDescription>{countryName}</ItemDescription>
            </ItemContent>
          </Item>

          <Item className="px-0 pb-0" variant="default">
            <User2Icon className="text-muted-foreground" />
            <ItemContent className="flex flex-row items-center justify-between">
              <ItemTitle>Former usernames</ItemTitle>
              <ItemDescription>{formerUsernamesCount}</ItemDescription>
            </ItemContent>
          </Item>
        </div>
      </DialogContent>
    </Dialog>
  )
}
