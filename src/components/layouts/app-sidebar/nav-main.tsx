'use client';

import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import {
  filterNavigationByRole,
  filterSubItemsByRole,
  isMenuGroupActive,
  isPathActive,
  type NavigationItem,
  useCurrentPath,
} from '@/components/layouts/navigation';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { AppRoutes } from '@/lib/core/configs/appRoutes';
import { ETransType } from '@/lib/core/enum';
import type { IPropAdminOpts } from '@/lib/interfaces/filter/ISearchOptions';
import { cn } from '@/lib/utils';
import internalChatApi from '@/services/api/internalChatApi';
import propertyApi from '@/services/api/property/propertyApi';

function UnreadBadge({
  count,
  className,
}: {
  count: number;
  className?: string;
}) {
  if (count <= 0) return null;
  return (
    <span
      className={cn(
        'flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-xs font-medium text-white tabular-nums',
        className
      )}
      aria-label={`${count} tin nhắn chưa đọc`}
    >
      {count > 99 ? '99+' : count}
    </span>
  );
}

// Sidebar thu gọn chỉ còn icon nên badge bị ẩn; hiện chấm đỏ trên icon thay thế.
function CollapsedUnreadDot({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute left-6 top-1 hidden size-2 rounded-full bg-red-500 group-data-[collapsible=icon]:block"
    />
  );
}

export function NavMain({ items }: { items: NavigationItem[] }) {
  const currentPath = useCurrentPath();
  const router = useRouter();
  const { state, isMobile } = useSidebar();
  // Collapsed to icons the sub-menu is hidden, so a group icon goes to its first page.
  const iconsOnly = state === 'collapsed' && !isMobile;

  const { data: session } = useSession();

  const userRoleId = session?.user.RoleId || 0;
  const _userEmail = session?.user.Email ?? null;
  const filteredNavigationData = filterNavigationByRole(items, userRoleId);
  const { data: unreadData } = internalChatApi.useUnread();
  const chatUnread = Number(unreadData?.data) || 0;
  const unreadFor = (url: string) =>
    url === AppRoutes.internalChat.url ? chatUnread : 0;
  const preloadPropertyList = (href: string) => {
    const route = new URL(href, window.location.origin);
    if (route.pathname !== AppRoutes.property.url) return;

    const params = route.searchParams;
    const options = {
      ...Object.fromEntries(params.entries()),
      TransType: Number(params.get('TransType')) || ETransType.sell,
      pageSize: Number(params.get('pageSize')) || 10,
    } as unknown as IPropAdminOpts;

    void propertyApi.preloadGet(options)?.catch((error) => {
      console.error('Could not prefetch the property list.', error);
    });
  };

  return (
    <SidebarGroup>
      {/* <SidebarGroupLabel>Platform</SidebarGroupLabel> */}
      <SidebarMenu>
        {filteredNavigationData.map((item) => {
          const accessibleSubItems =
            filterSubItemsByRole(item, userRoleId) || [];

          // Only render if there are accessible sub-items
          if (accessibleSubItems.length === 0) {
            return null;
          }

          const groupUnread = accessibleSubItems.reduce(
            (sum, sub) => sum + unreadFor(sub.url),
            0
          );

          if (accessibleSubItems.length === 1) {
            const singleItem = accessibleSubItems[0];
            const itemIsActive = isPathActive(currentPath, singleItem.url);

            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  isActive={itemIsActive}
                  aria-label={item.title}
                >
                  <Link
                    href={singleItem.url}
                    onMouseEnter={() => preloadPropertyList(singleItem.url)}
                    onFocus={() => preloadPropertyList(singleItem.url)}
                  >
                    {item.icon && <item.icon />}
                    <span className="font-medium">{item.title}</span>
                    <UnreadBadge
                      count={unreadFor(singleItem.url)}
                      className="ml-auto"
                    />
                  </Link>
                </SidebarMenuButton>
                <CollapsedUnreadDot count={groupUnread} />
              </SidebarMenuItem>
            );
          }

          return (
            <Collapsible
              key={item.title}
              asChild
              defaultOpen={isMenuGroupActive(
                currentPath,
                item.items?.map((item) => ({ url: item.url })) ?? []
              )}
              className="group/collapsible"
            >
              <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                  <SidebarMenuButton
                    tooltip={item.title}
                    aria-label={item.title}
                    onClick={(event) => {
                      if (!iconsOnly) return;
                      event.preventDefault();
                      router.push(accessibleSubItems[0].url);
                    }}
                    isActive={isMenuGroupActive(
                      currentPath,
                      item.items?.map((item) => ({ url: item.url })) ?? []
                    )}
                  >
                    {item.icon && <item.icon />}
                    <span className="font-medium">{item.title}</span>
                    <UnreadBadge count={groupUnread} className="ml-auto" />
                    <ChevronRight
                      className={cn(
                        groupUnread > 0 ? 'ml-1' : 'ml-auto',
                        'transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90'
                      )}
                    />
                  </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsedUnreadDot count={groupUnread} />
                <CollapsibleContent>
                  <SidebarMenuSub>
                    {accessibleSubItems?.map((subItem) => (
                      <SidebarMenuSubItem key={subItem.title}>
                        <SidebarMenuSubButton
                          asChild
                          isActive={isPathActive(currentPath, subItem.url)}
                        >
                          <Link
                            href={subItem.url}
                            onMouseEnter={() =>
                              preloadPropertyList(subItem.url)
                            }
                            onFocus={() => preloadPropertyList(subItem.url)}
                          >
                            <span>{subItem.title}</span>
                            <UnreadBadge
                              count={unreadFor(subItem.url)}
                              className="ml-auto"
                            />
                          </Link>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
