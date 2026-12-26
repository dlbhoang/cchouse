import { Editor } from "@tinymce/tinymce-react";
import { useEffect, useRef, useState } from "react";
import { ETableName } from "@/lib/core/enum";
import { fileServices } from "@/services/api/services/fileServices";

if (typeof window !== "undefined") {
  require("tinymce/tinymce");
  require("tinymce/themes/silver");
  require("tinymce/plugins/advlist");
  require("tinymce/plugins/autolink");
  require("tinymce/plugins/lists");
  require("tinymce/plugins/link");
  require("tinymce/plugins/image");
  require("tinymce/plugins/charmap");
  require("tinymce/plugins/preview");
  require("tinymce/plugins/anchor");
  require("tinymce/plugins/searchreplace");
  require("tinymce/plugins/visualblocks");
  require("tinymce/plugins/code");
  require("tinymce/plugins/fullscreen");
  require("tinymce/plugins/insertdatetime");
  require("tinymce/plugins/table");
  require("tinymce/plugins/code");
  require("tinymce/plugins/help");
  require("tinymce/plugins/wordcount");
}

const TinyEditor = ({
  value,
  onChange,
  height = 500,
  toolbar,
  icons,
  statusbar = true,
  tableName = ETableName.News,
}: {
  height?: number;
  toolbar?: string;
  icons?: Record<string, string>;
  statusbar?: boolean;
  tableName?: ETableName;
  value?: string;
  onChange?: (value: string) => void;
}) => {
  const editorRef = useRef<any>(null);
  const [isEditorReady, setIsEditorReady] = useState(false);

  const handleEditorChange = (content: string) => {
    onChange?.(content);
  };

  useEffect(() => {
    if (!isEditorReady || !editorRef.current) return;

    const nextValue = value ?? "";
    const currentValue = editorRef.current.getContent() ?? "";

    if (currentValue !== nextValue) {
      editorRef.current.setContent(nextValue);
    }
  }, [isEditorReady, value]);

  const options = {
    base_url: "/assets/libs/tinymce",
    suffix: ".min",
    height,
    statusbar,
    setup: (editor: any) => {
      Object.entries(icons ?? {}).forEach(([name, svg]) => editor.ui.registry.addIcon(name, svg));
    },
    menubar: false,
    plugins: [
      "advlist",
      "autolink",
      "lists",
      "link",
      "image",
      "anchor",
      "searchreplace",
      "visualblocks",
      "fullscreen",
      "insertdatetime",
      // Không bật "media": XSS GHSA-mf2p-h6hf-fcwm, bản vá 7.9.4 không có trên npm.
      "table",
      "help",
    ],
    toolbar: toolbar ??
      "undo redo | formatselect | " +
      "bold italic backcolor | alignleft aligncenter " +
      "alignright alignjustify | bullist numlist table | " +
      "link image removeformat | preview help",
    link_assume_external_targets: true,
    link_default_protocol: "https",
    content_style:
      "body { font-family:Roboto,Arial,sans-serif; font-size:14px }",

    file_picker_types: "file image",
    file_picker_callback: (cb: any) => {
      const input = document.createElement("input");
      input.setAttribute("type", "file");
      input.setAttribute("accept", "image/*");

      input.addEventListener("change", async (e: Event) => {
        if (e.target && editorRef?.current) {
          const file = (e.target as HTMLInputElement).files?.[0];

          if (file) {
            const isValid = fileServices.validateFileUpload({
              ...file,
              uid: file.name,
              name: file.name,
              size: file.size,
              type: file.type,
            });
            if (isValid) {
              const result = await fileServices.uploadOriginImages(
                [file],
                tableName,
                false,
                false
              );
              cb(result.toString(), { title: file.name });
            }
          }
        }
      });

      input.click();
    },
  };

  return (
    <Editor
      onInit={(evt, editor) => {
        editorRef.current = editor;
        setIsEditorReady(true);
        try {
          const next = value ?? "";
          if (next) editor.setContent(next);
        } catch (_e) {
          // ignore
        }
      }}
      initialValue={""}
      init={options}
      onEditorChange={handleEditorChange}
    />
  );
};

export default TinyEditor;
