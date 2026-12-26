"use client";

import { CheckCircle2, ChevronDown, CloudUpload, FileText, Loader2, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { mutate } from "swr";

import { newsEditorIcons } from "@/lib/components/admin/news/form/editor-icons";
import { NotiBase } from "@/lib/components/shared/NotiBase";
import TinyEditor from "@/lib/components/shared/tiny-editor";
import { ETableName } from "@/lib/core/enum";
import documentApi from "@/services/api/document/documentApi";
import type { IDocumentRequest, IDocumentResponse, IDocumentTypeResponse } from "@/services/api/document/IDocument";
import { fileServices } from "@/services/api/services/fileServices";

type Props = {
  model?: IDocumentResponse;
  types: IDocumentTypeResponse[];
  isOpen: boolean;
  onOpenChange: (val: boolean) => void;
};

type FormState = {
  documentTypeId?: number;
  name: string;
  title: string;
  summary: string;
  content: string;
};

type FormErrors = Partial<Record<"documentTypeId" | "name" | "title" | "summary" | "file", string>>;

const emptyState: FormState = { documentTypeId: undefined, name: "", title: "", summary: "", content: "" };
const TITLE_MAX = 150;
const SUMMARY_MAX = 350;
// Khớp RequestSizeLimit của Utils/Upload (10 MiB + 64 KB cho phần multipart).
const FILE_MAX_MB = 10;
const FILE_MAX_BYTES = FILE_MAX_MB * 1024 * 1024;

// Nội dung cũ là chữ thuần: giữ xuống dòng khi đưa vào trình soạn thảo.
const toHtml = (value: string) =>
  /<\w+[^>]*>/.test(value) ? value : value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\n/g, "<br />");
const fileNameOf = (path: unknown) => decodeURIComponent(String(path).split("|")[0].split("?")[0].split("/").pop() ?? "");

