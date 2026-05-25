# SkinScan Perú — Frontend

Aplicación web React + Vite para análisis IA de lesiones cutáneas.

## Requisitos

- Node.js 18+
- npm 9+

## Instalación y arranque

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar servidor de desarrollo
npm run dev
# → http://localhost:5173

# 3. Build para producción
npm run build

# 4. Preview del build
npm run preview
```

## Estructura del proyecto

```
src/
├── components/          # Componentes reutilizables
│   ├── PaymentModal.jsx # Modal de pago con Stripe (simulado)
│   └── RiskBadge.jsx    # Badge de nivel de riesgo
├── context/
│   ├── AuthContext.jsx  # Estado global de autenticación
│   └── AnalysisContext.jsx # Estado global de análisis
├── pages/
│   ├── auth/            # Login, Registro, Recuperar contraseña
│   └── app/             # Dashboard, Escáner, Historial, Planes
├── styles/
│   └── globals.css      # Variables CSS y reset global
└── utils/
    └── date.js          # Utilidades de formato de fecha
```

## Credenciales de demo

- Email: cualquier email válido (ej: demo@skinscan.pe)
- Contraseña: cualquier contraseña con mayúscula y número (ej: Demo1234)

## Tarjetas de prueba (Modal de pago)

| Número | Resultado |
|--------|-----------|
| `4242 4242 4242 4242` | Pago exitoso |
| `4000 0000 0000 0002` | Pago rechazado |

## Conexión con el backend

En producción, reemplaza las funciones simuladas en:
- `src/context/AuthContext.jsx` → conectar con `/api/v1/auth/*`
- `src/context/AnalysisContext.jsx` → conectar con `/api/v1/analysis/*`
- `src/components/PaymentModal.jsx` → conectar con `/api/v1/payments/checkout`
