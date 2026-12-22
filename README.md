# RakitUI (`rakit-ui` v1.0.0)

Interactive **Design System Documentation Studio**, **8 Accessible WCAG 2.2 AA React Primitives Playground**, **W3C Color Contrast Matrix**, and **W3C Design Tokens Exporter** — designed in Figma and built with React 19 + TypeScript Strict + Tailwind CSS v4.

## Links
- **Live Demo:** https://rakit-ui.vercel.app/
- **Figma Interactive Prototype:** https://www.figma.com/proto/7nBkTc7qbxUaCq80S0Exe4/RakitUI-Design-System-Studio?node-id=4-2&starting-point-node-id=4-2&scaling=scale-down-width&content-scaling=fixed
- **Figma Design Library & Views:** https://www.figma.com/design/7nBkTc7qbxUaCq80S0Exe4/RakitUI-Design-System-Studio?node-id=1-2

## Key Capabilities
- **8 Zero-Dependency Accessible Primitives:** `Button`, `TextField`, `SelectField`, `Tabs` (W3C APG `ArrowLeft`/`ArrowRight`/`Home`/`End` + roving `tabIndex`), `Dialog` (native `<dialog>`, `Escape` dismiss, backdrop click, focus restoration), `Badge`, `Toast` (`aria-live="polite"`), and `Card` — complete with live Property Inspector & copyable React/TS code generator.
- **W3C WCAG 2.2 Contrast & 50–950 Color Engine:** Generates a full tonal ramp from 4 curated presets (`/api/v1/token-presets.json`, OpenAPI 3.1 + Zod) or any custom `#RRGGBB` seed color, computing exact relative luminance contrast ratios (`AAA`, `AA`, `AA Besar`, `Gagal`).
- **Modular Typography & 4px/8px Spacing Inspector:** Live modular scale calculator (`1.125`, `1.200`, `1.250`, base `14px`/`16px`) and visual spacing ruler (`4px`–`64px`).
- **W3C Design Tokens Exporter & Zod Importer:** Export live tokens as **W3C JSON (`$value`/`$type`)**, **CSS Custom Properties**, or **Tailwind CSS v4 `@theme`**, or restore from Zod-validated JSON.

## Commands
```bash
npm install
npm run dev          # http://localhost:5173
npm run typecheck    # TypeScript strict check
npm run lint         # ESLint strict + jsx-a11y (--max-warnings=0)
npm test             # Vitest + React Testing Library (keyboard & ARIA a11y)
npm run build        # Production build
```
