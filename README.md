# Portfolio de José Raúl Gil Jiménez

Código de [raulgil.dev](https://raulgil.dev), mi web personal: quién soy, mi experiencia, mis proyectos y cómo contactarme. Es una página estática que funciona también sin JavaScript.

## Tecnologías

- [Astro](https://astro.build) y TypeScript
- CSS propio, sin librerías de componentes
- [GSAP](https://gsap.com) para las animaciones de scroll. Se carga después de la portada y se puede desactivar desde el pie
- Cloudflare Pages para el alojamiento

## Arrancar en local

Necesitas Node 22.23.4 o superior. La versión recomendada está en `.node-version`.

```bash
npm install
npm run dev
```

La web se abre en `http://localhost:4321`.

| Comando | Qué hace |
| --- | --- |
| `npm run check` | Comprueba los tipos |
| `npm run lint` | Revisa el código TypeScript con ESLint |
| `npm run build` | Genera la web en `dist/` |
| `npm run preview` | Sirve en local la web ya generada |

La experiencia, la formación, los proyectos y las tecnologías se editan en `src/data/`.

## Despliegue

Cloudflare Pages publica la web con cada push a `main`. Las demás ramas generan una vista previa.

- Comando de compilación: `npm run build`
- Carpeta de salida: `dist`
- Versión de Node: la de `.node-version`

## Contacto

[raulgil98@gmail.com](mailto:raulgil98@gmail.com) · [LinkedIn](https://www.linkedin.com/in/jos%C3%A9-ra%C3%BAl-gil-jim%C3%A9nez-068019123/) · [GitHub](https://github.com/raulgil2807)
