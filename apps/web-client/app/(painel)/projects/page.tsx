import { redirect } from "next/navigation";

/** Não há lista de projectos: troca-se de projecto no próprio editor. */
export default function ProjectsPage() {
  redirect("/dashboard");
}
