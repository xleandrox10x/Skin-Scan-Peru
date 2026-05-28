# SkinScan Perú — Frontend

Aplicación web React + Vite para análisis IA de lesiones cutáneas.

## Requisitos

- Node.js 18+
- npm 9+

## Instalación y arranque

```bash
# 1. Instalar dependencias
npm install


# 2.Arrancar backend:
python src/app.py
#Deberias ver algo como running on y el servidor 5000, si correr el backend no se podras ejecutar funcionalidades

# 3. Iniciar servidor de desarrollo
npm run dev
# → http://localhost:5173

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

Base de Datos creada en Supabase:
-- ==========================================
-- 1. CREACIÓN DE TIPOS ENUMERADOS (OPCIONAL/RECOMENDADO)
-- ==========================================
CREATE TYPE tipo_plan AS ENUM ('Invitado', 'Plus', 'Premium');
CREATE TYPE tipo_nivel_riesgo AS ENUM ('Bajo', 'Medio', 'Alto');
CREATE TYPE estado_suscripcion AS ENUM ('active', 'trialing', 'past_due', 'canceled', 'unpaid', 'incomplete');
CREATE TYPE estado_pago AS ENUM ('succeeded', 'failed', 'pending');

-- ==========================================
-- 2. TABLA: usuarios
-- ==========================================
CREATE TABLE usuarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre_completo TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    plan tipo_plan DEFAULT 'Invitado'::tipo_plan,
    is_email_verificado BOOLEAN DEFAULT FALSE,
    stripe_customer_id TEXT,
    intentos_login INT DEFAULT 0,
    bloqueado_hasta TIMESTAMPTZ,
    ultimo_login TIMESTAMPTZ,
    detecciones_hoy_contador INT DEFAULT 0, -- Control de cuotas diarias
    ultima_deteccion_fecha TIMESTAMPTZ,     -- Control para reiniciar cuotas
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- 3. TABLA: suscripciones
-- ==========================================
CREATE TABLE suscripciones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    stripe_subscription_id TEXT UNIQUE,
    stripe_customer_id TEXT,
    plan tipo_plan NOT NULL,
    price_id TEXT,
    estado estado_suscripcion NOT NULL,
    periodo_actual_inicio TIMESTAMPTZ,
    proxima_fecha_facturacion TIMESTAMPTZ,
    cancelado_en TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- 4. TABLA: analisis
-- ==========================================
CREATE TABLE analisis (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    imagen_url TEXT NOT NULL,         -- URL pública de Supabase Storage
    storage_path TEXT NOT NULL,       -- Ruta interna en el bucket de Supabase
    nombre_archivo_original TEXT,
    clase_id INT,                     -- ID retornado por la CNN
    clase_nombre TEXT,                -- Nombre de la enfermedad detectada
    nivel_riesgo tipo_nivel_riesgo,
    confianza NUMERIC(5, 2),          -- Guardar porcentaje (ej. 94.50)
    top_predicciones JSONB,           -- Otras clases y sus porcentajes
    recomendacion TEXT,
    analizado_en TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- 5. TABLA: historial_pagos
-- ==========================================
CREATE TABLE historial_pagos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    stripe_customer_id TEXT,
    stripe_subscription_id TEXT,
    stripe_invoice_id TEXT UNIQUE,
    monto NUMERIC(10, 2) NOT NULL,
    moneda TEXT DEFAULT 'PEN',        -- Soles peruanos según tus pantallas
    estado estado_pago NOT NULL,
    factura_url TEXT,
    factura_pdf_url TEXT,
    pagado_en TIMESTAMPTZ
);

-- ==========================================
-- 6. TABLA: analisis_compartidos (Enlaces médicos externos)
-- ==========================================
CREATE TABLE analisis_compartidos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    analis_id UUID NOT NULL REFERENCES analisis(id) ON DELETE CASCADE,
    usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    token TEXT UNIQUE NOT NULL,       -- Token seguro incrustado en la URL pública
    expira_en TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- 7. TABLA: registro_restablecimiento_password
-- ==========================================
CREATE TABLE registro_restablecimiento_password (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    direccion_ip INET,
    solicitado_en TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- 8. TABLA: tokens_utilizados_password (Idempotencia de tokens vencidos)
-- ==========================================
CREATE TABLE tokens_utilizados_password (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    token TEXT UNIQUE NOT NULL,
    utilizado_en TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- 9. TABLA: eventos_stripe_procesados (Previene duplicados en Webhooks)
-- ==========================================
CREATE TABLE eventos_stripe_procesados (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id TEXT UNIQUE NOT NULL,    -- ID único que Stripe envía en cada webhook
    event_type TEXT NOT NULL,
    procesado_en TIMESTAMPTZ DEFAULT NOW()
);