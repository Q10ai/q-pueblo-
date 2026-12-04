// Serialized by Playwright into the browser. Explicitly load off-screen lazy images.
// Return diagnostic evidence rather than letting locator.evaluate hang indefinitely.
export async function decodeAuditImage(img, timeoutMs=10000){
 const src=img.getAttribute('src');
 let timer;
 try {
  img.loading='eager';
  await Promise.race([
   img.decode(),
   new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Image decode exceeded '+timeoutMs+'ms: '+src)),timeoutMs);})
  ]);
  return {ok:img.naturalWidth>0&&img.naturalHeight>0,src,width:img.naturalWidth,height:img.naturalHeight};
 } catch(error) {
  return {ok:false,src,error:String(error)};
 } finally {clearTimeout(timer);}
}
