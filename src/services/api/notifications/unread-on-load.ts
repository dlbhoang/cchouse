import type { IListData } from '@/lib/interfaces/base/IResponseBase';
import type { INotiUserResponse } from '@/services/api/notifications/INoti';
import userAdminApi from '@/services/api/userAdmin/userAdminApi';

type Unread = IListData<INotiUserResponse>;
type Entry = { userId: string; ready: Promise<void>; release: () => void; request?: Promise<Unread> };

// Both layout popups read the unread list on page load. The new-notification popup may first
// create today's birthday notices, so it starts the one request and the birthday popup waits for it.
let shared: Entry | undefined;

function entry(userId: number | string): Entry {
  if (shared?.userId !== String(userId)) {
    let release!: () => void;
    const ready = new Promise<void>((resolve) => (release = resolve));
    shared = { userId: String(userId), ready, release };
  }
  return shared;
}

export function loadUnreadOnLoad(userId: number | string): Promise<Unread> {
  const e = entry(userId);
  e.request ??= userAdminApi.getNotifications({ Status: 0, pageIndex: 1, pageSize: 50 });
  e.release();
  return e.request;
}

export async function waitUnreadOnLoad(userId: number | string): Promise<Unread> {
  const e = entry(userId);
  await e.ready;
  return e.request!;
}
