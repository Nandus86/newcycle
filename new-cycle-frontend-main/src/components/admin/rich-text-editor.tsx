"use client";

import * as React from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import "@/styles/rich-text-editor.css";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import { cn } from "@/lib/utils";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Link as LinkIcon,
  Image as ImageIcon,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Heading4,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { MediaSelector } from "@/components/admin/media-selector";
import type { Media } from "@/types/media";

interface RichTextEditorProps
  extends Omit<React.ComponentProps<"div">, "onChange"> {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  wrapperClassName?: string;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Digite aqui...",
  disabled = false,
  wrapperClassName = "prose-content",
  className,
  ...props
}: RichTextEditorProps) {
  const [linkUrl, setLinkUrl] = React.useState("");
  const [mediaSelectorOpen, setMediaSelectorOpen] = React.useState(false);

  // Helper para envolver conteúdo em div com classe
  const wrapContent = React.useCallback(
    (html: string): string => {
      if (!html) return "";
      const trimmed = html.trim();
      if (trimmed === "") return "";
      return `<div class="${wrapperClassName}">${html}</div>`;
    },
    [wrapperClassName],
  );

  const unwrapContent = React.useCallback(
    (html: string): string => {
      if (!html || html.trim() === "") return "";

      const legacyClasses = ["rich-text-content", wrapperClassName];
      const classGroup = legacyClasses
        .filter(Boolean)
        .map((cls) => cls.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
        .join("|");
      const wrapperRegex = new RegExp(
        `^<div class="(?:${classGroup})">(.*)</div>$`,
        "s",
      );

      const match = html.match(wrapperRegex);

      return match ? match[1] : html;
    },
    [wrapperClassName],
  );

  // Ref para sempre ter a versão mais recente do onChange
  const onChangeRef = React.useRef(onChange);
  React.useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  // Ref para sempre ter a versão mais recente do wrapContent
  const wrapContentRef = React.useRef(wrapContent);
  React.useEffect(() => {
    wrapContentRef.current = wrapContent;
  }, [wrapContent]);

  // Flag para aplicar wrapper apenas uma vez no mount se necessário
  const hasAppliedWrapperRef = React.useRef(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [2, 3, 4],
        },
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-primary underline",
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class: "max-w-full h-auto rounded-lg",
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
      Underline,
    ],
    content: unwrapContent(value),
    editable: !disabled,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      const wrapped = wrapContentRef.current(html);
      onChangeRef.current(wrapped);
    },
  });

  React.useEffect(() => {
    if (editor) {
      const unwrappedValue = unwrapContent(value);
      const currentContent = editor.getHTML();

      if (unwrappedValue !== currentContent) {
        editor.commands.setContent(unwrappedValue);
      }
    }
  }, [value, editor, unwrapContent]);

  // Força wrap em conteúdo antigo que não tem wrapper (apenas uma vez no mount)
  React.useEffect(() => {
    if (
      !hasAppliedWrapperRef.current &&
      value &&
      !value.includes(`class="${wrapperClassName}"`) &&
      !value.includes(`class="rich-text-content"`)
    ) {
      const wrapped = wrapContent(value);
      if (wrapped !== value && wrapped !== "") {
        hasAppliedWrapperRef.current = true;
        onChange(wrapped);
      }
    }
  }, []); // Executa apenas no mount

  if (!editor) {
    return null;
  }

  const addLink = () => {
    if (linkUrl) {
      editor
        .chain()
        .focus()
        .extendMarkRange("link")
        .setLink({ href: linkUrl })
        .run();
      setLinkUrl("");
    }
  };

  const handleImageSelect = (medias: Media[]) => {
    if (medias.length > 0) {
      const media = medias[0];
      editor
        .chain()
        .focus()
        .setImage({
          src: media.url,
          alt: media.altText || media.filename,
        })
        .run();
    }
  };

  return (
    <div
      className={cn(
        "border-input rounded-md border bg-transparent transition-[color,box-shadow] outline-none",
        "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive aria-invalid:ring-[3px]",
        "min-h-64 resize-y overflow-auto",
        className,
      )}
      {...props}
    >
      {/* Toolbar */}
      <div className="bg-muted/50 flex flex-wrap items-center gap-1 border-b p-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
          className={
            editor.isActive("heading", { level: 2 }) ? "bg-accent" : ""
          }
          disabled={disabled}
        >
          <Heading2 className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 3 }).run()
          }
          className={
            editor.isActive("heading", { level: 3 }) ? "bg-accent" : ""
          }
          disabled={disabled}
        >
          <Heading3 className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 4 }).run()
          }
          className={
            editor.isActive("heading", { level: 4 }) ? "bg-accent" : ""
          }
          disabled={disabled}
        >
          <Heading4 className="h-4 w-4" />
        </Button>

        <div className="bg-border mx-2 h-6 w-px" />

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={editor.isActive("bold") ? "bg-accent" : ""}
          disabled={disabled}
        >
          <Bold className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={editor.isActive("italic") ? "bg-accent" : ""}
          disabled={disabled}
        >
          <Italic className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={editor.isActive("underline") ? "bg-accent" : ""}
          disabled={disabled}
        >
          <UnderlineIcon className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleStrike().run()}
          className={editor.isActive("strike") ? "bg-accent" : ""}
          disabled={disabled}
        >
          <Strikethrough className="h-4 w-4" />
        </Button>

        <div className="bg-border mx-2 h-6 w-px" />

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={editor.isActive("bulletList") ? "bg-accent" : ""}
          disabled={disabled}
        >
          <List className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={editor.isActive("orderedList") ? "bg-accent" : ""}
          disabled={disabled}
        >
          <ListOrdered className="h-4 w-4" />
        </Button>

        <div className="bg-border mx-2 h-6 w-px" />

        <Popover>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={editor.isActive("link") ? "bg-accent" : ""}
              disabled={disabled}
            >
              <LinkIcon className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80">
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Adicionar Link</h4>
              <Input
                placeholder="https://exemplo.com"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addLink();
                  }
                }}
              />
              <Button
                type="button"
                onClick={addLink}
                size="sm"
                className="w-full"
              >
                Adicionar
              </Button>
            </div>
          </PopoverContent>
        </Popover>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setMediaSelectorOpen(true)}
          disabled={disabled}
        >
          <ImageIcon className="h-4 w-4" />
        </Button>
      </div>

      {/* Editor Content */}
      <EditorContent
        editor={editor}
        className="prose prose-sm max-w-none p-4 focus:outline-none"
      />

      {/* Media Selector */}
      <MediaSelector
        open={mediaSelectorOpen}
        onOpenChange={setMediaSelectorOpen}
        onSelect={handleImageSelect}
        mode="single"
        acceptedTypes={["IMAGE"]}
      />
    </div>
  );
}
