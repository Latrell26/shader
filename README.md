# Signature Hero: Fullscreen Aurora Shader

A standalone Next.js (App Router) hero section featuring a custom GLSL aurora fragment shader rendered fullscreen with Three.js and React Three Fiber.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- `three` + `@react-three/fiber`

## Responsible Shipping

Reduced motion: renders one static frame with the same palette and no animation loop; pixel ratio is capped at 2 and rendering pauses when the tab is hidden.

## Local Development

```bash
npm install
npm run dev
```
