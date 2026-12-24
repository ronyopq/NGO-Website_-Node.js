import { ProjectsPage, projectsMetadata } from "@/components/projects-page";

export const dynamic = "force-dynamic";
export const generateMetadata = () => projectsMetadata("switzerland");

export default function Page() {
  return <ProjectsPage country="switzerland" />;
}
