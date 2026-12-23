import Link from "@tiptap/extension-link"
import { Placeholder } from "@tiptap/extensions"
import { EditorContent, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import type { DescriptionEditorProps } from "~/types"

const SafeLink = Link.extend({ inclusive: false })

export function DescriptionEditor({
  id,
  value,
  onChange,
}: DescriptionEditorProps) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: false,
        blockquote: false,
        codeBlock: false,
        code: false,
        bold: false,
        italic: false,
        strike: false,
        underline: false,
        bulletList: false,
        orderedList: false,
        listItem: false,
        horizontalRule: false,
        link: false,
      }),
      SafeLink.configure({
        autolink: true,
        linkOnPaste: true,
        openOnClick: false,
        protocols: ["http", "https"],
        shouldAutoLink: (url) => /^https?:\/\//i.test(url),
        HTMLAttributes: {
          rel: "noopener noreferrer nofollow",
          target: "_blank",
        },
      }),
      Placeholder.configure({ placeholder: "What's on your mind?" }),
    ],
    content: value ? `<p >${value}</p>` : "",
    editorProps: {
      attributes: {
        ...(id ? { id } : {}),
        "data-slot": "input-group-control",
        class: [
          "scrollbar-thin scrollbar-thumb-border",
          "block w-full min-w-0 max-h-60 overflow-y-auto p-3 text-sm outline-none",
          "whitespace-pre-wrap break-words [overflow-wrap:anywhere]",
          "[&_p]:m-0",
          "[&_a]:cursor-pointer [&_a]:text-primary [&_a]:underline [&_a]:font-semibold",
          "[&_p.is-editor-empty:first-child]:before:pointer-events-none",
          "[&_p.is-editor-empty:first-child]:before:float-left",
          "[&_p.is-editor-empty:first-child]:before:h-0",
          "[&_p.is-editor-empty:first-child]:before:text-muted-foreground",
          "[&_p.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]",
        ].join(" "),
      },
      handleClick: (_view, _pos, event) => {
        const anchor = (event.target as HTMLElement).closest("a")
        const href = anchor?.getAttribute("href")
        if (!href) return false
        window.open(href, "_blank", "noopener,noreferrer")
        return true
      },
    },
    onUpdate: ({ editor }) =>
      onChange(editor.getText({ blockSeparator: "\n" })),
  })

  return <EditorContent editor={editor} className="w-full min-w-0 flex-1" />
}
