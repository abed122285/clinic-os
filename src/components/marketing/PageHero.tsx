import { Container, Eyebrow } from "@/components/ui/Layout";

export function PageHero({
  eyebrow,
  title,
  sub,
}: {
  eyebrow: string;
  title: string;
  sub?: string;
}) {
  return (
    <div className="border-b border-line bg-surface">
      <Container>
        <div className="mx-auto max-w-3xl py-16 text-center md:py-24">
          <Eyebrow center>{eyebrow}</Eyebrow>
          <h1 className="mt-4 text-balance text-4xl font-bold tracking-tight text-ink md:text-[56px] md:leading-[1.08]">
            {title}
          </h1>
          {sub ? (
            <p className="mx-auto mt-5 max-w-2xl text-pretty text-lg text-muted">
              {sub}
            </p>
          ) : null}
        </div>
      </Container>
    </div>
  );
}
