# TallerPro — Plataforma SaaS de Carpintería y Mueblería

Aplicación web SaaS construida con **React + Vite + Tailwind CSS + Lucide React + jsPDF** dirigida a carpinteros y fabricantes de muebles en melamina y madera en Latinoamérica.

## Módulos incluidos

1. **Dashboard (Inicio):** 4 KPIs en vivo (*Total cotizado del mes*, *Proyectos activos*, *Saldo por cobrar*, *Planos nuevos del mes*), banner con los 2 planos nuevos del mes y lista de próximas entregas con alertas.
2. **Biblioteca de Planos:** 10 muebles clasificados en 6 categorías exactas (*Dormitorio*, *Almacenamiento*, *Mesas y Escritorios*, *Asientos*, *Cocina y Baño*, *Infantil*), renders únicos en `public/images/planos/`, despiece en mm con tapacantos, herrajes, botón **Cargar al Cotizador** y descarga de **Guía de Armado PDF** multipágina (3 páginas).
3. **Cotizador Dual (Melamina, Madera y Mixto):** Moneda local (`S/`, `$`, `MXN`, `COP`), cálculo de planchas/tapacanto/merma, calculadora en vivo de Pies Tablares `(espesor_pulg * ancho_pulg * largo_pies) / 12`, herrajes, mano de obra, flete, margen de ganancia, descarga de **Cotización PDF** para cliente (sin mostrar margen interno), envío por WhatsApp y conversión directa a proyecto Kanban.
4. **Control de Pedidos (Kanban):** 4 columnas (*Aprobado*, *En Producción*, *Listo para Entrega*, *Entregado*) con arrastrar y soltar, flechas rápidas y registro de adelantos con historial.
5. **Mi Taller:** Configuración de nombre, logotipo (Base64 o URL), teléfono, dirección, moneda predeterminada y catálogo editable de precios base.

## Desarrollo local

```bash
npm install
npm run dev
```

## Compilación de producción

```bash
npm run lint
npm run build
```
