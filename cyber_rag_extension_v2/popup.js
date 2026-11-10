import { INCIDENTS_DB, FRAMEWORK_GUIDELINES, cosineSimilarity } from './knowledge_base.js';

const OLLAMA_HOST = "http://localhost:11434";
const EMBED_MODEL = "nomic-embed-text";

document.getElementById('evaluateBtn').addEventListener('click', async () => {
  const model = document.getElementById('modelSelect').value.trim() || 'llama3.2';
  const incidentId = document.getElementById('incidentSelect').value;
  const userMeasures = document.getElementById('userInput').value.trim();
  const responseArea = document.getElementById('responseArea');
  const btn = document.getElementById('evaluateBtn');

  if (!userMeasures) {
    responseArea.innerHTML = '<span class="error">Por favor, escribe tus medidas de actuación antes de evaluar.</span>';
    return;
  }

  btn.disabled = true;
  responseArea.innerHTML = '<span class="loading">⏳ Conectando con Ollama en localhost:11434 y procesando RAG...</span>';

  try {
    const selectedIncident = INCIDENTS_DB.find(inc => inc.id === incidentId);

    let similarityScore = "N/A";
    try {
      const userVec = await getEmbedding(userMeasures);
      const incVec = await getEmbedding(selectedIncident.content);
      if (userVec && incVec) {
        similarityScore = (cosineSimilarity(userVec, incVec) * 100).toFixed(1) + "%";
      }
    } catch (e) {
      console.warn("Embedding no disponible, realizando inferencia con RAG directo:", e);
    }

    const systemPrompt = `Eres un experto auditor SOC / CISO y evaluador de respuesta a incidentes de ciberseguridad.

MARCO DE CIBERRESILIENCIA Y RESPUESTA (Criterios de evaluación):
1. Fases del Incidente: Identificación, Clasificación, Valoración, Contención, Erradicación, Recuperación, Seguimiento.
2. Pilares de Ciberresiliencia:
   - Anticipación (gestión de vulnerabilidades, backups, monitorización).
   - Resistencia (redundancia, alta disponibilidad, segmentación).
   - Recuperación (restablecimiento controlado, pruebas de integridad, verificación de dependencias).
   - Evolución (análisis post-incidente, lecciones aprendidas, actualización de controles y playbooks).
3. Flujos de Escalado y Registro de Documentación.

CONTEXTO TÉCNICO DEL INCIDENTE REAL:
[${selectedIncident.title} - Tipo: ${selectedIncident.type}]
${selectedIncident.content}

PROPUESTA DE MEDIDAS DEL USUARIO:
${userMeasures}

Instrucciones de evaluación:
- Calificación global (1/10).
- Análisis de medidas de Contención y Erradicación frente al incidente real.
- Evaluación de Ciberresiliencia (Anticipación, Resistencia, Recuperación y Evolución).
- Puntos ciegos o faltantes en escalado, restablecimiento de servicio y documentación.
- 2 Recomendaciones clave.`;

    const res = await fetch(`${OLLAMA_HOST}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: model,
        prompt: systemPrompt,
        stream: false
      })
    });

    if (!res.ok) {
      throw new Error(`Ollama ha respondido con estado HTTP ${res.status}: ${res.statusText}`);
    }
    
    const data = await res.json();
    responseArea.innerText = `[Alineación RAG de similitud: ${similarityScore}]

${data.response}`;

  } catch (err) {
    responseArea.innerHTML = `<span class="error">❌ No se pudo comunicar con Ollama (${err.message}).

` +
      `Causas habituales y solución:
` +
      `1. Ollama no está en ejecución. Lanza 'ollama serve' en tu terminal.
` +
      `2. No configuraste las cabeceras CORS. Arranca Ollama especificando:
` +
      `   • PowerShell: $env:OLLAMA_ORIGINS="chrome-extension://*"; ollama serve
` +
      `   • Bash/macOS: OLLAMA_ORIGINS="chrome-extension://*" ollama serve
` +
      `3. Comprueba que el modelo '${model}' esté instalado en tu sistema ('ollama list').</span>`;
  } finally {
    btn.disabled = false;
  }
});

async function getEmbedding(text) {
  try {
    const res = await fetch(`${OLLAMA_HOST}/api/embeddings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: EMBED_MODEL,
        prompt: text
      })
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.embedding;
  } catch {
    return null;
  }
}