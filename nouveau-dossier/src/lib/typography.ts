/**
 * French typography for text coming from the data (FAQ, news, offers): the
 * space before ? ! : ; becomes a no-break space, so the sign never starts a
 * line on its own ("estimer / ? Nous").
 */
export function frenchSpacing(text: string): string {
  return text.replace(/ ([?!:;])/g, " $1");
}
