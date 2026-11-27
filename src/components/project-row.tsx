import type { FeaturedProject } from "@/domain/datasheet";
import { ProjectMark } from "./project-mark";
import { ProjectStatus } from "./project-meta";

/** Home-page row for a project: the name links to its full detail, opened in a dialog through the URL hash. */
export function ProjectRow({ project }: { project: FeaturedProject }) {
  return (
    <li className="project-row">
      <div className="project-row-head">
        <h3 className="project-row-title">
          <a className="project-name" href={`#${project.id}`} aria-haspopup="dialog">
            {project.name}
          </a>
        </h3>
        <ProjectStatus project={project} />
      </div>
      <p className="project-row-summary">{project.summary}</p>
      <ProjectMark demo={project.demo} />
    </li>
  );
}
