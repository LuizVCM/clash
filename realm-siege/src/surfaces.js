import * as T from 'three';
// Locally generated QHD PBR textures, cached and shared across all meshes.
const cache=new Map(),loader=new T.TextureLoader();
function load(kind,channel,color){const t=loader.load(`${import.meta.env?.BASE_URL??'/'}textures/${kind}-${channel}.webp`);t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;return t;}
export function surface(kind){if(!cache.has(kind))cache.set(kind,{map:load(kind,'color',true),normalMap:load(kind,'normal',false),roughnessMap:load(kind,'rough',false)});return cache.get(kind);}
export function applySurface(mat,kind){Object.assign(mat,surface(kind));mat.normalScale.set(.65,.65);mat.needsUpdate=true;return mat;}
export function groundSurface(color,biome){const m=new T.MeshStandardMaterial({color,roughness:1});applySurface(m,['soil','sand','snow','soil','lava'][biome]);return m;}
