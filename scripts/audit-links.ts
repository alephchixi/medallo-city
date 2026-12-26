/** Parse every generated HTML; resolve native links, anchors and local resources as URLs. */
import * as fs from 'node:fs';
import * as path from 'node:path';
import {parse} from 'parse5';
import {auditReportPath} from './audit-output';

export interface LinkIssue {kind:'BROKEN_PAGE'|'BROKEN_ANCHOR'|'DUPLICATE_ID'|'BROKEN_RESOURCE';page:string;detail:string}
export interface DistLinkAudit {pagesChecked:number;internalLinks:number;resourcesChecked:number;brokenPages:LinkIssue[];brokenAnchors:LinkIssue[];duplicateIds:LinkIssue[];brokenResources:LinkIssue[]}
interface HtmlNode {attrs?:Array<{name:string;value:string}>;childNodes?:HtmlNode[];tagName?:string}
interface Reference {value:string;resource:boolean}
function inventory(html:string){
  const ids:string[]=[],references:Reference[]=[];
  const visit=(node:HtmlNode)=>{
    const attrs=new Map((node.attrs??[]).map(a=>[a.name,a.value]));
    if(attrs.has('id'))ids.push(attrs.get('id')!);
    if(attrs.has('href'))references.push({value:attrs.get('href')!,resource:node.tagName==='link'});
    for(const name of ['src','poster','data'])if(attrs.has(name)&&(name!=='data'||node.tagName==='object'))references.push({value:attrs.get(name)!,resource:true});
    const srcset=attrs.get('srcset');
    if(srcset&&!srcset.trim().startsWith('data:'))for(const candidate of srcset.split(',')){const value=candidate.trim().split(/\s+/)[0];if(value)references.push({value,resource:true});}
    for(const child of node.childNodes??[])visit(child);
  };
  visit(parse(html) as unknown as HtmlNode);return {ids,references};
}
function htmlFiles(dir:string):string[]{
  return fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry=>{const name=path.join(dir,entry.name);return entry.isDirectory()?htmlFiles(name):entry.name.endsWith('.html')?[name]:[];});
}
const origin='https://medallo.invalid';
function targetFile(root:string,pathname:string):string|null {
  let decoded:string;try{decoded=decodeURIComponent(pathname);}catch{return null;}
  const candidate=path.resolve(root,'.'+decoded),relative=path.relative(root,candidate);
  if(relative==='..'||relative.startsWith('..'+path.sep)||path.isAbsolute(relative))return null;
  if(fs.existsSync(candidate)&&fs.statSync(candidate).isFile())return candidate;
  const index=path.join(candidate,'index.html');return fs.existsSync(index)&&fs.statSync(index).isFile()?index:null;
}
export function auditDistLinks(distDir:string):DistLinkAudit {
  const root=path.resolve(distDir),files=htmlFiles(root);
  const audit:DistLinkAudit={pagesChecked:files.length,internalLinks:0,resourcesChecked:0,brokenPages:[],brokenAnchors:[],duplicateIds:[],brokenResources:[]};
  const docs=new Map(files.map(file=>[file,inventory(fs.readFileSync(file,'utf8'))]));
  const ids=new Map<string,Set<string>>();
  for(const [file,doc] of docs){const known=new Set<string>();for(const id of doc.ids){if(known.has(id))audit.duplicateIds.push({kind:'DUPLICATE_ID',page:path.relative(root,file),detail:`id duplicado '${id}'`});known.add(id);}ids.set(file,known);}
  const redirects=new Set([...docs.keys()].filter(f=>/<html[^>]*\bdata-console-redirect\b/.test(fs.readFileSync(f,'utf8').slice(0,600))));
  for(const [file,doc] of docs){
    const page=path.relative(root,file),base=new URL('/'+page.split(path.sep).join('/'),origin);
    for(const ref of doc.references){
      if(!ref.value||/^(data:|mailto:|tel:)/i.test(ref.value))continue;
      let url:URL;try{url=new URL(ref.value,base);}catch{url=undefined!;}
      if(url&&['http:','https:'].includes(url.protocol)&&url.origin!==origin)continue;
      if(ref.resource)audit.resourcesChecked++;else audit.internalLinks++;
      const target=url&&url.origin===origin?targetFile(root,url.pathname):null;
      if(!target){const issue:LinkIssue={kind:ref.resource?'BROKEN_RESOURCE':'BROKEN_PAGE',page,detail:`destino inexistente o fuera de dist '${ref.value}'`};(ref.resource?audit.brokenResources:audit.brokenPages).push(issue);continue;}
      if(!ref.resource&&url.hash&&target.endsWith('.html')){
        let fragment:string;try{fragment=decodeURIComponent(url.hash.slice(1));}catch{fragment=url.hash.slice(1);}
        // Una página anterior es un reenvío; el resolver lleva su ancla a la consola, no a un id de la página
        if(fragment&&!redirects.has(target)&&!ids.get(target)?.has(fragment))audit.brokenAnchors.push({kind:'BROKEN_ANCHOR',page,detail:`ancla '#${fragment}' inexistente en '${path.relative(root,target)}'`});
      }
    }
  }
  return audit;
}
const isMain=process.argv[1]?.endsWith('audit-links.ts');
if(isMain){
  const result=auditDistLinks(path.resolve(process.cwd(),process.env.MCS_DIST || 'dist')),issues=[...result.brokenPages,...result.brokenAnchors,...result.duplicateIds,...result.brokenResources];
  console.log(`[AUDITORÍA DE ENLACES] ${result.pagesChecked} páginas · ${result.internalLinks} enlaces · ${result.resourcesChecked} recursos locales · ${issues.length} problema(s)`);
  for(const issue of issues.slice(0,30))console.log(`  [${issue.kind}] ${issue.page}: ${issue.detail}`);
  const report=`# Auditoría de enlaces y recursos del HTML generado\n\n**Generado:** ${new Date().toISOString()}\n**Páginas:** ${result.pagesChecked} · **Enlaces:** ${result.internalLinks} · **Recursos:** ${result.resourcesChecked} · **Problemas:** ${issues.length}\n\n${issues.length?issues.map(i=>`- [${i.kind}] ${i.page}: ${i.detail}`).join('\n'):'Sin violaciones.'}\n`;
  fs.writeFileSync(auditReportPath('AUDITORIA_ENLACES'),report,'utf8');if(issues.length)process.exitCode=1;
}
