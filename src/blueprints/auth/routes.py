import os
import re
import bcrypt
import logging
from datetime import datetime, timezone, timedelta
from flask import request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from Services.supabase_service import get_supabase_client
from . import auth_bp

logger = logging.getLogger(__name__)

PASSWORD_RE = re.compile(r"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$")
FRONTEND_URL = os.getenv('FRONTEND_URL', 'http://localhost:5173')


@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json(silent=True)
    if not data:
        return _error("El cuerpo debe ser JSON válido.", 400)

    # ── 1. Extraer y limpiar campos ───────────────────────────────
    nombre    = (data.get("nombre") or "").strip()
    apellido  = (data.get("apellido") or "").strip()
    email     = (data.get("email") or "").strip().lower()
    password  = data.get("password") or ""

    nombre_completo = f"{nombre} {apellido}".strip()

    # ── 2. Validar campos ─────────────────────────────────────────
    errores = {}

    if len(nombre) < 2:
        errores["nombre"] = "El nombre debe tener al menos 2 caracteres."
    if len(apellido) < 2:
        errores["apellido"] = "El apellido debe tener al menos 2 caracteres."
    if not re.match(r"^[^@]+@[^@]+\.[^@]+$", email):
        errores["email"] = "El formato del correo no es válido."
    if not PASSWORD_RE.match(password):
        errores["password"] = (
            "La contraseña debe tener mínimo 8 caracteres, "
            "una mayúscula, una minúscula y un número."
        )

    if errores:
        return _error("Errores de validación.", 400, errores)

    supabase = get_supabase_client()

    # ── 3. Verificar email duplicado ──────────────────────────────
    try:
        existente = (
            supabase.table("usuarios")
            .select("id")
            .eq("email", email)
            .execute()
        )
        if existente.data:
            return _error("El correo ya está registrado.", 409)
    except Exception as e:
        logger.exception("Error verificando email duplicado: %s", e)
        return _error("Error al conectar con la base de datos.", 500)

    # ── 4. Hashear contraseña ─────────────────────────────────────
    password_hash = bcrypt.hashpw(
        password.encode("utf-8"),
        bcrypt.gensalt(rounds=12)
    ).decode("utf-8")

    # ── 5. Insertar usuario en Supabase ───────────────────────────
    try:
        resultado = (
            supabase.table("usuarios")
            .insert({
                "nombre_completo":        nombre_completo,
                "email":                  email,
                "password_hash":          password_hash,
                "plan":                   "Invitado",
                "is_email_verificado":    False,
                "intentos_login":         0,
                "detecciones_hoy_contador": 0,
            })
            .execute()
        )
        nuevo_usuario = resultado.data[0]
    except Exception as e:
        logger.exception("Error al crear usuario: %s", e)
        return _error("No se pudo crear el usuario. Intenta de nuevo.", 500)

    logger.info("Usuario registrado: %s (id=%s)", email, nuevo_usuario["id"])

    return _success(
        "Cuenta creada exitosamente.",
        {
            "id":    nuevo_usuario["id"],
            "email": nuevo_usuario["email"],
            "plan":  nuevo_usuario["plan"],
            "name":  nuevo_usuario["nombre_completo"],
            "access_token": create_access_token(
                identity=nuevo_usuario["id"],
                additional_claims={
                    "email": nuevo_usuario["email"],
                    "name": nuevo_usuario["nombre_completo"],
                    "plan": nuevo_usuario["plan"],
                }
            ),
        },
        201
    )


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json(silent=True)
    if not data:
        return _error("El cuerpo debe ser JSON válido.", 400)

    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not re.match(r"^[^@]+@[^@]+\.[^@]+$", email):
        return _error("El formato del correo no es válido.", 400)
    if not password:
        return _error("La contraseña es requerida.", 400)

    supabase = get_supabase_client()
    try:
        resultado = (
            supabase.table("usuarios")
            .select("id, email, nombre_completo, password_hash, plan")
            .eq("email", email)
            .limit(1)
            .execute()
        )
    except Exception as e:
        logger.exception("Error consultando usuario para login: %s", e)
        return _error("Error al conectar con la base de datos.", 500)

    if not resultado.data:
        return _error("Correo o contraseña incorrectos.", 401)

    usuario = resultado.data[0]
    stored_hash = usuario.get("password_hash") or ""
    if not bcrypt.checkpw(password.encode("utf-8"), stored_hash.encode("utf-8")):
        return _error("Correo o contraseña incorrectos.", 401)

    logger.info("Login exitoso para %s (id=%s)", email, usuario["id"])
    return _success(
        "Login exitoso.",
        {
            "id":   usuario["id"],
            "email": usuario["email"],
            "plan":  usuario.get("plan", "Invitado"),
            "name":  usuario.get("nombre_completo", email.split("@")[0]),
            "access_token": create_access_token(
                identity=usuario["id"],
                additional_claims={
                    "email": usuario["email"],
                    "name": usuario.get("nombre_completo", email.split("@")[0]),
                    "plan": usuario.get("plan", "Invitado"),
                }
            ),
        }
    )


