import { User2Icon } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar"
import { Button } from "~/components/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "~/components/ui/item"
import { Spinner } from "~/components/ui/spinner"

type User3ItemProps = {
  id?: string
  username: string
  avatar: string
  actionLabel?: string
  onAction?: () => void
  disabled?: boolean
}

export default function User3Item({
  username,
  avatar,
  actionLabel = "Remove",
  onAction,
  disabled,
}: User3ItemProps) {
  return (
    <Item variant="outline">
      <ItemMedia>
        <Avatar>
          <AvatarImage src={avatar} alt={username} />
          <AvatarFallback>
            <User2Icon size={18} />
          </AvatarFallback>
        </Avatar>
      </ItemMedia>
      <ItemContent className="gap-1">
        <ItemTitle>{username}</ItemTitle>
        <ItemDescription>@{username}</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button
          variant="outline"
          size="sm"
          disabled={disabled || !onAction}
          onClick={onAction}
        >
          {disabled ? <Spinner /> : null}
          {actionLabel}
        </Button>
      </ItemActions>
    </Item>
  )
}
