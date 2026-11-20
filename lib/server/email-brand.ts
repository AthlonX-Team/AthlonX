// Logo horizontal de AthlonX para los correos. Va en PNG y con URL absoluta: Gmail y la mayoría
// de los clientes de correo no muestran SVG. Es el mismo archivo que usan el menú y el pie del sitio.
export function emailLogoHtml() {
  const base = (process.env.APP_URL || 'https://athlonx.world').replace(/\/$/, '')
  return `<img src="${base}/Logo/Horizontal-claro.png" width="180" height="79" alt="AthlonX" style="display:block;width:180px;height:auto;border:0;margin:0 0 20px">`
}
