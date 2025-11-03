const MILLISECONDS_PER_DAY = 86400000; // 24 * 60 * 60 * 1000

export const dateUtils = {
  format(date, format = 'yyyy-MM-dd') {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const day = d.getDate();
    const hours = d.getHours();
    const minutes = d.getMinutes();
    const seconds = d.getSeconds();

    const formatMap = {
      yyyy: year.toString(),
      MM: month.toString().padStart(2, '0'),
      M: month.toString(),
      dd: day.toString().padStart(2, '0'),
      d: day.toString(),
      HH: hours.toString().padStart(2, '0'),
      H: hours.toString(),
      mm: minutes.toString().padStart(2, '0'),
      m: minutes.toString(),
      ss: seconds.toString().padStart(2, '0'),
      s: seconds.toString(),
    };

    return format.replace(
      /yyyy|MM|M|dd|d|HH|H|mm|m|ss|s/g,
      match => formatMap[match]
    );
  },

  formatRelative(date) {
    const now = new Date();
    const d = new Date(date);
    const diffInMilliseconds = now.getTime() - d.getTime();
    const diffInSeconds = Math.floor(diffInMilliseconds / 1000);
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInSeconds < 60) return 'just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInDays < 7) return `${diffInDays}d ago`;
    
    return this.format(date);
  },

  addDays(date, days) {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    return d;
  },

  subtractDays(date, days) {
    return this.addDays(date, -days);
  },

  isSameDay(date1, date2) {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    return (
      d1.getFullYear() === d2.getFullYear() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getDate() === d2.getDate()
    );
  },

  startOfDay(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  },

  endOfDay(date) {
    const d = new Date(date);
    d.setHours(23, 59, 59, 999);
    return d;
  },

  startOfWeek(date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day;
    return this.startOfDay(new Date(d.setDate(diff)));
  },

  endOfWeek(date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + 6;
    return this.endOfDay(new Date(d.setDate(diff)));
  },

  startOfMonth(date) {
    return new Date(new Date(date).setDate(1));
  },

  endOfMonth(date) {
    const d = new Date(date);
    return new Date(d.getFullYear(), d.getMonth() + 1, 0);
  },

  getDaysBetween(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const timeDiff = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(timeDiff / MILLISECONDS_PER_DAY);
  }
};