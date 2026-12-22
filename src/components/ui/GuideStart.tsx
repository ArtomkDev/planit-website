import { ArrowRight, Hash, PencilSimple, Scan, ChatText } from "@phosphor-icons/react/ssr";
import { getTranslations } from "next-intl/server";
import { ChatSketch, PenNumber, ScanSketch } from "./GuideSketches";
import { GuideStep } from "./GuideStep";
import { APP_URL, ASSISTANT_URL } from "@/lib/site";

const choices = [
  { id: "scan", label: "photo", Icon: Scan },
  { id: "assistant", label: "chat", Icon: ChatText },
  { id: "code", label: "byCode", Icon: Hash },
  { id: "create", label: "manually", Icon: PencilSimple },
] as const;

export async function GuideStart() {
  const guide = await getTranslations("Guide");
  const hero = await getTranslations("Hero");

  return (
    <>
      <nav aria-label={guide("jump")} className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {choices.map(({ id, label, Icon }) => (
          <a key={id} href={`#${id}`} className="section-link py-3 text-center">
            <Icon weight="bold" size={22} className="text-brand-strong" aria-hidden="true" />{guide(label)}
          </a>
        ))}
      </nav>
      <GuideStep id="scan" titleId="scan-title" sketch={<ScanSketch />}>
        <h2 id="scan-title" className="text-2xl font-bold tracking-tight">{guide("scan")}</h2>
        <ol data-ink="" className="my-4 grid gap-3">
          {(["scanFirst", "scanFile", "scanCheck"] as const).map((key, index) => (
            <li key={key} className="flex items-start gap-3">
              <PenNumber number={index + 1} />
              <span className="leading-7">{guide(key)}</span>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-sm leading-6 text-site-muted">{guide("conditions")}</p>
        <a href={APP_URL} className="planit-press mt-4 inline-flex min-h-12 items-center gap-2 rounded-2xl bg-site-text px-4 font-bold text-site-bg">
          {guide("scanAction")}<ArrowRight aria-hidden="true" size={18} />
        </a>
      </GuideStep>
      <GuideStep id="assistant" titleId="assistant-title" sketch={<ChatSketch />}>
        <h2 id="assistant-title" className="text-2xl font-bold tracking-tight">{guide("assistant")}</h2>
        <p className="mt-3 leading-7 text-site-muted">{guide("assistantSteps")}</p>
        <p className="mt-3 text-sm leading-6 text-site-muted">{hero("assistant.note")}</p>
        <a href={ASSISTANT_URL} className="mt-3 inline-flex min-h-11 items-center font-bold text-brand-strong underline underline-offset-4">{hero("examples.open")}</a>
      </GuideStep>
    </>
  );
}
