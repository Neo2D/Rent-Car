# Instrucciones para Agregar Imágenes al Landing Page

## 📸 Imágenes Requeridas

Para que las imágenes se muestren correctamente en el landing page, necesitas agregar dos imágenes en este directorio:

### 1. Toyota RAV4 Azul (Hero Section)
- **Nombre del archivo**: `toyota-rav4.png`
- **Ubicación**: `/public/images/toyota-rav4.png`
- **Uso**: Se muestra en la sección principal (hero section) del landing page
- **Requisitos IMPORTANTES**:
  - **Formato**: PNG con fondo completamente transparente (NO fondo negro, blanco o de color)
  - **Contenido**: Solo el vehículo, sin fondo, sin sombras, sin elementos adicionales
  - **Tamaño**: 1200-2000px de ancho
  - **Vista**: 3/4 frontal del vehículo (como la imagen de ejemplo proporcionada)
  - **Color**: Azul oscuro brillante (Toyota RAV4)
  - **Estilo**: Imagen recortada (cutout) que muestre únicamente el vehículo aislado

### 2. Audi Negro Deportivo (Sección "Por Qué Elegirnos")
- **Nombre del archivo**: `audi-negro.png`
- **Ubicación**: `/public/images/audi-negro.png`
- **Uso**: Se muestra en la sección "Por qué elegirnos"
- **Requisitos IMPORTANTES**:
  - **Formato**: PNG con fondo completamente transparente (NO fondo negro, blanco o de color)
  - **Contenido**: Solo el vehículo, sin fondo, sin sombras, sin elementos adicionales
  - **Tamaño**: 1200-2000px de ancho
  - **Vista**: 3/4 frontal del vehículo
  - **Color**: Negro brillante (Audi deportivo)
  - **Estilo**: Imagen recortada (cutout) que muestre únicamente el vehículo aislado

## 📁 Estructura de Directorios

```
rent-a-car-frontend/
└── public/
    └── images/
        ├── toyota-rav4.png  ← Agregar aquí
        ├── audi-negro.png    ← Agregar aquí
        └── README.md
```

## 🔧 Cómo Agregar las Imágenes

1. **Descarga o prepara las imágenes** que quieres usar
2. **Renombra los archivos** exactamente como se indica arriba:
   - `toyota-rav4.png`
   - `audi-negro.png`
3. **Coloca los archivos** en la carpeta `/public/images/`
4. **Verifica que los nombres coincidan exactamente** (incluyendo mayúsculas/minúsculas)

## ⚠️ Nota Importante

- **CRÍTICO**: Las imágenes DEBEN ser PNG con fondo completamente transparente. Si tienen fondo negro, blanco o de cualquier color, se verán mal en el diseño.
- **Solo el vehículo**: La imagen debe mostrar únicamente el vehículo aislado, sin fondo, sin sombras proyectadas, sin elementos adicionales.
- Si las imágenes no se encuentran en `/public/images/`, el sistema intentará cargar imágenes desde URLs externas como fallback
- Si ninguna imagen funciona, se mostrará un placeholder SVG con el nombre del vehículo
- El diseño está optimizado para imágenes PNG transparentes que muestren solo el vehículo, como la imagen de ejemplo del Toyota RAV4 azul oscuro proporcionada

## ✅ Verificación

Después de agregar las imágenes:
1. Reinicia el servidor de desarrollo (`npm run dev`)
2. Visita la página `/landing`
3. Verifica que las imágenes se muestren correctamente

## 🎨 Optimización (Opcional)

Para mejor rendimiento, puedes optimizar las imágenes antes de agregarlas:
- Usa herramientas como [TinyPNG](https://tinypng.com/) para comprimir
- Asegúrate de que el tamaño del archivo sea menor a 500KB
- Mantén la calidad visual pero reduce el peso del archivo

