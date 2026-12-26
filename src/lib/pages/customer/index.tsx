'use client';
import { Card, ConfigProvider } from 'antd';
import { usePathname, useRouter } from 'next/navigation';
import { useMemo, useRef } from 'react';

import CustomerFilter from '@/lib/components/admin/customer/filter';
import { CustomerTable, type CustomerTableHandle } from '@/lib/components/admin/customer/table';
import { ETransType } from '@/lib/core/enum';
import { AppRoutes } from '@/lib/core/configs/appRoutes';
import { objToQueryString } from '@/lib/core/utils/app-func';
import { ICustomerOpts } from '@/lib/interfaces/filter/ISearchOptions';
import './customer-management.css';
import { useAdminContext } from '@/lib/stored';
import { adminDesignTheme } from '@/lib/core/configs/admin-design';

type Props = {
  searchParams: { [key: string]: string | string[] | undefined };
};

const CustomerPage = ({ searchParams }: Props) => {
  const router = useRouter();
  const pathname = usePathname();
  const customerTableRef = useRef<CustomerTableHandle>(null);
  const { smallScreen } = useAdminContext();
  const TransType = Number(searchParams?.TransType) || ETransType.sell;
  const opts = useMemo(
    () => ({ ...searchParams, TransType }) as any as ICustomerOpts,
    [searchParams, TransType]
  );

  const handleFilter = (values: ICustomerOpts) => {
    console.log('filter ', values);
    router.push(`${pathname}?${objToQueryString(values)}`);
  };
  const handlePageIndexChange = (pageIndex: number, pageSize: number) => {
    router.push(
      `${pathname}?${objToQueryString({
        ...opts,
        pageIndex,
        pageSize,
      })}`
    );
  };

  return (
    <ConfigProvider theme={{ token: adminDesignTheme }}>
      <div className="customer-management-page">
        <Card className="customer-management-card">
          <CustomerFilter
            model={opts}
            onSubmit={handleFilter}
            onCreateCustomer={() => customerTableRef.current?.createCustomer()}
            onOpenListings={() => router.push(AppRoutes.feed.url)}
            onOpenMembers={() => router.push(AppRoutes.userWebsite.url)}
            showDesktopCreateButton={!smallScreen}
          />

          <CustomerTable
            ref={customerTableRef}
            searchOptions={opts}
            onPageIndexChange={handlePageIndexChange}
          />
        </Card>
      </div>
    </ConfigProvider>
  );
};

export default CustomerPage;
