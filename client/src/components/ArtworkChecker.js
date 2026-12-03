import React, { useEffect, useRef, useState } from 'react';

const demo = { url: '/examples/ridgeline.png', name: 'ridgeline', width: 1200, height: 800 };
const presets = [
  { label: 'banner', name: 'banner', width: 2660, height: 1140, placement: 'the wide image at the top of your artist page on a computer.' },
  { label: 'avatar', name: 'profile picture', width: 750, height: 750, placement: 'the artist photo listeners see on your mobile profile and in search.' }
];
const guidelines = 'https://support.spotify.com/dm/artists/article/artist-image-guidelines/';
const placements = 'https://support.spotify.com/gm/artists/article/managing-your-artist-images-on-spotify/';

export function CropGuide() {
  return <article className="crop-guide">
    <h1>framing one image for a banner and an avatar</h1>
    <p>in ridgeline, our original 1200 × 800 illustration, the sun sits three quarters of the way across the frame. it gives us a fixed point for comparing two crops.</p>
    <img src={demo.url} width="1200" height="800" alt="a pale orange sun above layered green hills, toward the right of the frame" />
    <h2>start with the square</h2>
    <p>a centered 800 × 800 crop starts at column 200 and ends at column 999. the sun fits inside the square, but its top-right edge is close to the circular mask. move the horizontal framing to 100% to start at column 400. the sun now sits closer to the middle of the avatar. the png export keeps the square corners so you can use the same file in a square layout.</p>
    <h2>then check the wide header</h2>
    <p>a 7:3 crop uses the full width and about 514 of the 800 rows. centering it removes about 143 rows from each edge. moving the vertical framing all the way down starts the crop near row 286 and cuts through the sun. move it back up until the full disk and enough sky are visible.</p>
    <p>spotify uses the avatar at the top of the mobile artist profile and beside the artist’s name in search. the circle preview helps you check a tight crop. for the examples above, use 1× zoom and the sliders under “move crop with sliders”. the desktop and web profiles use the wide header, which also appears in now playing on smart tvs. actual framing varies by surface. <a href={placements}>where spotify displays each image</a></p>
    <p>the maker exports the square at 750 × 750 pixels and the header at 2660 × 1140 pixels. in this example, the banner crop needs enlargement to reach that size. for sharper edges, start with a larger original. upload only images you have rights to use. spotify asks artists to avoid text, ads, busy backgrounds and release or tour promotions. <a href={guidelines}>spotify’s artist image guidelines</a></p>
    <p><a href="/maker">try both crops in the artwork checker</a></p>
  </article>;
}

