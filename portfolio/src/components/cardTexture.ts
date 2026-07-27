import * as THREE from 'three'
import { profile } from '../data'

const WIDTH = 440
const HEIGHT = 640

const roundedRect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function paint(ctx: CanvasRenderingContext2D, photo?: HTMLImageElement) {
  ctx.clearRect(0, 0, WIDTH, HEIGHT)

  roundedRect(ctx, 6, 6, WIDTH - 12, HEIGHT - 12, 34)
  ctx.fillStyle = '#0f1522'
  ctx.fill()
  ctx.strokeStyle = 'rgba(0,255,200,0.45)'
  ctx.lineWidth = 3
  ctx.stroke()

  ctx.font = '600 20px "JetBrains Mono", monospace'
  ctx.fillStyle = '#00ffc8'
  ctx.textAlign = 'left'
  ctx.fillText('STAFF ID', 40, 62)
  ctx.textAlign = 'right'
  ctx.fillStyle = '#a78bfa'
  ctx.fillText(profile.id, WIDTH - 40, 62)

  const size = 210
  const px = (WIDTH - size) / 2
  const py = 100
  ctx.save()
  roundedRect(ctx, px, py, size, size, 28)
  ctx.clip()
  if (photo) {
    ctx.drawImage(photo, px, py, size, size)
  } else {
    ctx.fillStyle = '#212a3e'
    ctx.fillRect(px, py, size, size)
  }
  ctx.restore()
  ctx.strokeStyle = 'rgba(255,255,255,0.14)'
  ctx.lineWidth = 2
  roundedRect(ctx, px, py, size, size, 28)
  ctx.stroke()

  ctx.textAlign = 'center'
  ctx.fillStyle = '#ffffff'
  ctx.font = '700 40px "Space Grotesk", sans-serif'
  ctx.fillText(profile.name, WIDTH / 2, py + size + 66)

  ctx.fillStyle = '#00ffc8'
  ctx.font = '500 21px "JetBrains Mono", monospace'
  profile.role.split(' · ').forEach((line, index) => {
    ctx.fillText(line, WIDTH / 2, py + size + 108 + index * 30)
  })

  ctx.strokeStyle = 'rgba(255,255,255,0.12)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(40, HEIGHT - 78)
  ctx.lineTo(WIDTH - 40, HEIGHT - 78)
  ctx.stroke()

  ctx.font = '400 19px "JetBrains Mono", monospace'
  ctx.textAlign = 'left'
  ctx.fillStyle = '#94a3b8'
  ctx.fillText(profile.location, 40, HEIGHT - 44)
  ctx.textAlign = 'right'
  ctx.fillStyle = '#a78bfa'
  ctx.fillText('◍ active', WIDTH - 40, HEIGHT - 44)
}

/** Draws the ID card face onto a canvas so it can be mapped onto a real 3D mesh. */
export function createCardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d')!
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8

  paint(ctx)

  const photo = new Image()
  photo.crossOrigin = 'anonymous'
  photo.onload = () => {
    paint(ctx, photo)
    texture.needsUpdate = true
  }
  photo.src = profile.photo

  // Re-paint once webfonts land so the card doesn't keep fallback metrics.
  document.fonts?.ready.then(() => {
    paint(ctx, photo.complete ? photo : undefined)
    texture.needsUpdate = true
  })

  return texture
}

export const CARD_ASPECT = WIDTH / HEIGHT
