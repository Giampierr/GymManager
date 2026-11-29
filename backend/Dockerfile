
# ==========================================
# IMAGEN BASE
# ==========================================
FROM python:3.14-slim

# ==========================================
# VARIABLES DE ENTORNO
# ==========================================
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
ENV PIP_NO_CACHE_DIR=1

# ==========================================
# DIRECTORIO DEL BACKEND
# ==========================================
WORKDIR /app

# ==========================================
# DEPENDENCIAS PYTHON
# ==========================================
COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt \
    && pip install --no-cache-dir gunicorn

# ==========================================
# COPIAR CODIGO
# ==========================================
COPY . .

# ==========================================
# PUERTO Y EJECUCION
# ==========================================
EXPOSE 8000

CMD ["sh", "-c", "python manage.py migrate --noinput && gunicorn config.wsgi:application --bind 0.0.0.0:${PORT:-8000}"]