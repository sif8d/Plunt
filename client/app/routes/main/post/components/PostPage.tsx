import { Link, useSearchParams } from "react-router"

import { Card, CardDescription } from "~/components/ui/card"
import { appUi } from "~/lib/ui"
import Post from "../../items/post/initial-post/Post"

export default function PostPage() {
  const [searchParams] = useSearchParams()
  const postId = searchParams.get("postId")

  return (
    <div className="flex w-full flex-col p-2">
      <div className={appUi("page", "flex flex-col items-center gap-2")}>
        {postId ? (
          <Post postId={postId} />
        ) : (
          <Card className="w-full bg-transparent p-6 ring-0">
            <CardDescription>
              No post selected. <Link to="/" className="underline">Back to home</Link>
            </CardDescription>
          </Card>
        )}
      </div>
    </div>
  )
}
