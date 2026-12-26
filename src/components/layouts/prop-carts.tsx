'use client';

import { Alert } from 'antd';
import { LoaderCircle, ShoppingCart, X } from 'lucide-react';
import { useState } from 'react';
import { mutate } from 'swr';
import PropSimpleCard from '@/components/features/property/simple-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { ETransType } from '@/lib/core/enum';
import type { IPropResponse } from '@/lib/interfaces/Property/IProp';
import { cn } from '@/lib/utils';
import propertyApi from '@/services/api/property/propertyApi';
import userAdminApi from '@/services/api/userAdmin/userAdminApi';

interface PropCartsProps {
  className?: string;
  userId: number;
}

interface CartSectionProps {
  items: IPropResponse[] | undefined;
  type: 'sell' | 'rent';
  onRemove: (propId: number) => void;
  removingId?: number;
}

const EmptyCartState = ({ type }: { type: 'sell' | 'rent' }) => (
  <div className="text-center py-8 text-muted-foreground">
    <ShoppingCart className="h-8 w-8 mx-auto mb-2 opacity-50" />
    <p>Chưa có bất động sản {type === 'sell' ? 'mua bán' : 'cho thuê'} nào</p>
  </div>
);

const CartSection = ({
  items,
  type,
  onRemove,
  removingId,
}: CartSectionProps) => {
  if (!items || items.length === 0) {
    return <EmptyCartState type={type} />;
  }

  return (
    <div className="space-y-3 max-h-[600px] overflow-y-auto">
      {items.map((item, index) => (
        <PropSimpleCard
          key={`${type}-${item.Id}-${index}`}
          data={item}
          removing={removingId === item.Id}
          onRemove={() => onRemove(item.Id)}
        />
      ))}
    </div>
  );
};

const CartHeader = ({ onClose }: { onClose: () => void }) => (
  <CardHeader className="px-4">
    <div className="flex items-center justify-between">
      <div>
        <CardTitle className="text-base font-semibold">
          GIỎ HÀNG CỦA BẠN
        </CardTitle>
        <CardDescription>Lưu tối đa 20 bất động sản</CardDescription>
      </div>
      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onClose}>
        <X className="h-3 w-3" />
      </Button>
    </div>
  </CardHeader>
);

const useCartData = (userId: number) => {
  const { data, error, isLoading, mutate } =
    userAdminApi.useGetSaveProps(userId);
  const items = Array.isArray(data?.data) ? data.data : [];

  const cartSell = items.filter((x) => x.TransType === ETransType.sell);
  const cartRent = items.filter((x) => x.TransType === ETransType.rent);

  return {
    data,
    error,
    isLoading,
    refresh: mutate,
    cartSell,
    cartRent,
    totalCount: items.length,
    sellCount: cartSell?.length ?? 0,
    rentCount: cartRent?.length ?? 0,
  };
};

const useCartActions = () => {
  const [removingId, setRemovingId] = useState<number>();

  const handleRemove = async (propId: number) => {
    if (removingId === propId) return;
    setRemovingId(propId);
    try {
      await userAdminApi.toggleSaveProp(propId);
      await Promise.all([
        mutate(userAdminApi.mutateSavePropsKey),
        mutate(propertyApi.mutateKey),
      ]);
    } catch (error) {
      console.error('Error removing property:', error);
    } finally {
      setRemovingId(undefined);
    }
  };

  return { handleRemove, removingId };
};

export function PropCarts({ className, userId }: PropCartsProps) {
  const [open, setOpen] = useState(false);

  const {
    cartSell,
    cartRent,
    totalCount,
    sellCount,
    rentCount,
    error,
    isLoading,
    refresh,
  } = useCartData(userId);
  const { handleRemove, removingId } = useCartActions();

  const handleClose = () => setOpen(false);

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          aria-label="Giỏ hàng / Quan tâm"
          className={cn('rounded-full', className)}
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="relative">
                <ShoppingCart className="h-6 w-6" />
                {totalCount > 0 && (
                  <Badge
                    variant="warning"
                    className="absolute -end-4 -top-4 h-4 w-4 rounded-full p-0 flex items-center justify-center text-xs text-white"
                  >
                    {totalCount > 99 ? '99+' : totalCount}
                  </Badge>
                )}
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p>Giỏ hàng / Quan tâm</p>
            </TooltipContent>
          </Tooltip>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-sm max-w-sm h-[800px] overflow-hidden"
      >
        <Card className="border-0 shadow-none py-2 gap-2">
          <CartHeader onClose={handleClose} />

          <CardContent className="pt-0 px-4">
            {error ? (
              <Alert
                type="error"
                showIcon
                message="Không tải được giỏ hàng."
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void refresh()}
                  >
                    Thử lại
                  </Button>
                }
              />
            ) : isLoading ? (
              <div
                className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground"
                role="status"
              >
                <LoaderCircle className="size-4 animate-spin" />
                Đang tải giỏ hàng...
              </div>
            ) : (
              <Tabs defaultValue="sell" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="sell">Mua bán ({sellCount})</TabsTrigger>
                  <TabsTrigger value="rent">Cho thuê ({rentCount})</TabsTrigger>
                </TabsList>

                <TabsContent value="sell" className="mt-2">
                  <CartSection
                    items={cartSell}
                    type="sell"
                    onRemove={handleRemove}
                    removingId={removingId}
                  />
                </TabsContent>

                <TabsContent value="rent" className="mt-2">
                  <CartSection
                    items={cartRent}
                    type="rent"
                    onRemove={handleRemove}
                    removingId={removingId}
                  />
                </TabsContent>
              </Tabs>
            )}
          </CardContent>
        </Card>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
