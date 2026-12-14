export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-[calc(100vh-4rem)] w-full flex items-center justify-center bg-secondary px-4 py-12">
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}
