import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

const fieldBase =
  "w-full rounded-sm border border-line bg-surface px-4 text-base text-ink placeholder:text-muted/60 transition-colors focus:border-success focus:outline-none";

export function Label({
  htmlFor,
  children,
}: {
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 block text-sm font-medium text-ink"
    >
      {children}
    </label>
  );
}

export function FieldError({ message, children }: { message?: string; children?: ReactNode }) {
  const content = message ?? children;
  if (!content) return null;
  return (
    <p role="alert" className="mt-1.5 text-sm text-red-600">
      {content}
    </p>
  );
}

export function Input({
  className,
  ...rest
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`h-12 ${fieldBase} ${className ?? ""}`} {...rest} />;
}

export function Textarea({
  className,
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea className={`min-h-28 py-3 ${fieldBase} ${className ?? ""}`} {...rest} />
  );
}

export function Select({
  className,
  children,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={`h-12 ${fieldBase} ${className ?? ""}`} {...rest}>
      {children}
    </select>
  );
}

export function SubmitButton({
  pending,
  children,
  ...rest
}: { pending: boolean; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-sm bg-navy px-6 font-semibold text-white transition-all duration-200 hover:-translate-y-px hover:shadow-lift active:translate-y-0 disabled:pointer-events-none disabled:opacity-60 sm:w-auto"
      {...rest}
    >
      {pending ? (
        <span
          aria-hidden
          className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
        />
      ) : null}
      {children}
    </button>
  );
}
