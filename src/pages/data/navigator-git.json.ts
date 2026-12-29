import { defaultRepository as repo } from "../../graph/repository";
import { versionRelations } from "../../graph/version-view";
import { gitGraph, GIT_LANES } from "../../graph/git-graph";
import { GIT_OPERATION_LABEL } from "../../domain/editorial";

export const GET = () => {
  const git = gitGraph(repo),
    relations = versionRelations(repo.getAllRelations());
  return new Response(
    JSON.stringify({
      // Sin títulos, fechas ni referencias; llegan con su llave
      commits: git.commits.map(({ title, date, refs, ...c }) => ({ ...c, hash: c.type === "event" ? c.hash : "" })),
      edges: git.edges.map(({ label, ...e }) => e),
      lanes: GIT_LANES,
      versions: git.commits
        .filter((c) => c.lane === 0 && c.type === "node")
        .map((c) => ({ id: c.id, version: c.version })),
      operations: repo
        .getISCExtension()
        ?.relationExtensions.filter((e) => e.gitOperation && relations.some((r) => r.id === e.relationId))
        .map((e) => {
          const r = relations.find((r) => r.id === e.relationId)!;
          return {
            id: r.id,
            a: r.sourceId,
            b: r.targetId,
            label: GIT_OPERATION_LABEL[e.gitOperation!] ?? e.gitOperation,
            kind: e.gitOperation,
          };
        }),
    }),
    { headers: { "Content-Type": "application/json" } },
  );
};
