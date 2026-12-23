import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/ui/accordion"
import { Button } from "~/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog"
import { useDialog } from "~/hooks/use-dialog"

type FaqEntry = {
  value: string
  question: string
  answer: string
}

const faqEntries: FaqEntry[] = [
  {
    value: "create-post",
    question: "How do I create a post?",
    answer:
      "Open the composer from the sidebar, add text, photos, audio, or a link, then press Post. You can preview everything before publishing.",
  },
  {
    value: "edit-post",
    question: "Can I edit or delete a post after publishing?",
    answer:
      "Yes. Open the post menu and choose Edit or Delete. Only your own posts show these actions, and deleted posts can't be restored.",
  },
  {
    value: "mute-block",
    question: "How do I mute or block someone?",
    answer:
      "Use the menu on their post, chat, or profile. Muting hides their posts and notifications; blocking also stops them from messaging or following you.",
  },
  {
    value: "saved-files",
    question: "Where can I find my saved posts and files?",
    answer:
      "Saved posts are available in Activity > Saved. Files you share appear in your posts and chats.",
  },
  {
    value: "account-details",
    question: "How do I change my email or password?",
    answer:
      "Go to Settings and open the corresponding section. You'll confirm your current details before the new ones are saved.",
  },
  {
    value: "notifications",
    question: "Why didn't I receive a notification?",
    answer:
      "Check your notification preferences in Settings. Muted conversations and hidden activity types won't generate notifications.",
  },
  {
    value: "delete-account",
    question: "How do I delete my account?",
    answer:
      "Open Settings, choose Delete account, and provide a reason and password. Your account stays active for 74 hours while you can cancel the request.",
  },
]

export default function FAQ() {
  const dialog = useDialog("faq")

  return (
    <Dialog open={dialog.isOpen} onOpenChange={dialog.setOpen}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Frequently asked questions</DialogTitle>
          <DialogDescription>
            Quick answers to the questions we hear most often.
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[60vh] scroll-fade scrollbar-thin scrollbar-thumb-border scrollbar-gutter-both overflow-y-auto">
          <Accordion>
            {faqEntries.map((entry) => (
              <AccordionItem key={entry.value} value={entry.value}>
                <AccordionTrigger>{entry.question}</AccordionTrigger>
                <AccordionContent className="px-4">
                  <p>{entry.answer}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        <DialogFooter>
          <DialogClose>
            <Button type="button" variant="outline">
              Close
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
