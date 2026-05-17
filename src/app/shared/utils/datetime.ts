import { Timestamp } from '@angular/fire/firestore';
import { TuiDay, TuiTime } from '@taiga-ui/cdk';

export type DateTimeValue = [TuiDay, TuiTime] | [TuiDay] | null;

export function timestampToDateTime(ts: Timestamp | null): DateTimeValue {
  if (!ts) return null;
  const date = ts.toDate();
  return [TuiDay.fromLocalNativeDate(date), TuiTime.fromLocalNativeDate(date)];
}

export function dateTimeToTimestamp(value: DateTimeValue): Timestamp | null {
  if (!value || !value[0]) return null;
  const [day, time] = value;
  const date = day.toLocalNativeDate();
  if (time) date.setHours(time.hours, time.minutes, 0, 0);
  return Timestamp.fromDate(date);
}
