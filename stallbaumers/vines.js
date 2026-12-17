// Ivy around the page edge: the drawing code from digital-apothecary.org, applied to this one page.
(() => {
const ivyArtwork = new Image();
ivyArtwork.src = '/img/ivy-leaves.webp';
const ivyArtworkReady = ivyArtwork.decode().catch(() => {});

function ivyCurve(points){
  let d=`M${points[0][0]} ${points[0][1]}`;
  for(let i=0;i<points.length-1;i++){
    const p0=points[Math.max(0,i-1)],p1=points[i],p2=points[i+1],p3=points[Math.min(points.length-1,i+2)];
    d+=` C${p1[0]+(p2[0]-p0[0])/6} ${p1[1]+(p2[1]-p0[1])/6} ${p2[0]-(p3[0]-p1[0])/6} ${p2[1]-(p3[1]-p1[1])/6} ${p2[0]} ${p2[1]}`;
  }
  return d;
}

function ivyBranch(width,height,mirror,compact,thread=false){
  const medium=width<1000;
  const edge=(compact?14:medium?24:29)+(thread?3:0),step=compact?85:115,phase=thread?1.8:0;
  const wave=compact?3:medium?8:11;
  const points=[[width/2,height-edge]];
  for(let x=width/2-65,i=0;x>edge+40;x-=75,i++)points.push([x,height-edge+Math.sin(i*1.6+phase)*Math.min(7,wave)]);
  points.push([edge+15,height-edge-4],[edge,height-edge-28]);
  for(let y=height-edge-75,i=0;y>edge+50;y-=step,i++)points.push([edge+Math.sin(i*1.8+phase)*wave,y]);
  points.push([edge,edge+26],[edge+17,edge]);
  for(let x=edge+70,i=0;x<width/2-30;x+=75,i++)points.push([x,edge+Math.sin(i*1.7+phase)*Math.min(7,wave)]);
  points.push([width/2,edge+2]);
  return ivyCurve(points.map(([x,y])=>[mirror?width-x:x,y]));
}

function drawPaperVines(region,decoration){
  const width=Math.round(decoration.clientWidth),height=Math.round(decoration.clientHeight);
  if(width<1||height<1)return;
  const compact=width<600,spacing=compact?54:63;
  const paths=[ivyBranch(width,height,false,compact),ivyBranch(width,height,true,compact)];
  const threads=[ivyBranch(width,height,false,compact,true),ivyBranch(width,height,true,compact,true)];
  decoration.innerHTML=`<svg class="vine-art" viewBox="0 0 ${width} ${height}" aria-hidden="true" focusable="false">${threads.map(d=>`<path class="vine-stem vine-thread" d="${d}" pathLength="1"/>`).join('')}${paths.map(d=>`<path class="vine-stem vine-main-stem" d="${d}" pathLength="1"/>`).join('')}<g class="vine-foliage"></g></svg>`;
  const foliage=decoration.querySelector('.vine-foliage');
  const leaves=[];
  decoration.querySelectorAll('.vine-main-stem').forEach((path,side)=>{
    const length=path.getTotalLength();
    for(let distance=20,i=0;distance<length-15;distance+=spacing,i++){
      const point=path.getPointAtLength(distance),next=path.getPointAtLength(Math.min(length,distance+1));
      const tangent=Math.atan2(next.y-point.y,next.x-point.x)*180/Math.PI;
      const direction=i%2===0?1:-1;
      const angle=tangent+90+direction*(51+(i%3)*9);
      const size=((compact?22:width<1000?36:47)+(i%4)*(compact?2:width<1000?3:4))*1.2;
      const cell=(i+side)%4,x=cell%2*256,y=Math.floor(cell/2)*256;
      const delay=(distance/length*3.45).toFixed(3);
      leaves.push(`<g transform="translate(${point.x.toFixed(2)} ${point.y.toFixed(2)}) rotate(${angle.toFixed(2)})"><g class="vine-leaf" style="--grow-delay:${delay}s"><svg x="${-size/2}" y="${-size*.883}" width="${size}" height="${size}" viewBox="${x} ${y} 256 256" overflow="hidden"><image href="/img/ivy-leaves.webp" width="512" height="512"/></svg></g></g>`);
      if(i%4===2){
        const small=size*.56,branchDelay=(Number(delay)+.16).toFixed(3);
        leaves.push(`<g transform="translate(${point.x.toFixed(2)} ${point.y.toFixed(2)}) rotate(${(angle-direction*68).toFixed(2)})"><path class="vine-tendril" style="--grow-delay:${delay}s" d="M0 0C4-8 8-12 6-18" pathLength="1"/><g transform="translate(6 -18) rotate(24)"><g class="vine-leaf" style="--grow-delay:${branchDelay}s"><svg x="${-small/2}" y="${-small*.883}" width="${small}" height="${small}" viewBox="256 256 256 256" overflow="hidden"><image href="/img/ivy-leaves.webp" width="512" height="512"/></svg></g></g></g>`);
      }
      if(i%3===1){
        leaves.push(`<g transform="translate(${point.x.toFixed(2)} ${point.y.toFixed(2)}) rotate(${(angle+direction*45).toFixed(2)})"><path class="vine-tendril" style="--grow-delay:${delay}s" d="M0 0C-8-7 10-18 4-27S-7-25-3-21" pathLength="1"/></g>`);
      }
    }
  });
  foliage.innerHTML=leaves.join('');
}


const region = document.querySelector('main.page');
if (!region) return;
region.classList.add('paper-vines');
const decoration = document.createElement('div');
decoration.className = 'vine-decoration';
decoration.setAttribute('aria-hidden', 'true');
region.prepend(decoration);
let size = '';
new ResizeObserver(() => {
  const now = `${region.clientWidth}:${region.clientHeight}`;
  if (now !== size) { size = now; drawPaperVines(region, decoration); }
}).observe(region);
ivyArtworkReady.then(() => {
  region.classList.add('vines-growing');
  setTimeout(() => region.classList.add('vines-grown'), 4500);
});
})();
