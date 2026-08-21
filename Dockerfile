FROM python:3.11-slim
WORKDIR /app

# Copy app sources
COPY server.py users.json ./
COPY requirements.txt ./

# Install Python deps if provided
RUN pip install --no-cache-dir -r requirements.txt || true

EXPOSE 8001
CMD ["python", "server.py"]