const AddEditDocument = ({ types = [], model, isOpen, onOpenChange }: Props) => {
  const [form, setForm] = useState<FormState>(emptyState);
  const [errors, setErrors] = useState<FormErrors>({});
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [docFile, setDocFile] = useState<File | null>(null);
  const [isSubmit, setIsSubmit] = useState(false);

  const [removed, setRemoved] = useState({ pdf: false, doc: false });
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setForm({
      documentTypeId: model?.DocumentTypeId,
      name: model?.Name ?? "",
      title: model?.Title ?? "",
      summary: model?.Summary ?? model?.Note ?? "",
      content: toHtml(model?.Content ?? ""),
    });
    setErrors({});
    setPdfFile(null);
    setDocFile(null);
    setRemoved({ pdf: false, doc: false });
  }, [isOpen, model]);

  if (!isOpen) return null;

  const savedPdf = removed.pdf ? undefined : model?.PdfFile;
  const savedDoc = removed.doc ? undefined : model?.DocFile;

  // Mỗi văn bản giữ một tệp PDF và một tệp Word, nên tệp mới thay tệp cùng loại.
  const addFiles = (list: FileList | null) => {
    Array.from(list ?? []).forEach((file) => {
      const isPdf = /\.pdf$/i.test(file.name);
      const isImage = /\.(png|jpe?g|gif|webp)$/i.test(file.name) || file.type.startsWith("image/");
      if (!isPdf && !/\.docx?$/i.test(file.name) && !isImage) return NotiBase("error", "Chỉ hỗ trợ PDF, DOC, DOCX, PNG, JPG");
      if (file.size > FILE_MAX_BYTES) return NotiBase("error", `Tệp tối đa ${FILE_MAX_MB}MB`);
      (isPdf ? setPdfFile : setDocFile)(file);
      setErrors((prev) => ({ ...prev, file: undefined }));
    });
  };

  const files = [
    { kind: "pdf" as const, file: pdfFile, saved: savedPdf, clear: setPdfFile },
    { kind: "doc" as const, file: docFile, saved: savedDoc, clear: setDocFile },
  ].filter((item) => item.file || item.saved);

  const validate = () => {
    const nextErrors: FormErrors = {};
    if (!form.documentTypeId) nextErrors.documentTypeId = "Vui lòng chọn loại văn bản";
    if (!form.name.trim()) nextErrors.name = "Vui lòng nhập tên văn bản";
    if (!form.title.trim()) nextErrors.title = "Vui lòng nhập tiêu đề";
    if (!form.summary.trim()) nextErrors.summary = "Vui lòng nhập tóm tắt";
    if (!files.length) nextErrors.file = "Vui lòng chọn tệp";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleClose = () => onOpenChange(false);

  const onSubmit = async () => {
    if (!validate() || !form.documentTypeId) return;
    const documentTypeId = form.documentTypeId;
    try {
      setIsSubmit(true);
      const item: IDocumentRequest = {
        DocumentTypeId: documentTypeId,
        Name: form.name.trim(),
        Note: form.summary.trim(),
        Title: form.title.trim(),
        Summary: form.summary.trim(),
        Content: form.content.trim(),
      };

      if (pdfFile) {
        const [path] = await fileServices.uploadRawFiles([pdfFile], "Document");
        item.PdfFile = path;
      } else if (savedPdf) {
        item.PdfFile = savedPdf;
      }

      if (docFile) {
        const [path] = await fileServices.uploadRawFiles([docFile], "Document");
        item.DocFile = path;
      } else if (savedDoc) {
        item.DocFile = savedDoc;
      }

      if (model?.Id) await documentApi.update({ ...item, Id: model.Id });
      else await documentApi.add(item);

      handleClose();
    } catch (error) {
      // Lỗi API đã được interceptor báo; chỉ báo lỗi phía client (vd. upload trả thiếu tệp).
      if (error instanceof Error) NotiBase("error", error.message);
    } finally {
      mutate(documentApi.mutateKey);
      setIsSubmit(false);
    }
  };

  return (
    <div className="add-edit-overlay" role="presentation" onClick={handleClose}>
      <div className="add-edit-modal" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
        <div className="add-edit-header">
          <h3>{model?.Id ? "Chỉnh sửa văn bản" : "Thêm văn bản"}</h3>
          <button type="button" className="add-edit-icon-btn" aria-label="Đóng" onClick={handleClose}>
            <X size={18} />
          </button>
        </div>

        <div className="add-edit-body">
          <div className="add-edit-grid">
            <div className="add-edit-field">
              <label htmlFor="document-type">
                Loại văn bản <span className="required">*</span>
              </label>
              <div className={`add-edit-select-wrap ${errors.documentTypeId ? "has-error" : ""}`}>
                <select
                  id="document-type"
                  value={form.documentTypeId ?? ""}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, documentTypeId: event.target.value ? Number(event.target.value) : undefined }))
                  }
                >
                  <option value="">Chọn</option>
                  {types.map((type) => (
                    <option key={type.Id} value={type.Id ?? 0}>
                      {type.Name}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} />
              </div>
              {errors.documentTypeId && <p className="error-text">{errors.documentTypeId}</p>}
            </div>

            <div className="add-edit-field">
              <label htmlFor="document-name">
                Tên văn bản <span className="required">*</span>
              </label>
              <input
                id="document-name"
                value={form.name}
                placeholder="Nhập tên văn bản"
                onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                className={errors.name ? "has-error" : ""}
              />
              {errors.name && <p className="error-text">{errors.name}</p>}
            </div>

            <div className="add-edit-field add-edit-field-full">
              <label htmlFor="document-title">
                Tiêu đề <span className="required">*</span>
              </label>
              <textarea
                id="document-title"
                value={form.title}
                onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
                className={errors.title ? "has-error" : ""}
                maxLength={TITLE_MAX}
                rows={2}
              />
              <span className="counter">{form.title.length}/{TITLE_MAX} kí tự</span>
              {errors.title && <p className="error-text">{errors.title}</p>}
            </div>

            <div className="add-edit-field add-edit-field-full">
              <label htmlFor="document-summary">
                Tóm tắt <span className="required">*</span>
              </label>
              <textarea
                id="document-summary"
                value={form.summary}
                onChange={(event) => setForm((prev) => ({ ...prev, summary: event.target.value }))}
                className={errors.summary ? "has-error" : ""}
                rows={2}
                maxLength={SUMMARY_MAX}
              />
              <span className="counter">{form.summary.length}/{SUMMARY_MAX} kí tự</span>
              {errors.summary && <p className="error-text">{errors.summary}</p>}
            </div>

            <div className="add-edit-field-full" aria-label="Nội dung chi tiết">
              <TinyEditor
                statusbar={false}
                icons={newsEditorIcons}
                tableName={ETableName.Document}
                height={220}
                toolbar="bold italic underline strikethrough | alignleft aligncenter alignright | link | bullist numlist blockquote | image"
                value={form.content}
                onChange={(content: string) => setForm((prev) => ({ ...prev, content }))}
              />
            </div>

            <div className="add-edit-field add-edit-field-full">
              <label htmlFor="document-file">
                Chọn tệp <span className="required">*</span>
              </label>
              <input
                id="document-file"
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.gif,.webp,image/*"
                className="hidden-input"
                onChange={(event) => {
                  addFiles(event.target.files);
                  event.target.value = "";
                }}
              />
              <button
                type="button"
                className={`add-edit-drop ${errors.file ? "has-error" : ""}`}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  addFiles(event.dataTransfer.files);
                }}
              >
                <span className="drop-icon"><CloudUpload size={18} /></span>
                <span><b>Nhấp để tải lên</b> hoặc kéo thả vào đây</span>
                <small>DOC, DOCX, PDF, PNG, JPG (tối đa {FILE_MAX_MB}MB)</small>
              </button>
              {errors.file && <p className="error-text">{errors.file}</p>}
            </div>

            {files.map(({ kind, file, saved, clear }) => (
              <div key={kind} className="add-edit-file add-edit-field-full">
                <FileText size={24} color={kind === "pdf" ? "#dc2626" : "#2563eb"} />
                <div className="file-info">
                  <strong>{file?.name ?? fileNameOf(saved)}</strong>
                  <span>
                    {file && `${Math.ceil(file.size / 1024)} KB · `}
                    {isSubmit && file ? (
                      <><Loader2 size={12} className="spin" /> Đang tải lên...</>
                    ) : file ? (
                      "Chờ lưu"
                    ) : (
                      <><CheckCircle2 size={12} color="#16a34a" /> Hoàn tất</>
                    )}
                  </span>
                </div>
                <button
                  type="button"
                  className="add-edit-icon-btn file-remove"
                  aria-label="Xóa tệp"
                  disabled={isSubmit}
                  onClick={() => (file ? clear(null) : setRemoved((prev) => ({ ...prev, [kind]: true })))}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}

            <p className="add-edit-note add-edit-field-full">
              Ghi chú: Hợp đồng tham khảo không quyết định hay định đoạt. Văn bản thông báo các nội dung cần thiết cho
              nhân sự công ty.
            </p>
          </div>
        </div>

        <div className="add-edit-footer">
          <button type="button" className="btn-outline" onClick={handleClose} disabled={isSubmit}>
            Hủy
          </button>
          <button type="button" className="btn-primary" onClick={onSubmit} disabled={isSubmit}>
            {isSubmit && <Loader2 size={16} className="spin" />}
            {model?.Id ? "Cập nhật" : "Thêm thông tin"}
          </button>
        </div>
      </div>

      <style jsx>{`
        .add-edit-overlay {
          position: fixed;
          inset: 0;
          z-index: 1100;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          background: rgb(0 0 0 / 45%);
        }

        .add-edit-modal {
          display: flex;
          flex-direction: column;
          width: 100%;
          max-width: 800px;
          max-height: calc(90*var(--app-vh));
          overflow: hidden;
          background: #fff;
          border-radius: 12px;
          font-family: Inter, sans-serif;
        }

        .add-edit-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 24px;
          border-bottom: 1px solid #e5e5e5;
        }

        .add-edit-header h3 {
          margin: 0;
          font-size: 16px;
          font-weight: 700;
          color: #0a0a0a;
          text-transform: uppercase;
        }

        .add-edit-icon-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 28px;
          height: 28px;
          background: transparent;
          border: none;
          border-radius: 6px;
          color: #434547;
          cursor: pointer;
        }

        .add-edit-icon-btn:hover {
          background: #f0f1f3;
        }

        .add-edit-body {
          padding: 20px 24px;
          overflow-y: auto;
        }

        .add-edit-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        .add-edit-field-full {
          grid-column: 1 / -1;
        }

        .add-edit-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .add-edit-field label {
          font-size: 13px;
          font-weight: 500;
          color: #343a46;
        }

        .required {
          color: #ef4444;
        }

        .add-edit-field input[type="text"],
        .add-edit-field input:not([type]),
        .add-edit-field textarea {
          padding: 8px 12px;
          font-size: 14px;
          border: 1px solid #e5e5e5;
          border-radius: 8px;
          outline: none;
          font-family: inherit;
        }

        .add-edit-field input.has-error,
        .add-edit-field textarea.has-error,
        .add-edit-select-wrap.has-error select {
          border-color: #ef4444;
        }

        .error-text {
          margin: 0;
          font-size: 12px;
          color: #ef4444;
        }

        .add-edit-select-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }

        .add-edit-select-wrap select {
          width: 100%;
          padding: 8px 32px 8px 12px;
          font-size: 14px;
          appearance: none;
          border: 1px solid #e5e5e5;
          border-radius: 8px;
          outline: none;
          background: #fff;
        }

        .add-edit-select-wrap :global(svg) {
          position: absolute;
          right: 10px;
          color: #737373;
          pointer-events: none;
        }

        .hidden-input {
          display: none;
        }

        .counter {
          align-self: flex-end;
          margin-top: -2px;
          font-size: 12px;
          color: #737373;
        }

        .add-edit-field textarea {
          resize: none;
        }

        .add-edit-drop {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          padding: 16px;
          font-size: 13px;
          color: #525252;
          background: #fff;
          border: 1px solid #e5e5e5;
          border-radius: 8px;
          cursor: pointer;
        }

        .add-edit-drop.has-error {
          border-color: #ef4444;
        }

        .add-edit-drop b {
          color: #0588f0;
        }

        .drop-icon {
          display: inline-flex;
          padding: 6px;
          border: 1px solid #e5e5e5;
          border-radius: 8px;
        }

        .add-edit-file {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px;
          border: 1px solid #e5e5e5;
          border-radius: 8px;
        }

        .file-info {
          display: flex;
          flex: 1;
          flex-direction: column;
          gap: 2px;
          min-width: 0;
          font-size: 13px;
          overflow-wrap: anywhere;
        }

        .file-info span {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 12px;
          color: #737373;
        }

        .file-remove {
          color: #dc2626;
        }

        .add-edit-note {
          margin: 0;
          font-size: 12px;
          font-style: italic;
          color: #dc2626;
        }

        .add-edit-footer {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          padding: 16px 24px;
          border-top: 1px solid #e5e5e5;
        }

        .btn-outline,
        .btn-primary {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          font-size: 14px;
          font-weight: 500;
          border-radius: 8px;
          cursor: pointer;
        }

        .btn-outline {
          color: #343a46;
          background: #fff;
          border: 1px solid #e5e5e5;
        }

        .btn-outline:hover {
          background: #f7f8fa;
        }

        .btn-primary {
          color: #fff;
          background: #0588f0;
          border: none;
        }

        .btn-primary:hover {
          background: #0473cc;
        }

        .btn-outline:disabled,
        .btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .spin {
          animation: add-edit-spin 0.8s linear infinite;
        }

        @keyframes add-edit-spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 640px) {
          .add-edit-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default AddEditDocument;