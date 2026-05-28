import os
import logging
from supabase import create_client, Client

logger = logging.getLogger(__name__)

# Variable global — empieza vacía, se llena la primera vez que alguien llama a get_supabase_client()
_cliente: Client | None = None


def get_supabase_client() -> Client:
    """
    Retorna el cliente Supabase singleton.

    Lee las variables de entorno SUPABASE_URL y SUPABASE_SERVICE_KEY,
    crea el cliente la primera vez y lo reutiliza en todas las llamadas
    siguientes sin volver a conectar.

    Returns:
        Client: Cliente de Supabase listo para hacer queries.

    Raises:
        RuntimeError: Si faltan las variables de entorno.
    """
    global _cliente

    # Si ya existe, lo devuelve directamente sin crear uno nuevo
    if _cliente is not None:
        return _cliente

    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_SERVICE_KEY")   # service_role key, no la anon key

    if not url or not key:
        raise RuntimeError(
            "Faltan variables de entorno: SUPABASE_URL y SUPABASE_SERVICE_KEY "
            "deben estar definidas en el archivo .env"
        )

    try:
        _cliente = create_client(url, key)
        logger.info("Cliente Supabase inicializado correctamente.")
    except Exception as e:
        logger.exception("No se pudo crear el cliente Supabase: %s", e)
        raise RuntimeError(f"Error al conectar con Supabase: {e}") from e

    return _cliente