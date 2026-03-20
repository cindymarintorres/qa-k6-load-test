# Prueba de Carga – LOGIN FakeStoreAPI
### Ejercicio 1 – Script K6

---

## Tecnologías requeridas

| Herramienta | Versión | Link |
|---|---|---|
| K6 | v0.54.0 | https://grafana.com/docs/k6/latest/set-up/install-k6/ |
| Git | cualquier versión reciente | https://git-scm.com |
| SO soportados | Windows 10/11, macOS 12+, Ubuntu 20.04+ | — |

---

## Estructura del repositorio

```
qa-k6-load-test/
├── ejercicio-1/
│   ├──evidencias/
│   ├── script.js          ← Script principal de K6
│   ├── users.csv          ← Usuarios parametrizados
│   ├── conclusiones.txt   ← Hallazgos y conclusiones
│   └──README.md
├── ejercicio-2/
│   └── InformeResultados_v2.docx   ← Informe de ejercicio 2

```

---

## Paso 1 – Instalar K6

**Windows (winget):**
```bash
winget install k6 --source winget
```

**Windows (choco):**
```bash
choco install k6
```

**macOS (brew):**
```bash
brew install k6
```

**Linux (Ubuntu/Debian):**
```bash
sudo gpg -k
sudo gpg --no-default-keyring \
  --keyring /usr/share/keyrings/k6-archive-keyring.gpg \
  --keyserver hkp://keyserver.ubuntu.com:80 \
  --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69

echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] \
  https://dl.k6.io/deb stable main" \
  | sudo tee /etc/apt/sources.list.d/k6.list

sudo apt-get update
sudo apt-get install k6
```

**Verificar instalación:**
```bash
k6 version
# Debe mostrar: k6 v0.54.0 ...
```

---

## Paso 2 – Clonar el repositorio

```bash
git clone <url-del-repo>
cd <tu-repo>
```

---

## Paso 3 – Ejecutar la prueba

**Ingresar a la carpeta ejercicio-1** (resultados en consola):
```bash
cd ejercicio-1
```

**Ejecución básica** (Dentro de ejercicio-1, ejecutar el test):
```bash
k6 run script.js
```

**Ejecución con reporte JSON:**
```bash
k6 run --out json=results.json script.js
```

**Ejecución guardando el resumen en archivo de texto** (reproduce el textSummary):
```bash
k6 run script.js 2>&1 | tee textSummary.txt
```

---

## Paso 4 – Interpretar los resultados en consola

Al finalizar, K6 mostrará una tabla de resumen. Los valores clave son:

```
checks........................: debe ser >= 97%
http_req_duration.............: p(95) debe ser < 1500ms
error_rate....................: debe ser < 3% (0.03)
http_reqs.....................: muestra el total y el TPS promedio
```

> `✓` = threshold cumplido /
> `✗` = threshold fallido

---

## Paso 5 – Criterios de aceptación

| Criterio | Umbral |
|---|---|
| TPS alcanzado | >= 20 transacciones por segundo |
| Tiempo de respuesta p(95) | < 1500 ms |
| Tasa de error | < 3% |

---

## Notas

- El archivo `users.csv` debe estar en el mismo directorio que `script.js`.
- El endpoint `https://fakestoreapi.com` es público y gratuito; puede presentar latencia variable según la región de ejecución.
- Para reproducir exactamente el reporte adjunto, no modificar los valores de `stages` ni `thresholds` en `script.js`.

## Evidencia de ejecución
**Evidencia 1**

![Resultado K6 - parte 1](evidencias/resultado-ejecucion-1.png)

**Evidencia 2 - Imagen más legible**

![Resultado K6 - parte 2](evidencias/resultado-ejecucion-2.png)