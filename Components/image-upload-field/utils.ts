'use client'

export function readSize(url: string) {
  return new Promise<{ width: number; height: number }>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight })
    image.onerror = () => reject(new Error('No se pudo leer esa imagen. Prueba con JPG, PNG o WebP.'))
    image.src = url
  })
}

// Sube una imagen: el usuario ajusta el encuadre y el navegador la comprime antes de enviarla.
