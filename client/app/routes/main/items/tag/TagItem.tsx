import { HashIcon } from "lucide-react"
import { Link } from "react-router"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "~/components/ui/item"

export default function TagItem({
  id,
  name,
  postCount,
}: {
  id?: string
  name: string
  postCount: number
}) {
  return (
    <Item
      key={id ?? name}
      variant="outline"
      size="default"
      render={
        <Link to={`/tags?name=${encodeURIComponent(name)}`}>
          <ItemMedia>
            <HashIcon size={20} />
          </ItemMedia>
          <ItemContent className="flex flex-row items-center gap-2">
            <ItemTitle>{name}</ItemTitle>·
            <ItemDescription>
              {postCount.toLocaleString()} {postCount === 1 ? "Post" : "Posts"}
            </ItemDescription>
          </ItemContent>
        </Link>
      }
    />
  )
}
