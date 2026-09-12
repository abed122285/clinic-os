import { redirect } from "next/navigation";
import { getSession } from "@/server/auth/session";
import { getUserById } from "@/server/data/seed";
import { can } from "@/server/auth/permissions";
import { getAIProvider } from "@/server/ai/provider-factory";
import { EmptyState } from "@/components/ui/EmptyState";
import { AiPlayground } from "@/components/app/entities/AiPlayground";
import { getServerTranslation } from "@/lib/i18n/server";

export const metadata = {
  title: "AI Receptionist Playground",
  robots: { index: false, follow: false },
};

export default async function AiPlaygroundPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const user = await getUserById(session.sub);
  if (!user) redirect("/login");

  const { t } = await getServerTranslation();

  if (!can(user.role, "ai.view")) {
    return (
      <EmptyState
        tone="restricted"
        title={t.ai.accessRestrictedTitle}
        body={t.ai.accessRestrictedBody}
      />
    );
  }

  const provider = getAIProvider();

  return (
    <div>
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-ink">{t.ai.title}</h1>
        <p className="mt-1 text-sm text-muted">
          {t.ai.subtitle}
        </p>
      </header>

      <div className="mt-5 rounded-md border border-line bg-navy p-4 text-sm leading-relaxed text-white/85 shadow-float">
        {t.ai.environmentNotice}
      </div>

      <div className="mt-6">
        <AiPlayground
          providerInfo={{ name: provider.name, configured: provider.configured }}
        />
      </div>
    </div>
  );
}
