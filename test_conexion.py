from dotenv import load_dotenv
load_dotenv()

from src.Services.supabase_service import get_supabase_client

cliente = get_supabase_client()
resultado = cliente.table("usuarios").select("id").limit(1).execute()
print("Conexión exitosa. Datos:", resultado.data)