import LoginPage from "@/components/forms/LoginForm";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const oauthError =
    typeof params.error === "string" ? params.error : undefined;

  return (
    <div>
      <LoginPage oauthError={oauthError} />
    </div>
  );
}
