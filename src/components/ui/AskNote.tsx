import { getTranslations } from "next-intl/server";
import { Ink } from "@/components/motion/Ink";
import { SUPPORT_URL } from "@/lib/site";

export async function AskNote() {
  const t = await getTranslations("FAQ");
  return (
    <div data-ink="" className="taped ink-drop w-fit max-w-72 -rotate-2 transition-[rotate] duration-300 hover:rotate-0 px-6 pt-6 pb-3">
      <svg aria-hidden="true" viewBox="0 0 60 70" fill="none" stroke="#3a55c9" strokeWidth="4" strokeLinecap="round" className="float-right ml-4 w-9 rotate-6">
        <Ink d="M13 20C13 5 44 2 46 19C48 33 28 32 29 47M29 60l.5 1" at={620} total={620} />
      </svg>
      <p className="font-bold leading-6">{t("ask")}</p>
      <a href={SUPPORT_URL} className="inline-flex min-h-11 items-center font-bold text-[#a82652] underline underline-offset-4">{t("support")}</a>
    </div>
  );
}
