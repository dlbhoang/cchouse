import { DatePicker as LucideDatePicker } from "@/lib/components/antd-lucide";
import {Form} from "antd";
import { Calendar } from "lucide-react";
import dayjs from "dayjs";
import { useRef, useState } from "react";

import { appConst } from "@/lib/core/configs/appConst";
import type { INewsOpts } from "@/lib/interfaces/filter/ISearchOptions";

const NewsDateFilter = ({
  form,
  onValueChange,
}: {
  form: ReturnType<typeof Form.useForm<INewsOpts>>[0];
  onValueChange?: (values: Pick<INewsOpts, "fromDate" | "toDate">) => void;
}) => {
  const fromDateWatch = Form.useWatch("fromDate", form);
  const toDateWatch = Form.useWatch("toDate", form);
  const [open, setOpen] = useState(false);
  const ignoreNextClearRef = useRef(false);
  const [selectingEnd, setSelectingEnd] = useState(
    Boolean(fromDateWatch && (!toDateWatch || dayjs(fromDateWatch).isSame(dayjs(toDateWatch), "day")))
  );
  const [pickerValue, setPickerValue] = useState(fromDateWatch ? dayjs(fromDateWatch) : dayjs());
  const presetDays = [0, 3, 7, 30];
  const presetLabel = (days: number) => (days === 0 ? "Hôm nay" : `${days} ngày trước`);

  const submitDateFilter = (fromDate?: string, toDate?: string) =>
    onValueChange?.({ fromDate, toDate });

  const setPreset = (days: number) => {
    const date = dayjs().subtract(days, "day");
    ignoreNextClearRef.current = true;
    form.setFieldsValue({
      fromDate: date.format(appConst.SUBMIT_DATE_FORMAT),
      toDate: dayjs().format(appConst.SUBMIT_DATE_FORMAT),
    });
    setSelectingEnd(days === 0);
    setOpen(false);
    submitDateFilter(
      date.format(appConst.SUBMIT_DATE_FORMAT),
      dayjs().format(appConst.SUBMIT_DATE_FORMAT)
    );
  };

  const isSingleDate = Boolean(
    fromDateWatch && toDateWatch && dayjs(fromDateWatch).isSame(dayjs(toDateWatch), "day")
  );

  const handleDateSelect = (date: dayjs.Dayjs) => {
    const hasSingleDate = Boolean(
      fromDateWatch && toDateWatch && dayjs(fromDateWatch).isSame(dayjs(toDateWatch), "day")
    );

    if ((!selectingEnd && !hasSingleDate) || !fromDateWatch) {
      const selectedDate = date.format(appConst.SUBMIT_DATE_FORMAT);
      form.setFieldsValue({ fromDate: selectedDate, toDate: selectedDate });
      setSelectingEnd(true);
      setPickerValue(date);
      submitDateFilter(selectedDate, selectedDate);
      return;
    }

    const start = dayjs(fromDateWatch);
    const from = date.isBefore(start, "day") ? date : start;
    const to = date.isBefore(start, "day") ? start : date;
    const fromValue = from.format(appConst.SUBMIT_DATE_FORMAT);
    const toValue = to.format(appConst.SUBMIT_DATE_FORMAT);
    form.setFieldsValue({ fromDate: fromValue, toDate: toValue });
    setSelectingEnd(false);
    setOpen(false);
    submitDateFilter(fromValue, toValue);
  };

  return (
    <>
      <div style={{ width: "100%" }} onMouseDownCapture={() => { ignoreNextClearRef.current = false; }}>
      <LucideDatePicker
        suffixIcon={<Calendar size={16} />}
        classNames={{ popup: { root: "news-date-picker-popup" } }}
        open={open}
        value={selectingEnd
          ? (toDateWatch ? dayjs(toDateWatch) : fromDateWatch ? dayjs(fromDateWatch) : null)
          : (fromDateWatch ? dayjs(fromDateWatch) : null)}
        pickerValue={pickerValue}
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen);
          if (nextOpen) {
            const start = fromDateWatch ? dayjs(fromDateWatch) : dayjs();
            setPickerValue(start);
            setSelectingEnd(
              Boolean(
                fromDateWatch &&
                  (!toDateWatch || dayjs(fromDateWatch).isSame(dayjs(toDateWatch), "day"))
              )
            );
          }
        }}
        onPanelChange={(nextMonth) => setPickerValue(nextMonth)}
        placeholder="Chọn ngày"
        inputReadOnly
        allowClear
        onChange={(date) => {
          if (!date) {
            // Closing the custom preset panel can emit a stale null value.
            // A new pointer interaction with the picker (including Clear)
            // resets this guard before the user's action is handled.
            if (ignoreNextClearRef.current) {
              ignoreNextClearRef.current = false;
              return;
            }
            form.setFieldsValue({ fromDate: undefined, toDate: undefined });
            setSelectingEnd(false);
            submitDateFilter(undefined, undefined);
            return;
          }

          handleDateSelect(date);
        }}
        format={() => {
          if (isSingleDate) return dayjs(fromDateWatch).format(appConst.DATE_FORMAT);
          if (fromDateWatch && toDateWatch) {
            return `${dayjs(fromDateWatch).format(appConst.DATE_FORMAT)} - ${dayjs(toDateWatch).format(appConst.DATE_FORMAT)}`;
          }
          if (fromDateWatch) return `${dayjs(fromDateWatch).format(appConst.DATE_FORMAT)} - Đến ngày`;
          return "";
        }}
        panelRender={(panel) => (
          <div className="news-date-picker-wrapper">
            <div className="news-date-picker-presets">
              {presetDays.map((day) => (
                <button key={day} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => setPreset(day)}>
                  {presetLabel(day)}
                </button>
              ))}
            </div>
            <div className="news-date-picker-hint">
              {selectingEnd ? "Chọn ngày kết thúc" : "Chọn ngày bắt đầu"}
            </div>
            {panel}
          </div>
        )}
      />
      </div>
    </>
  );
};

export default NewsDateFilter;
