'use client';

import {
  Button,
  Card,
  Image,
  Input,
  Modal,
  Segmented,
  Space,
  Typography,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { Search } from 'lucide-react';
import { useState } from 'react';
import TableBase from '@/lib/components/shared/TableBase';
import { baseFilter } from '@/lib/core/configs/appConst';
import { AppRoutes } from '@/lib/core/configs/appRoutes';
import TitlePage from '@/lib/core/layout/components/TitlePage';
import { FormatDate } from '@/lib/core/utils/myFormat';
import { viewUrl } from '@/lib/core/utils/paperUrl';
import planningRequestApi, {
  type IPlanningRequest,
} from '@/services/api/planningRequest/planningRequestApi';

const { Text } = Typography;
const OFFICIAL_PORTAL = 'https://gisxaydung.tphcm.gov.vn/tracuuttqh';

const PlanningRequestPage = () => {
  const [opts, setOpts] = useState({
    pageIndex: baseFilter.pageIndex ?? 1,
    pageSize: baseFilter.pageSize ?? 30,
    search: '',
    IsDone: false,
  });
  const { data, isLoading, error, mutate } = planningRequestApi.useGet(opts);
  const [current, setCurrent] = useState<IPlanningRequest>();
  const [result, setResult] = useState('');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!current) return;
    setSaving(true);
    try {
      await planningRequestApi.process(current.Id, result.trim());
      setCurrent(undefined);
      await mutate();
    } catch {
      // axiosClient đã báo lỗi; giữ hộp thoại để không mất nội dung vừa nhập
    } finally {
      setSaving(false);
    }
  };

  const cols: ColumnsType<IPlanningRequest> = [
    { title: 'Mã', dataIndex: 'Id', align: 'center' },
    {
      title: 'Thửa đất',
      dataIndex: 'Address',
      render: (value, r) => (
        <Space direction="vertical" size={2}>
          {(r.SheetNumber || r.ParcelNumber) && (
            <Text strong>
              Tờ {r.SheetNumber || '?'}, thửa {r.ParcelNumber || '?'}
            </Text>
          )}
          {value && <Text>{value}</Text>}
          {r.Lat != null && r.Lng != null && (
            <a
              href={`https://www.google.com/maps?q=${r.Lat},${r.Lng}`}
              target="_blank"
              rel="noreferrer"
            >
              {r.Lat.toFixed(6)}, {r.Lng.toFixed(6)}
            </a>
          )}
          {r.Corners && (
            <Text copyable style={{ whiteSpace: 'pre-line' }}>
              {r.Corners}
            </Text>
          )}
          {!!r.Images?.length && (
            <Image.PreviewGroup>
              <Space>
                {r.Images.map((url) => (
                  <Image
                    key={url}
                    src={viewUrl(url)}
                    alt="Ảnh sổ"
                    width={72}
                    height={72}
                    style={{ objectFit: 'cover' }}
                  />
                ))}
              </Space>
            </Image.PreviewGroup>
          )}
        </Space>
      ),
    },
    {
      title: 'Khách hàng',
      dataIndex: 'ContactName',
      render: (value, r) => (
        <Space direction="vertical" size={2}>
          <Text>{value}</Text>
          <a href={`tel:${r.ContactPhone}`}>{r.ContactPhone}</a>
        </Space>
      ),
    },
    { title: 'Lời nhắn', dataIndex: 'Note' },
    {
      title: 'Ngày gửi',
      dataIndex: 'CreatedDate',
      render: (value) => FormatDate(value),
    },
    opts.IsDone
      ? {
          title: 'Kết quả',
          dataIndex: 'Result',
          render: (value, r) => (
            <Space direction="vertical" size={2}>
              <Text style={{ whiteSpace: 'pre-wrap' }}>{value}</Text>
              <Text type="secondary">{r.UpdatedBy}</Text>
            </Space>
          ),
        }
      : {
          title: 'Thao tác',
          dataIndex: 'Id',
          key: 'action',
          render: (_, r) => (
            <Button
              onClick={() => {
                setResult('');
                setCurrent(r);
              }}
            >
              Ghi kết quả
            </Button>
          ),
        },
  ];

  return (
    <Card>
      <TitlePage title={AppRoutes.planningRequest.name} />
      <Space wrap style={{ marginBottom: 12 }}>
        <Segmented
          value={opts.IsDone ? 'done' : 'pending'}
          options={[
            { label: 'Chưa xử lý', value: 'pending' },
            { label: 'Đã xử lý', value: 'done' },
          ]}
          onChange={(value) =>
            setOpts({ ...opts, IsDone: value === 'done', pageIndex: 1 })
          }
        />
        <Input.Search
          enterButton={<Search size={16} strokeWidth={1.8} />}
          placeholder="Tìm theo tên, SĐT, địa chỉ"
          style={{ width: 300 }}
          allowClear
          onSearch={(search) => setOpts({ ...opts, search, pageIndex: 1 })}
        />
        <a href={OFFICIAL_PORTAL} target="_blank" rel="noreferrer">
          Mở cổng quy hoạch TP.HCM
        </a>
      </Space>
      {error ? (
        <Text type="danger">Không tải được danh sách, vui lòng thử lại.</Text>
      ) : (
        <TableBase
          cols={cols}
          data={data?.data ?? []}
          total={data?.totalRow ?? 0}
          loading={isLoading}
          searchOptions={opts}
          onPageIndexChange={(pageIndex, pageSize) =>
            setOpts({ ...opts, pageIndex, pageSize })
          }
          mobileCards
        />
      )}
      <Modal
        open={!!current}
        title={`Kết quả tra cứu #${current?.Id ?? ''}`}
        okText="Lưu và đánh dấu đã xử lý"
        cancelText="Đóng"
        okButtonProps={{ disabled: !result.trim(), loading: saving }}
        onOk={save}
        onCancel={() => setCurrent(undefined)}
      >
        <Input.TextArea
          aria-label="Kết quả tra cứu"
          rows={5}
          maxLength={2000}
          showCount
          placeholder="Chức năng sử dụng đất, lộ giới, nguồn tra cứu, đã trả lời khách ra sao..."
          value={result}
          onChange={(e) => setResult(e.target.value)}
        />
      </Modal>
    </Card>
  );
};

export default PlanningRequestPage;
