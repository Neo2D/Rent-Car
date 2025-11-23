# Imágenes del Landing Page de CarGo!

Este directorio contiene las imágenes utilizadas en el landing page.

## Imágenes Actuales

El landing page actualmente utiliza imágenes desde URLs externas:

### 1. Hero Section - Toyota RAV4 Azul
- **Ubicación en el código**: `app/landing/page.tsx` (Hero Section)
- **URL actual**: `https://images.dealer.com/ddc/vehicles/2024/Toyota/RAV4/SUV/still/front-left/2024_76.png`
- **Descripción**: SUV Toyota RAV4 azul para la sección principal

### 2. Sección "Por Qué Elegirnos" - Audi Negro Deportivo
- **Ubicación en el código**: `app/landing/page.tsx` (Why Choose Us Section)
- **URL actual**: `https://www.pngall.com/wp-content/uploads/11/Audi-Car-PNG-Picture.png`
- **Descripción**: Audi deportivo negro para la sección de servicios

## Cómo Reemplazar con Imágenes Locales

Si deseas usar imágenes locales en lugar de URLs externas:

1. **Coloca tus imágenes en este directorio** (`public/images/`)
   - Ejemplo: `toyota-rav4.png`
   - Ejemplo: `audi-negro.png`

2. **Actualiza las rutas en el código**:
   ```tsx
   // En app/landing/page.tsx
   
   // Para el Hero Section:
   src="/images/toyota-rav4.png"
   
   // Para la sección "Por Qué Elegirnos":
   src="/images/audi-negro.png"
   ```

3. **Recomendaciones para las imágenes**:
   - Formato: PNG con fondo transparente
   - Tamaño recomendado: 1200-2000px de ancho
   - Peso: Menor a 500KB (optimizar para web)
   - Vista: 3/4 frontal del vehículo

## Optimización de Imágenes

Para optimizar las imágenes antes de subirlas:

```bash
# Usando ImageMagick (si lo tienes instalado)
convert input.png -resize 1600x1600 -quality 85 output.png

# O usando herramientas online como:
# - TinyPNG (https://tinypng.com/)
# - Squoosh (https://squoosh.app/)
```

## Notas

- Las imágenes en `public/` son accesibles directamente desde la raíz del sitio
- Next.js optimiza automáticamente las imágenes si usas el componente `<Image>` de `next/image`
- Para mejor rendimiento, considera convertir imágenes grandes a WebP

