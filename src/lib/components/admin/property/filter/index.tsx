import { Form } from "antd";
import { toast } from "sonner";
import { ETransType } from "@/lib/core/enum";
import { IPropAdminOpts } from "@/lib/interfaces/filter/ISearchOptions";
import { useAdminContext } from "@/lib/stored";
import { DesktopView } from "./DesktopView";
import { MobileView } from "./MobileView";
import { usePropertyFilter } from "./usePropertyFilter";

type Props = {
  model: IPropAdminOpts;
  onSubmit: (values: IPropAdminOpts) => void;
  mapMode?: boolean;
  /** Danh sách căn hộ: đổi "Loại BĐS" thành "Loại chung cư", ẩn các ô API căn hộ không có. */
  unitMode?: boolean;
};

const PropertyFilter = ({ model, onSubmit, mapMode = false, unitMode = false }: Props) => {
  const { smallScreen } = useAdminContext();
  const { form, handleRefresh } = usePropertyFilter(model, onSubmit, mapMode);

  return (
    <Form
      name="basic"
      onFinish={(values: IPropAdminOpts) => {
        if (values.AreaFrm && values.AreaTo && Number(values.AreaFrm) > Number(values.AreaTo)) {
          toast.error("Diện tích 'Từ' không được lớn hơn 'Đến'.");
          return;
        }
        onSubmit(values);
      }}
      autoComplete="off"
      form={form}
      layout="vertical"
      initialValues={{
        TransType: ETransType.sell,
      }}
    >
      {smallScreen ? (
        <MobileView form={form} model={model} handleRefresh={handleRefresh} mapMode={mapMode} unitMode={unitMode} />
      ) : (
        <DesktopView
          form={form}
          model={model}
          handleRefresh={handleRefresh}
          mapMode={mapMode}
          unitMode={unitMode}
        />
      )}
    </Form>
  );
};

export default PropertyFilter;
