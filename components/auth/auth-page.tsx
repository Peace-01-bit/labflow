import { BeakerIcon } from "@/components/icons";

export function AuthPage({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary-soft via-primary-faint to-white px-4 py-8">
      <div className="w-full max-w-md">
        <div className="mb-6 sm:mb-8 flex flex-col items-center text-center">
          <span className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-card bg-gradient-to-br from-sky-500 to-primary text-white shadow-lg shadow-primary-soft">
            <BeakerIcon className="h-7 w-7 sm:h-8 sm:w-8" />
          </span>
          <h1 className="mt-3 sm:mt-4 text-xl sm:text-2xl font-bold text-text">LabFlow</h1>
          <p className="text-xs sm:text-sm text-muted">Laboratory Operations Intelligence</p>
        </div>

        <div className="rounded-card border border-border bg-surface p-5 shadow-card sm:p-8">
          <h2 className="text-base sm:text-lg font-semibold text-text">{title}</h2>
          <p className="mt-1 text-xs sm:text-sm text-muted">{subtitle}</p>
          <div className="mt-4 sm:mt-6">{children}</div>
        </div>

        {footer && (
          <p className="mt-5 sm:mt-6 text-center text-xs sm:text-sm text-muted">{footer}</p>
        )}
      </div>
    </div>
  );
}
