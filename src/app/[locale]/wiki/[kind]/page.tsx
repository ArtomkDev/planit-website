import { notFound } from "next/navigation";
import {
  isLegalDocumentKind,
  legalDocumentOrder,
} from "@/content/legal-documents";
import {
  getLegalDocumentMetadata,
  LegalDocumentRoute,
} from "@/components/legal/LegalDocumentRoute";

export const dynamicParams = false;

export function generateStaticParams() {
  return legalDocumentOrder.map((kind) => ({ kind }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; kind: string }>;
}) {
  const { locale, kind } = await params;
  if (!isLegalDocumentKind(kind)) notFound();
  return getLegalDocumentMetadata(Promise.resolve({ locale }), kind);
}

export default async function LegalWikiDocumentPage({
  params,
}: {
  params: Promise<{ locale: string; kind: string }>;
}) {
  const { locale, kind } = await params;
  if (!isLegalDocumentKind(kind)) notFound();
  return <LegalDocumentRoute params={Promise.resolve({ locale })} kind={kind} />;
}
