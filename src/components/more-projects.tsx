import { FEATURED } from "@/content/featured";
import { GITHUB_REPOS_URL } from "@/content/profile";
import { PROJECTS } from "@/content/projects";
import { replayFor } from "@/content/replays";
import { LinkArrow } from "./link-arrow";
import { MoreFold } from "./more-fold";
import { MoreProjectDetail } from "./more-project-detail";
import { ProjectDialog } from "./project-dialog";

const FEATURED_REPOS = new Set(FEATURED.map((project) => project.repo));
const MORE = PROJECTS.filter((project) => !FEATURED_REPOS.has(project.repo)).map((project) => ({
  project,
  replay: replayFor(project.repo),
}));

/** More repos, folded under the featured ones until asked for; each row opens a replay pop-up. The rest are on
    GitHub. The dialogs stay outside the fold, so a direct link opens one while the list is closed. */
export function MoreProjects() {
  return (
    <>
      <MoreFold
        summary={
          <>
            <span className="more-toggle-closed">View more projects</span>
            <span className="more-toggle-open">View fewer projects</span>
            <svg className="more-chevron" viewBox="0 0 12 12" aria-hidden="true">
              <path d="M3 4.5 6 7.5 9 4.5" />
            </svg>
          </>
        }
      >
        <ul>
          {MORE.map(({ project, replay }) => (
            <li key={project.repo} className="more-item">
              <a className="more-name" href={`#${replay.id}`} aria-haspopup="dialog">
                {project.name}
              </a>
              <span className="more-desc">{project.function}</span>
              <span className="more-arrow" aria-hidden="true">
                →
              </span>
            </li>
          ))}
        </ul>
        <a className="more-all" href={GITHUB_REPOS_URL} target="_blank" rel="noopener noreferrer">
          All projects on GitHub
          <LinkArrow />
        </a>
      </MoreFold>
      {MORE.map(({ project, replay }) => (
        <ProjectDialog key={replay.id} id={replay.id} compact>
          <MoreProjectDetail project={project} replay={replay} />
        </ProjectDialog>
      ))}
    </>
  );
}
