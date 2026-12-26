// El grafo abierto, un archivo por formato. El contenido vive en src/graph/open-graph.ts.
import { defaultRepository as repo } from '../../graph/repository';
import { graphFiles } from '../../graph/open-graph';
export const getStaticPaths = () => [...graphFiles(repo)].map(([archivo, props]) => ({ params: { archivo }, props }));
export const GET = ({ props }: { props: { type: string; body: string } }) => new Response(props.body, { headers: { 'Content-Type': props.type } });
