export const FRAMEWORK_GUIDELINES = {
  resilience_phases: ["Anticipación", "Resistencia", "Recuperación", "Evolución"],
  response_lifecycle: ["Identificación", "Clasificación", "Valoración", "Contención", "Erradicación", "Recuperación", "Seguimiento"],
  documentation_fields: ["Identificador", "Fecha y hora", "Tipo", "Severidad", "Sistemas afectados", "Descripción", "Evidencias", "Acciones", "Responsable", "Comunicaciones", "Estado", "Cierre"]
};

export const INCIDENTS_DB = [
  {
    id: "wannacry-2017",
    title: "Ransomware WannaCry (2017)",
    type: "Malware / Ransomware",
    content: "WannaCry explotó la vulnerabilidad EternalBlue (CVE-2017-0144) en el protocolo SMBv1 de Windows para propagarse masivamente sin interacción del usuario. Cifró archivos solicitando rescate en Bitcoin. La mitigación real clave fue aplicar el parche MS17-010 de Microsoft, deshabilitar SMBv1 en la red, aislar equipos infectados y activar el Kill Switch descubriéndose el dominio no registrado."
  },
  {
    id: "solarwinds-2020",
    title: "Ataque a la cadena de suministro de SolarWinds (2020)",
    type: "Cadena de Suministro / Exfiltración",
    content: "Los atacantes (APT29/Cozy Bear) comprometieron el sistema de compilación de SolarWinds Orion e inyectaron el troyano SUNBURST en actualizaciones legítimas firmadas digitalmente. Mitigación: Aislamiento total de servidores Orion, rotación completa de credenciales y certificados de firmas de código, auditoría de tokens SAML/OAuth en entornos Azure AD/Microsoft 365 y segmentación estricta de red para infraestructura de gestión."
  },
  {
    id: "uber-2022",
    title: "Brecha de Seguridad en Uber (2022)",
    type: "Compromiso de Credenciales / MFA Fatigue",
    content: "Un atacante obtuvo credenciales de acceso remoto (VPN) de un contratista compradas en la Dark Web y realizó un ataque de MFA Fatigue (MFA Spam) junto con social engineering por WhatsApp haciéndose pasar por soporte IT. Accedió a la red interna, encontró un script con credenciales privilegiadas de Hardcoded Admin en un recurso compartido y tomó control de Thycotic (PAM). Mitigación: Implementación de FIDO2 / Passkeys resistentes a phishing, eliminación de credenciales hardcoded en scripts internos, rotación masiva de secretos y restricción de políticas PAM."
  },
  {
    id: "stuxnet-2010",
    title: "Gusano Stuxnet (2010)",
    type: "ICS/SCADA / Zero-Day",
    content: "Software malicioso diseñado para sabotear centrifugadoras en la planta nuclear de Natanz (Irán). Se propagó mediante memorias USB infectadas superando el Air-Gap y utilizó 4 vulnerabilidades Zero-Day de Windows además de certificados robados de Realtek y JMicron para manipular PLCs Siemens S7-300. Mitigación: Control estricto e inspección de medios extraíbles (USB), firma y verificación de integridad de firmware industrial, monitorización de red SCADA/ICS y segmentación lógica/física profunda."
  }
];

export function cosineSimilarity(vecA, vecB) {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}