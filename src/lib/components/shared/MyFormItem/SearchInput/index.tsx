import { Button, Form, FormInstance, Input, Tooltip } from 'antd';
import { RotateCcwIcon, SearchIcon } from 'lucide-react';

const { Search } = Input;
type Props = {
  form: FormInstance;
  placeholder: string;
  handleRefresh: () => void;
  hideRefresh?: boolean;
  searchButtonLabel?: string;
};
export const SearchInput = ({ form, placeholder, handleRefresh, hideRefresh = false, searchButtonLabel }: Props) => {
  return (
    <Form.Item name="Search">
      <div className="flex w-full gap-2">
        <Search
          placeholder={placeholder}
          onSearch={() => {
            form.submit();
          }}
          enterButton={
            <Button
              type="primary"
              style={{ backgroundColor: '#0588f0', borderColor: '#0588f0' }}
              icon={<SearchIcon className="size-4" />}
            >
              {searchButtonLabel}
            </Button>
          }
        />
        {!hideRefresh && (
          <Tooltip title="Đặt lại">
            <Button
              type="default"
              icon={<RotateCcwIcon className="size-4" />}
              onClick={handleRefresh}
            />
          </Tooltip>
        )}
      </div>
    </Form.Item>
  );
};
