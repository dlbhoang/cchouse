"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

const WardLookupDialog = dynamic(() => import("./ward-lookup"), { ssr: false });

/** Chỉ tải mã hộp thoại ở lần mở đầu tiên; sau đó giữ nguyên để không mất trạng thái. */
export default function WardLookupDialogLazy(props: { open: boolean; onClose: () => void }) {
  const [opened, setOpened] = useState(false);
  if (props.open && !opened) setOpened(true);
  return opened ? <WardLookupDialog {...props} /> : null;
}
