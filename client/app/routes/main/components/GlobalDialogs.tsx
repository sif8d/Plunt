import { useDialog } from "~/hooks/use-dialog"
import { useAppDispatch, useAppSelector } from "~/store/hooks"
import FAQ from "~/routes/main/FaqDialog"
import ReportIssue from "~/routes/main/ReportIssue"
import LogoutDialog from "~/routes/main/sidebar/components/LogoutDialog"
import { CreatePostDialog } from "~/routes/main/sidebar/components/create/CreatePost"
import DeletePostDialog from "~/routes/main/items/post/initial-post/DeletePostDialog"
import ReportPostDialog from "~/routes/main/items/post/initial-post/ReportPostDialog"
import DeleteCommentDialog from "~/routes/main/items/post/initial-post/DeleteCommentDialog"
import EditCommentDialog from "~/routes/main/items/post/initial-post/EditCommentDialog"
import BlockUserDialog from "~/routes/main/chat/components/dialogs/BlockUserDialog"
import DeleteChatDialog from "~/routes/main/chat/components/dialogs/DeleteChatDialog"
import DeleteMessageDialog from "~/routes/main/chat/components/dialogs/DeleteMessageDialog"
import MuteUserDialog from "~/routes/main/chat/components/dialogs/MuteUserDialog"
import ReportChatDialog from "~/routes/main/chat/components/dialogs/ReportChatDialog"
import { useDeleteCommentMutation, useUpdateCommentMutation } from "~/api/comments"
import {
  selectSelectedCommentId,
  selectSelectedCommentText,
  selectSelectedId,
} from "~/features/selection/selectors"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError, toastSuccess } from "~/lib/toast"

export default function GlobalDialogs() {
  const dispatch = useAppDispatch()
  const logoutDialog = useDialog("logout")
  const deletePostDialog = useDialog("deletePost")
  const reportPostDialog = useDialog("reportPost")
  const deleteCommentDialog = useDialog("deleteComment")
  const editCommentDialog = useDialog("editComment")
  const deleteChatDialog = useDialog("deleteChat")
  const reportChatDialog = useDialog("reportChat")
  const muteUserDialog = useDialog("muteUser")
  const blockUserDialog = useDialog("blockUser")
  const deleteMessageDialog = useDialog("deleteMessage")

  const selectedPostId = useAppSelector(state =>
    selectSelectedId(state, "post")
  )
  const selectedCommentId = useAppSelector(selectSelectedCommentId)
  const selectedCommentText = useAppSelector(selectSelectedCommentText)
  const [deleteComment] = useDeleteCommentMutation()
  const [updateComment] = useUpdateCommentMutation()

  return (
    <>
      <FAQ />
      <ReportIssue />
      <CreatePostDialog />
      <LogoutDialog
        open={logoutDialog.isOpen}
        onOpenChange={logoutDialog.setOpen}
      />

      <DeletePostDialog
        open={deletePostDialog.isOpen}
        onOpenChange={deletePostDialog.setOpen}
        postId={selectedPostId}
      />
      <ReportPostDialog
        open={reportPostDialog.isOpen}
        onOpenChange={reportPostDialog.setOpen}
        postId={selectedPostId}
      />
      <DeleteCommentDialog
        open={deleteCommentDialog.isOpen}
        onOpenChange={deleteCommentDialog.setOpen}
        onConfirm={() => {
          if (selectedCommentId) {
            void deleteComment(selectedCommentId)
              .unwrap()
              .then(() => toastSuccess({ title: "Comment deleted" }))
              .catch(error =>
                toastError({
                  title: "Could not delete comment",
                  description: getApiErrorMessage(error),
                })
              )
          }
        }}
      />
      <EditCommentDialog
        open={editCommentDialog.isOpen}
        onOpenChange={editCommentDialog.setOpen}
        value={selectedCommentText ?? ""}
        onSave={(text) => {
          if (selectedCommentId && text.trim()) {
            void updateComment({
              commentId: selectedCommentId,
              body: { body: text.trim() },
            })
              .unwrap()
              .then(() => toastSuccess({ title: "Comment updated" }))
              .catch(error =>
                toastError({
                  title: "Could not update comment",
                  description: getApiErrorMessage(error),
                })
              )
          }
        }}
      />

      <DeleteChatDialog
        open={deleteChatDialog.isOpen}
        onOpenChange={deleteChatDialog.setOpen}
      />
      <ReportChatDialog
        open={reportChatDialog.isOpen}
        onOpenChange={reportChatDialog.setOpen}
      />
      <MuteUserDialog
        open={muteUserDialog.isOpen}
        onOpenChange={muteUserDialog.setOpen}
      />
      <BlockUserDialog
        open={blockUserDialog.isOpen}
        onOpenChange={blockUserDialog.setOpen}
      />
      <DeleteMessageDialog
        open={deleteMessageDialog.isOpen}
        onOpenChange={deleteMessageDialog.setOpen}
      />
    </>
  )
}
