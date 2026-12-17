"use client";

import { Avatar, Button, Empty, Input, Modal } from "antd";
import { ArrowRight, Check, Plus, X } from "lucide-react";
import { useState } from "react";
import { departmentOf, groupStaff, titleOf, type RecipientStaff } from "./recipient-groups";

type Props = {
  staff: RecipientStaff[];
  value: number[];
  onChange: (value: number[]) => void;
};

const count = (value: number) => value.toLocaleString("vi-VN");

const PersonCard = ({
  person,
  selected,
  showDepartment,
  icon,
  label,
  onClick,
}: {
  person: RecipientStaff;
  selected: boolean;
  showDepartment?: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) => (
  <button
    type="button"
    aria-label={`${label} ${person.Name}`}
    onClick={onClick}
    className={`flex w-full shrink-0 cursor-pointer items-center gap-3 rounded-xl border border-solid px-4 py-2 text-left ${selected ? "border-[#0a0a0a] bg-[#f5f5f5]" : "border-[#e5e5e5] bg-white"}`}
  >
    <Avatar className="shrink-0 !bg-[#0a0a0a]">{person.Name.trim().split(/\s+/).pop()?.[0]}</Avatar>
    <span className="min-w-0 flex-1">
      <span className="block truncate text-base text-[#0a0a0a]">
        {person.Name}
        {showDepartment && <span className="ml-2 rounded bg-[#f0fdf4] px-2 py-0.5 text-xs text-[#15803d]">{departmentOf(person)}</span>}
      </span>
      <span className="block truncate text-xs text-[#a1a1aa]">{titleOf(person)}</span>
    </span>
    {icon}
  </button>
);

/** Chọn người nhận trong hộp thoại; chỉ áp dụng khi bấm "Hoàn tất lựa chọn". */
export const RecipientPicker = ({ staff, value, onChange }: Props) => {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<number[]>([]);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState<string>();

  const people = staff.filter((person): person is RecipientStaff & { Id: number } => !!person.Id);
  const selected = people.filter((person) => draft.includes(person.Id));
  const add = (ids: number[]) => setDraft((current) => [...new Set([...current, ...ids])]);
  const remove = (id: number) => setDraft((current) => current.filter((item) => item !== id));
  const chips = [
    { key: undefined, label: "Tất cả", total: people.length },
    ...groupStaff(people, "").map(([name, members]) => ({ key: name, label: name, total: members.length })),
  ];

  return (
    <>
      <Button
        block
        className="mt-2"
        onClick={() => {
          setDraft(value);
          setSearch("");
          setDepartment(undefined);
          setOpen(true);
        }}
      >
        {value.length ? "Thay đổi danh sách người nhận" : "Chọn nhân sự trực tiếp"}
      </Button>
      {value.length > 0 && (
        <p className="mb-0 mt-2 text-sm text-[#0a0a0a]">
          {people.filter((person) => value.includes(person.Id)).map((person) => person.Name).join(", ")}
        </p>
      )}
      <Modal
        title={<span className="normal-case">Chọn nhân sự nhận thông báo</span>}
        width={1152}
        centered
        open={open}
        onCancel={() => setOpen(false)}
        footer={
          <div className="flex items-center justify-between gap-3 text-left">
            <span>Vui lòng chọn thành viên để tiếp tục</span>
            <Button
              type="primary"
              // Vẫn cho xác nhận danh sách rỗng khi người dùng đang bỏ hết người đã chọn trước đó.
              disabled={draft.length === 0 && value.length === 0}
              onClick={() => {
                onChange(draft);
                setOpen(false);
              }}
            >
              Hoàn tất lựa chọn ({count(draft.length)})
            </Button>
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="flex h-[calc(60*var(--app-vh))] min-w-0 flex-col gap-3">
            <Input
              size="large"
              aria-label="Tìm nhân sự"
              placeholder="Tìm theo tên, chức danh hoặc phòng ban..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <div className="flex flex-wrap gap-2">
              {chips.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  aria-pressed={department === chip.key}
                  onClick={() => setDepartment(chip.key)}
                  className={`cursor-pointer rounded-full border-0 px-3 py-1 text-sm ${department === chip.key ? "bg-[#0a0a0a] text-white" : "bg-[#f5f5f5] text-[#0a0a0a]"}`}
                >
                  {chip.label} ({count(chip.total)})
                </button>
              ))}
            </div>
            <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-1">
              {groupStaff(people, search, department).map(([name, members]) => (
                <section key={name} className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-[#eff6ff] px-2 py-1 text-xs text-[#1d4ed8]">
                      {name} ({count(members.length)})
                    </span>
                    <Button type="link" size="small" onClick={() => add(members.map((person) => person.Id))}>
                      Chọn nhanh toàn bộ
                    </Button>
                  </div>
                  {members.map((person) => {
                    const checked = draft.includes(person.Id);
                    return (
                      <PersonCard
                        key={person.Id}
                        person={person}
                        selected={checked}
                        label={checked ? "Bỏ chọn" : "Chọn"}
                        icon={checked ? <Check size={18} /> : <Plus size={18} />}
                        onClick={() => (checked ? remove(person.Id) : add([person.Id]))}
                      />
                    );
                  })}
                </section>
              ))}
            </div>
          </div>
          <div className="flex h-[calc(60*var(--app-vh))] min-w-0 flex-col gap-3">
            <div className="border-0 border-b border-solid border-[#0a0a0a] pb-3 text-base">
              Danh sách đã chọn <span className="ml-1 rounded-full bg-[#0a0a0a] px-3 py-0.5 text-white">{count(draft.length)}</span>
            </div>
            <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-1">
              {selected.length === 0 ? (
                <Empty
                  className="!my-auto"
                  image={<ArrowRight size={48} className="mx-auto" />}
                  description="Chưa có thành viên nào được chọn. Hãy nhấp vào thành viên bên trái hoặc chọn nhanh theo bộ phận."
                />
              ) : (
                selected.map((person) => (
                  <PersonCard
                    key={person.Id}
                    person={person}
                    selected
                    showDepartment
                    label="Bỏ chọn"
                    icon={<X size={18} />}
                    onClick={() => remove(person.Id)}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
};
