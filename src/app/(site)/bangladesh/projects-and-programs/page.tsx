import { ProjectsPage, projectsMetadata } from "@/components/projects-page";

export const dynamic = "force-dynamic";
export const generateMetadata = () => projectsMetadata("bangladesh");

export default function Page() {
  return <ProjectsPage country="bangladesh" />;
}
