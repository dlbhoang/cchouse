import { QRCode } from "antd";
import { Copy, QrCode, Share } from "lucide-react";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useIsMobile } from "../../../lib/hooks/use-mobile";

type Props = {
  title?: string;
  description?: string;
  value: string;
  trigger?: ReactNode;
};

const QrSheet = ({ title, description, value, trigger }: Props) => {
  const isMobile = useIsMobile();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success("Đã sao chép liên kết");
    } catch {
      toast.error("Không sao chép được liên kết");
    }
  };
  const share = async () => {
    if (!navigator.share) return copy();
    try {
      await navigator.share({ title, url: value });
    } catch {
      // Người dùng đóng bảng chia sẻ.
    }
  };

  const triggerNode = trigger ?? (
    <Button variant="outline">
      <QrCode className="w-4 h-4" />
      {title}
    </Button>
  );
  const qr = (
    <div className="flex justify-center">
      <QRCode size={150} errorLevel="Q" value={value} icon="/api/brand/logo" iconSize={32} />
    </div>
  );
  const actions = (
    <>
      <Button variant="outline" onClick={copy}>
        <Copy className="w-4 h-4" />
        Sao chép
      </Button>
      <Button variant="outline" onClick={share}>
        <Share className="w-4 h-4" />
        Chia sẻ
      </Button>
    </>
  );

  if (isMobile)
    return (
      <Sheet>
        <SheetTrigger asChild>{triggerNode}</SheetTrigger>
        <SheetContent side="bottom">
          <SheetHeader>
            <SheetTitle>{title}</SheetTitle>
            <SheetDescription>{description}</SheetDescription>
          </SheetHeader>
          {qr}
          <SheetFooter>{actions}</SheetFooter>
        </SheetContent>
      </Sheet>
    );
  return (
    <Dialog>
      <DialogTrigger asChild>{triggerNode}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {qr}
        <DialogFooter>{actions}</DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default QrSheet;
