import os
from datetime import timedelta
from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv
from flask_jwt_extended import JWTManager
from blueprints.auth import auth_bp

load_dotenv()

def create_app():
    app = Flask(__name__, instance_relative_config=False)
    app.config.from_mapping(
        SECRET_KEY=os.getenv('SECRET_KEY') or os.urandom(24),
        JWT_SECRET_KEY=(os.getenv('JWT_SECRET_KEY') or os.getenv('SECRET_KEY') or os.urandom(24)),
        JWT_ACCESS_TOKEN_EXPIRES=timedelta(hours=2),
        SUPABASE_URL=os.getenv('SUPABASE_URL', ''),
        SUPABASE_SERVICE_KEY=os.getenv('SUPABASE_SERVICE_KEY', ''),
    )
    JWTManager(app)
    CORS(app)
    app.register_blueprint(auth_bp)
    return app


app = create_app()


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