function CropEditor({ preset, active }) {
  const { label, name, width, height, placement } = preset;
  const preview = useRef(null);
  const drag = useRef(null);
  const [zoom,setZoom] = useState(1);
  const [round,setRound] = useState(false);
  const [file,setFile] = useState(null);
  const [source,setSource] = useState(demo);
  const [error,setError] = useState('');
  const [x,setX] = useState(50);
  const [y,setY] = useState(50);
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { setSource({url, name:file.name, width:img.naturalWidth, height:img.naturalHeight, bytes:file.size}); setError(''); };
    img.onerror = () => setError('this image could not be opened. choose a jpeg, png, gif, or webp file.');
    img.src = url;
    return () => { img.onload = img.onerror = null; URL.revokeObjectURL(url); };
  },[file]);
  function changeFile(event) {
    const next = event.target.files[0];
    if (!next) return;
    event.target.value = '';
    setFile(next);
    setSource(demo); setError(''); setX(50); setY(50); setZoom(1);
  }
  const w = Math.min(source.width, source.height * width / height) / zoom;
  const h = w * height / width;
  const horizontal = source.width - w > 0.001;
  const vertical = source.height - h > 0.001;
  const enlarged = w < width || h < height;
  function startDrag(event) {
    if (!event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id:event.pointerId, left:event.clientX, top:event.clientY, x, y };
  }
  function moveDrag(event) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    const frame = event.currentTarget.getBoundingClientRect();
    const clamp = value => Math.max(0, Math.min(100, value));
    if (horizontal) setX(clamp(start.x - (event.clientX-start.left) * 100 / (frame.width * (source.width/w-1))));
    if (vertical) setY(clamp(start.y - (event.clientY-start.top) * 100 / (frame.height * (source.height/h-1))));
  }
  function exportCrop() {
    const img = preview.current;
    if (!img.complete || !img.naturalWidth) { setError('wait for the image to load, then try again.'); return; }
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    canvas.getContext('2d').drawImage(img,(source.width-w)*x/100,(source.height-h)*y/100,w,h,0,0,canvas.width,canvas.height);
    canvas.toBlob(blob => {
      if (!blob) { setError('the browser could not export this image. try a smaller file.'); return; }
      if (blob.size > 20000000) { setError('the png exceeds spotify’s 20 megabyte limit. choose a simpler image.'); return; }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = source.name.replace(/\.[^.]+$/,'') + '-' + label + '.png'; a.click();
      setTimeout(() => URL.revokeObjectURL(url),60000);
    },'image/png');
  }
  return <div hidden={!active} className="crop-editor">
    <p className="form-hint">{placement}</p>
    <label className="crop-file device-toggle">
      <span>{file ? 'choose another ' : 'choose a '}{name}</span>
      <input type="file" accept="image/jpeg,image/png,image/gif,image/webp" onChange={changeFile}/>
    </label>
    {error && <p role="alert">{error}</p>}
    {label === 'avatar' && <div className="device-selector crop-mask" role="group" aria-label="preview shape">
      <button type="button" className={'device-toggle'+(!round?' active':'')} aria-pressed={!round} onClick={()=>setRound(false)}>mobile profile</button>
      <button type="button" className={'device-toggle'+(round?' active':'')} aria-pressed={round} onClick={()=>setRound(true)}>circle crop</button>
    </div>}
    <figure>
      <div className={'crop-frame crop-'+label+(round?' crop-round':'')} onPointerDown={startDrag} onPointerMove={moveDrag}
        onLostPointerCapture={()=>{drag.current=null;}}>
        <img ref={preview} src={source.url} draggable={false} alt={name+' crop preview'} style={{
          width:100*source.width/w+'%', height:100*source.height/h+'%',
          left:-(source.width/w-1)*x+'%', top:-(source.height/h-1)*y+'%'
        }}/>
      </div>
      <figcaption aria-live="polite">
        <div>{source === demo ? 'original demo image' : 'original image · ' + source.name} · {source.width} × {source.height} px</div>
        <div>{name} download · {width} × {height} px</div>
      </figcaption>
    </figure>
    {label === 'avatar' && !round && <p className="form-hint">spotify may crop this photo differently depending on the phone’s screen.</p>}
    <p className="form-hint">drag the photo to frame it. zoom in for a tighter crop.</p>
    <label className="form-label">zoom · {zoom.toFixed(1)}×<input type="range" min="1" max="3" step="0.1" value={zoom} onChange={e=>setZoom(Number(e.target.value))}/></label>
    <details><summary>move crop with sliders</summary>
    {horizontal && <label className="form-label">move crop left or right<input type="range" min="0" max="100" value={x} onChange={e=>setX(Number(e.target.value))}/></label>}
    {vertical && <label className="form-label">move crop up or down<input type="range" min="0" max="100" value={y} onChange={e=>setY(Number(e.target.value))}/></label>}
    {!horizontal && !vertical && <p>the whole image fits. zoom in to reposition it.</p>}
    </details>
    <button type="button" className="copy-link-btn" onClick={()=>{setZoom(1);setX(50);setY(50);}}>reset crop</button>
    <p>{enlarged ? 'this crop needs enlarging and may look soft.' : 'this image is large enough for the export.'} {label === 'avatar' && 'the file saves as a square.'}</p>
    <button className="download-btn" type="button" disabled={Boolean(file) && source === demo} onClick={exportCrop}>download {name}</button>
  </div>;
}

export default function ArtworkChecker() {
  const [selected,setSelected] = useState('banner');
  return <section className="checker" id="artwork-checker" aria-labelledby="checker-title">
    <h2 id="checker-title">banner and profile picture maker</h2>
    <div className="device-selector" role="group" aria-label="choose what to make">
      {presets.map(preset => <button key={preset.label} className={selected === preset.label ? 'device-toggle active' : 'device-toggle'} type="button" aria-pressed={selected === preset.label} onClick={()=>setSelected(preset.label)}>{preset.name}</button>)}
    </div>
    {presets.map(preset => <CropEditor key={preset.label} preset={preset} active={selected === preset.label}/>)}
    <details><summary>where does spotify show these images?</summary><p>the phone app shows your profile picture at the top of your artist page. the desktop app and web player show your banner there. spotify can also show that banner on a smart tv while your music plays. <a href={placements}>spotify’s device guide</a></p></details>
    <a href="/guides/artwork-crops">crop examples and image requirements</a>
  </section>;
}
