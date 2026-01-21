import { format, addDays, subDays, addMonths, subMonths, parseISO } from 'date-fns';

export class DateHelpers {
  static formatDate(date: Date, formatStr: string = 'yyyy-MM-dd'): string {
    return format(date, formatStr);
  }

  static formatDateTime(date: Date, formatStr: string = 'yyyy-MM-dd HH:mm:ss'): string {
    return format(date, formatStr);
  }

  static getTodayFormatted(formatStr: string = 'yyyy-MM-dd'): string {
    return this.formatDate(new Date(), formatStr);
  }

  static getYesterdayFormatted(formatStr: string = 'yyyy-MM-dd'): string {
    return this.formatDate(subDays(new Date(), 1), formatStr);
  }

  static getTomorrowFormatted(formatStr: string = 'yyyy-MM-dd'): string {
    return this.formatDate(addDays(new Date(), 1), formatStr);
  }

  static addDaysToToday(days: number): Date {
    return addDays(new Date(), days);
  }

  static subtractDaysFromToday(days: number): Date {
    return subDays(new Date(), days);
  }

  static addMonthsToToday(months: number): Date {
    return addMonths(new Date(), months);
  }

  static subtractMonthsFromToday(months: number): Date {
    return subMonths(new Date(), months);
  }

  static parseISODate(dateString: string): Date {
    return parseISO(dateString);
  }

  static getTimestamp(): number {
    return Date.now();
  }

  static getISOString(): string {
    return new Date().toISOString();
  }
}
