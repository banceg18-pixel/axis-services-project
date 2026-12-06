/**
 * Online booking (contact page): when a call can be booked, in the company's
 * time zone. Every call lasts `slotMinutes` and starts on that grid, inside
 * `hours`, on `weekdays` — and only when the company's Google Calendar is free.
 * The hours shown on the site (`site.availability` in the content) match these.
 */
export const booking = {
  timeZone: 'Europe/Paris',
  /** ISO weekdays open for calls: 1 = Monday … 7 = Sunday */
  weekdays: [1, 2, 3, 4, 5],
  /** opening hours, local time: calls start every `slotMinutes` within each range */
  hours: [['08:00', '19:00']] as [string, string][],
  slotMinutes: 30,
  /** a call can be booked this long in advance at the latest */
  minNoticeHours: 4,
  /** …and until the end of the month this many months after the current one
      (the calendar shows each month whole: in October, until 31 December) */
  horizonMonths: 2,
};

export const meetingModes = ['meet', 'phone'] as const;
export type MeetingMode = (typeof meetingModes)[number];

/** what a client can say their project is about (several at once; labels in the content) */
export const projectNeeds = ['presence', 'automation', 'apps', 'ai', 'data', 'other'] as const;
export type ProjectNeed = (typeof projectNeeds)[number];

/** when they would like it done (labels in the content) */
export const projectTimelines = ['asap', 'month', 'quarter', 'later', 'unsure'] as const;
export type ProjectTimeline = (typeof projectTimelines)[number];

/**
 * Documents a client can join to a booking. They go from the browser straight
 * into the booking's folder on the company's Google Drive (never through the
 * site's server), so their size isn't bound by the host's request limit.
 */
export const uploads = {
  maxFiles: 5,
  maxMegabytes: 15,
  /** by extension: documents, spreadsheets, slides, images, archives */
  extensions: [
    'pdf', 'doc', 'docx', 'odt', 'rtf', 'txt', 'md',
    'xls', 'xlsx', 'ods', 'csv',
    'ppt', 'pptx', 'odp', 'key',
    'png', 'jpg', 'jpeg', 'webp', 'gif', 'heic',
    'zip',
  ],
};
