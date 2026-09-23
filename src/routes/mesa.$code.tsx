import { createFileRoute } from "@tanstack/react-router";
import { MesaApp } from "@/components/mesa-app";

export const Route = createFileRoute("/mesa/$code")({
  component: MesaPage,
});

function MesaPage() {
  const { code } = Route.useParams();
  return <MesaApp key={code} code={code} />;
}
