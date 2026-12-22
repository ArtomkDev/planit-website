import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import type { ReactNode } from "react";
import type messages from "@/i18n/locales/en.json";

// Server Components can still use the entire dictionary. Only serialize the
// namespaces read by Client Components inside this provider.
export async function ClientMessages({ locale, namespaces, children }: {
  locale: string;
  namespaces: (keyof typeof messages)[];
  children: ReactNode;
}) {
  const dictionary = await getMessages({ locale });
  const selected = Object.fromEntries(namespaces.map(key => [key, dictionary[key]]));
  return <NextIntlClientProvider messages={selected} locale={locale}>{children}</NextIntlClientProvider>;
}