@auth_bp.route('/forgot', methods=['POST'])
def forgot_password():
    data = request.get_json(silent=True)
    if not data:
        return _error('El cuerpo debe ser JSON válido.', 400)

    email = (data.get('email') or '').strip().lower()
    if not re.match(r'^[^@]+@[^@]+\.[^@]+$', email):
        return _error('El formato del correo no es válido.', 400)

    supabase = get_supabase_client()
    try:
        resultado = (
            supabase.table('usuarios')
            .select('id, email, nombre_completo')
            .eq('email', email)
            .limit(1)
            .execute()
        )
    except Exception as e:
        logger.exception('Error consultando usuario para forgot password: %s', e)
        return _error('Error al conectar con la base de datos.', 500)

    if not resultado.data:
        # Si no existe, devolvemos error para que el frontend lo muestre.
        return _error('Correo no encontrado.', 404)

    # Si existe, devolvemos un indicador para que el frontend redirija al reset.
    return _success('Correo encontrado.', {'found': True, 'email': email})


@auth_bp.route('/reset', methods=['POST'])
def reset_password():
    # Log request origin and headers for debugging
    try:
        remote = request.remote_addr
    except Exception:
        remote = '<unknown>'
    logger.info('Reset password request from %s headers=%s', remote, dict(request.headers))

    data = request.get_json(silent=True)
    if not data:
        # Log raw body to help debug malformed requests
        try:
            raw = request.get_data(as_text=True)
        except Exception:
            raw = '<no body>'
        logger.info('Reset password received invalid JSON body. raw=%s', raw)
        return _error('El cuerpo debe ser JSON válido.', 400)

    logger.info('Reset password parsed JSON: %s', data)

    email = (data.get('email') or '').strip().lower()
    password = data.get('password') or ''

    if not re.match(r'^[^@]+@[^@]+\.[^@]+$', email):
        return _error('El correo es inválido.', 400)
    if not PASSWORD_RE.match(password):
        return _error(
            'La contraseña debe tener mínimo 8 caracteres, una mayúscula, una minúscula y un número.',
            400
        )

    password_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt(rounds=12)).decode('utf-8')
    supabase = get_supabase_client()

    try:
        resultado = (
            supabase.table('usuarios')
            .update({'password_hash': password_hash})
            .eq('email', email)
            .execute()
        )
    except Exception as e:
        logger.exception('Error actualizando contraseña: %s', e)
        return _error('Error al actualizar la contraseña.', 500)
    if getattr(resultado, 'error', None):
        logger.error('Supabase update error: %s', getattr(resultado, 'error', None))
        logger.info('Supabase update response: %s', getattr(resultado, 'data', None))
        return _error('No se pudo actualizar la contraseña.', 500)

    # Supabase returns updated rows in resultado.data; si está vacío no se actualizó nada
    logger.info('Supabase update response data: %s', resultado.data)
    if not resultado.data:
        logger.info('Reset attempted but no user found to update for email=%s', email)
        return _error('Correo no encontrado.', 404)

    logger.info('Contraseña restablecida para %s', email)
    return _success('Contraseña restablecida correctamente.', {'ok': True})


@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def me():
    user_id = get_jwt_identity()
    supabase = get_supabase_client()
    try:
        resultado = (
            supabase.table('usuarios')
            .select('id, email, nombre_completo, plan')
            .eq('id', user_id)
            .limit(1)
            .execute()
        )
    except Exception as e:
        logger.exception('Error consultando usuario protegido: %s', e)
        return _error('Error al conectar con la base de datos.', 500)

    if not resultado.data:
        return _error('Usuario no encontrado.', 404)

    usuario = resultado.data[0]
    return _success('Usuario autorizado.', {
        'id': usuario['id'],
        'email': usuario['email'],
        'name': usuario.get('nombre_completo'),
        'plan': usuario.get('plan', 'Invitado'),
    })


# ── Helpers de respuesta ──────────────────────────────────────────
def _success(message, data, status=200):
    return jsonify({"status": "success", "message": message, "data": data}), status

def _error(message, status, errores=None):
    body = {"status": "error", "message": message, "data": None}
    if errores:
        body["errores"] = errores
    return jsonify(body), status