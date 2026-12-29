import { Button, Checkbox, Input, Popover } from "antd";
import { ChevronDown, Plus, X } from "lucide-react";
import { useState } from "react";

import { groupContacts, parseContact, splitContact } from "../investor-contacts";

type Props = {
  id?: string;
  value?: string[];
  onChange?: (value: string[]) => void;
};

/** Một dự án có thể có nhiều chủ đầu tư, mỗi người nhiều số. */
const InvestorField = ({ id, value = [], onChange }: Props) => {
  const [open, setOpen] = useState(false);
  // Người bị bỏ chọn vẫn nằm trong danh sách để chọn lại, tới khi bấm x.
  const [unchecked, setUnchecked] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState<string>();
  const [error, setError] = useState<string>();

  const reset = () => {
    setDraft("");
    setEditing(undefined);
    setError(undefined);
  };

  const add = () => {
    if (!draft.trim()) return;
    const { contact, error: problem } = parseContact(draft);
    if (!contact) {
      setError(problem);
      return;
    }
    const next = editing && value.includes(editing)
      ? value.map((item) => (item === editing ? contact : item))
      : [...value, contact];
    setUnchecked(unchecked.filter((item) => item !== contact && item !== editing));
    onChange?.([...new Set(next)]);
    reset();
  };

  const toggle = (contact: string, checked: boolean) => {
    setUnchecked(checked ? unchecked.filter((item) => item !== contact) : [...unchecked, contact]);
    onChange?.(checked ? [...value, contact] : value.filter((item) => item !== contact));
  };

  const remove = (contact: string) => {
    setUnchecked(unchecked.filter((item) => item !== contact));
    onChange?.(value.filter((item) => item !== contact));
    if (editing === contact) reset();
  };

  const list = (
    <div className="investor-menu">
      {[...value, ...unchecked].map((contact) => (
        <div key={contact} className="investor-menu__row">
          <Checkbox
            aria-label={`Chọn ${contact}`}
            checked={value.includes(contact)}
            onChange={(event) => toggle(contact, event.target.checked)}
          />
          <button
            type="button"
            title="Bấm để sửa"
            onClick={() => {
              setEditing(contact);
              setDraft(contact);
              setError(undefined);
            }}
          >
            {contact}
          </button>
          <Button type="text" size="small" icon={<X size={16} />} aria-label={`Xoá ${contact}`} onClick={() => remove(contact)} />
        </div>
      ))}
      <div className="investor-menu__add">
        <Input
          autoFocus
          value={draft}
          status={error && "error"}
          placeholder="Nhập Tên - SĐT"
          aria-label="Nhập Tên - SĐT"
          onChange={(event) => {
            setDraft(event.target.value);
            setError(undefined);
          }}
          onPressEnter={(event) => {
            event.preventDefault();
            add();
          }}
        />
        <Button type="link" icon={<Plus size={16} />} onClick={add}>
          {editing ? "Lưu" : "Thêm"}
        </Button>
      </div>
      {error && <div role="alert" className="investor-menu__error">{error}</div>}
    </div>
  );

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        // Gõ xong mà quên bấm Thêm thì vẫn nhận; gõ sai thì giữ khung mở để sửa.
        if (!next && draft.trim()) {
          add();
          if (parseContact(draft).error) return;
        }
        setOpen(next);
      }}
      trigger="click"
      placement="bottomLeft"
      arrow={false}
      content={list}
      classNames={{ root: "investor-popover" }}
    >
      <div className="investor-field">
        {groupContacts(value).map(({ name, phones }) => (
          <span key={name} className="investor-chip">
            {[name, phones.length > 1 ? `${phones.length} SĐT` : phones[0]].filter(Boolean).join(" • ")}
            <button
              type="button"
              aria-label={`Bỏ ${name}`}
              onClick={(event) => {
                event.stopPropagation();
                onChange?.(value.filter((contact) => splitContact(contact).name !== name));
              }}
            >
              <X size={12} />
            </button>
          </span>
        ))}
        <button id={id} type="button" className="investor-field__toggle" aria-label="Mở danh sách chủ đầu tư" aria-expanded={open}>
          <ChevronDown size={16} />
        </button>
      </div>
    </Popover>
  );
};

export default InvestorField;
