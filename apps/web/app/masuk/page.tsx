import { AuthForm } from "../auth-form";

export default async function Page({ searchParams }: PageProps<"/masuk">) {
  return <AuthForm mode="masuk" linkFailed={"gagal" in (await searchParams)} />;
}
