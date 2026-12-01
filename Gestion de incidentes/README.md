# Gestión de un incidente de ciberseguridad

**Trabajo práctico individual**  
Alumno: José Luis Alcázar  
Asignatura: Incidentes de ciberseguridad  
Profesor: Jesús Ninoc  
Centro: FPeuroformac  
Fecha: 1 de diciembre de 2026

## Índice

1. Prevención y concienciación
2. Detección y auditoría
3. Investigación y análisis
4. Respuesta y recuperación
5. Notificación y organismos de respuesta
6. Simulación de la reunión de respuesta
7. Conclusiones
8. Fuentes consultadas
9. Anexo: práctica reproducible y GitHub
10. Práctica: investigación de una conexión de red simulada
11. Ampliación: laboratorio SOC, detección y contención
12. Matriz de resultados y limitaciones
13. Análisis de causa raíz y plan de mejora

## Introducción y alcance

Una empresa de unos 100 empleados recibe correos que suplantan a Recursos Humanos. Un trabajador abre el adjunto y ejecuta un archivo malicioso. Después se detectan conexiones externas sospechosas, alertas del antivirus e intentos de acceso a carpetas compartidas. Se sospecha una posible extracción de datos de clientes. La empresa carece de un procedimiento formal de respuesta.

Este documento propone cómo actuar desde el primer aviso hasta la recuperación. Es un caso académico: el enunciado no aporta muestras, registros, direcciones IP, fechas ni resultados de análisis reales. Por tanto, no se presentan como hechos los ejemplos que aparecen a continuación. El hash del apartado 3.6 y la práctica del apartado 10 se realizaron en laboratorio. La ampliación del apartado 11 documenta las comprobaciones del 30 de noviembre y 1 de diciembre. No se realiza análisis forense especializado. Se presupone una empresa privada española, sin asumir que pertenezca a un sector regulado específico.

### Enfoque del responsable de incidentes

Mi objetivo no es devolver el equipo al usuario lo antes posible a cualquier precio, sino interrumpir el ataque, conocer su alcance, identificar las causas y recuperar la actividad con garantías. Formatear antes de investigar puede eliminar registros necesarios y dejar intactos los fallos de correo, identidad, permisos o supervisión. La reinstalación desde una imagen fiable se contempla únicamente como una decisión de erradicación y recuperación, después de preservar las evidencias necesarias y controlar el riesgo.

La prioridad inicial es contener el incidente y, en paralelo, investigar. Las decisiones se documentan con su justificación y las incertidumbres se mantienen abiertas hasta que exista evidencia. El apartado 13 relaciona los hallazgos del escenario y las pruebas del laboratorio con acciones correctivas y criterios de aceptación.

## 1. Prevención y concienciación

### 1.1 Riesgos y amenazas principales

- **Phishing y suplantación:** un mensaje aparentemente interno induce a abrir un archivo o entregar credenciales. Puede afectar a cualquier empleado.
- **Malware:** el archivo ejecutado puede descargar más componentes, robar información, cifrar datos o permitir acceso remoto.
- **Movimiento lateral y abuso de permisos:** el atacante podría usar la cuenta del trabajador para entrar en otros equipos y carpetas compartidas.
- **Posible fuga de datos:** la consulta o copia no autorizada de datos de clientes podría perjudicar a las personas afectadas y generar obligaciones de notificación.
- **Interrupción del negocio:** aislar equipos o recuperar servidores puede detener temporalmente servicios esenciales.
- **Falta de preparación:** sin inventario, responsables, registros y copias verificadas, se tarda más en detectar y resolver el incidente.

### 1.2 Normas para los puestos de trabajo

1. Usar cuentas individuales, contraseñas robustas y diferentes, un gestor de contraseñas y autenticación multifactor (MFA), especialmente en correo, VPN y administración.
2. No abrir adjuntos inesperados ni habilitar macros o ejecutar instaladores solicitados por correo sin verificar la petición por un canal conocido.
3. Mantener sistema, navegador y aplicaciones actualizados; activar antivirus/EDR y cortafuegos. EDR es una herramienta para detectar y responder ante actividad sospechosa en los equipos.
4. Trabajar sin permisos de administrador salvo necesidad justificada; limitar el acceso a carpetas según las funciones de cada persona.
5. Bloquear la pantalla al ausentarse, no conectar dispositivos desconocidos y proteger los portátiles y soportes con cifrado.
6. Guardar los archivos de trabajo en ubicaciones corporativas con copias de seguridad; no almacenar información sensible en servicios personales.
7. Informar inmediatamente a informática mediante el canal establecido. Si se sospecha una infección, no borrar archivos, no seguir trabajando y seguir las instrucciones del equipo de respuesta.

### 1.3 Plan de formación y concienciación

- **Al incorporarse:** sesión de 45 minutos sobre correo sospechoso, contraseñas, MFA, datos personales y canal de aviso. Entrega de la guía y registro de asistencia.
- **Cada trimestre:** recordatorio de 15 minutos y ejercicio práctico de detección de mensajes fraudulentos con ejemplos adaptados a la empresa.
- **Cada seis meses:** simulación de phishing autorizada y sin castigos. Se informa de los objetivos, se protegen los datos recogidos y se proporciona formación a quienes la necesiten.
- **Cada año:** formación para toda la plantilla y ejercicio de respuesta con dirección, informática, comunicación y protección de datos.
- **Medición:** porcentaje de participación, tasa de avisos y tiempo hasta el aviso; no usar solo el número de clics. El responsable revisará los resultados y adaptará el contenido.

### 1.4 Cartel: ¡cuidado con el phishing!

**PARA, COMPRUEBA Y AVISA**

¿El correo pide actuar con urgencia, abrir un adjunto o introducir tu contraseña? Comprueba el remitente y el destino del enlace sin abrirlo. Si algo no encaja, confirma la solicitud llamando al remitente mediante un número conocido. No respondas al mensaje sospechoso. Comunícalo a informática por el canal corporativo. Si ya has abierto el archivo, avisa inmediatamente: actuar rápido ayuda a contener el incidente.

### 1.5 Guía rápida de buenas prácticas

Antes de actuar: revisa remitente, contexto y destino; desconfía de las urgencias y de solicitudes de credenciales. Durante el trabajo: utiliza MFA, actualiza el equipo y comparte solo con quien lo necesite. Ante la duda: comunica el mensaje y no elimines pruebas. Fuera de la oficina: usa dispositivos autorizados y evita exponer información en redes o servicios personales.

### 1.6 Conceptos de criptografía aplicados al caso

- **Cifrado simétrico:** usa una misma clave para cifrar y descifrar. Es rápido y adecuado para proteger discos o copias de seguridad. La clave debe guardarse separada y restringirse su acceso.
- **Cifrado asimétrico:** utiliza un par de claves, pública y privada. Ayuda a intercambiar secretos y a crear firmas digitales. La privada debe mantenerse protegida; no debe compartirse.
- **Función hash:** calcula una huella de tamaño fijo a partir de unos datos. Permite comprobar integridad comparando huellas; no cifra el contenido ni demuestra por sí sola quién lo creó.
- **Certificado digital:** vincula una identidad con una clave pública mediante la firma de una autoridad de certificación (CA). El receptor debe verificar cadena de confianza, identidad, validez y, cuando corresponda, revocación.
- **Firma electrónica:** en una firma digital, el firmante utiliza su clave privada y el receptor verifica con la pública. Permite comprobar integridad y vincular la firma con la clave. Su valor jurídico depende del tipo de firma, contexto y normativa aplicable.
- **PKI:** infraestructura de claves públicas: conjunto de autoridades, certificados, normas y procesos que permite emitir, renovar, validar y revocar certificados.
- **Diffie-Hellman:** permite acordar un secreto compartido a través de una red insegura sin enviar ese secreto directamente. Por sí solo no autentica a los participantes: necesita autenticación para evitar intermediarios. En TLS moderno suele usarse una variante efímera junto con certificados.

## 2. Detección y auditoría

### 2.1 Clasificación y gravedad

Clasifico el caso como **incidente de seguridad grave y activo**, iniciado mediante phishing con ejecución de malware, con posible acceso no autorizado y posible compromiso de datos personales. La gravedad alta se justifica por ejecución confirmada, comunicaciones externas y acceso intentado a recursos compartidos. La extracción de datos es una hipótesis, no un hecho confirmado. Si se comprueba acceso privilegiado extendido, salida de datos o interrupción generalizada, dirección puede elevarlo a crítico.

### 2.2 Sistemas y servicios potencialmente afectados

Primero, el ordenador del empleado, su cuenta y su buzón. Después, otros destinatarios del correo, equipos conectados, carpetas compartidas y servidores de archivos, directorio de identidades, VPN, correo, servidores de aplicaciones y copias accesibles desde la red. También se revisarán servicios en la nube y cuentas administrativas si existen. Ser destinatario no equivale a estar infectado: cada activo debe comprobarse.

### 2.3 Herramientas de detección y monitorización

- Consola de antivirus/EDR para localizar alertas, procesos, árbol de ejecución y otros equipos con el mismo indicador.
- Microsoft Defender, Sysmon y Visor de eventos, si el entorno es Windows; registros equivalentes de Linux cuando corresponda.
- SIEM, como Wazuh o Microsoft Sentinel, si está disponible, para correlacionar eventos; si no existe, recopilar registros de forma centralizada y protegida.
- Firewall, proxy, DNS y registros de VPN para detectar destinos, volúmenes y accesos; Wireshark o Zeek para analizar capturas autorizadas, sin abrir muestras.
- VirusTotal para consultar reputación de hashes, IP o dominios, con cuidado de no enviar archivos confidenciales ni datos personales a servicios externos.
- El análisis forense especializado queda fuera del alcance práctico de esta entrega.

Estas herramientas se proponen para el caso empresarial. Las comprobaciones efectivamente realizadas en el laboratorio se describen en los apartados 10 y 11.

### 2.4 Registros que se deben consultar

- **Antivirus/EDR:** hora de detección, nombre y ruta del archivo, usuario, proceso padre, acción aplicada y equipos relacionados.
- **Firewall/proxy:** origen y destino, puerto, protocolo, hora, resultado y bytes enviados/recibidos. Una conexión permitida o un volumen elevado no prueban por sí solos una exfiltración.
- **Sistema operativo y directorio:** inicios de sesión, creación de procesos, tareas programadas, servicios, cambios de privilegios y accesos a carpetas, si la auditoría estaba habilitada. Conservar las zonas horarias y sincronización de relojes.
- **Red/DNS:** resoluciones de nombres, conexiones y patrones de tráfico. Identificar conexiones repetidas o destinos poco habituales y correlacionarlos con el proceso y el usuario.
- **Correo y nube:** trazas de entrega, destinatarios, cabeceras, aperturas si constan, reglas de reenvío, accesos y descargas. Las ausencias en los registros no prueban ausencia de actividad.

### 2.5 Investigación OSINT de IP y dominios

El enunciado no facilita indicadores reales; por tanto, no es posible atribuir reputación ni identificar responsables. Procedimiento: anotar indicador, fuente, hora y contexto; consultar propiedad y ASN mediante RDAP/WHOIS y resolución DNS histórica si está disponible; revisar reputación en VirusTotal o fuentes de INCIBE; contrastar con registros propios, fechas, proceso, frecuencia y volumen. Documentar URL, fecha de consulta y resultado. Una IP compartida, VPN o nube no identifica necesariamente al atacante; un resultado negativo tampoco garantiza que sea segura. No cargar información sensible ni visitar enlaces desde un equipo de producción.

### 2.6 Ficha de registro inicial

- **Identificador:** INC-001 (ejemplo académico).
- **Fecha/hora de detección:** pendiente de confirmar; registrar zona horaria.
- **Responsable:** responsable de ciberseguridad designado.
- **Tipo y prioridad:** phishing con ejecución de malware; alta.
- **Activos:** equipo y cuenta del empleado; correo, carpetas y otros activos por comprobar.
- **Evidencias conocidas:** alerta del antivirus, conexiones externas e intentos de acceso comunicados por informática; detalles pendientes de recopilar.
- **Impacto:** posible acceso o extracción de datos; sin confirmar.
- **Acciones iniciales:** activar equipo, aislar el equipo y preservar registros.
- **Estado:** abierto, investigación en curso. Registrar cada acción, responsable, fecha, decisión y próxima revisión.

## 3. Investigación y análisis

### 3.1 Evidencias que hay que recopilar

Guardar el correo original con cabeceras completas y adjunto sin ejecutarlo; alertas del antivirus/EDR; registros del equipo, de autenticación, correo, firewall, DNS y carpetas; conexiones y procesos activos cuando sea seguro; inventario del equipo, usuario y red. Priorizar datos volátiles cuando sea posible sin retrasar una contención urgente. Registrar quién los obtiene, cómo y cuándo.

### 3.2 Preservación de la integridad

Trabajar sobre copias, no sobre originales; usar medios protegidos contra escritura cuando sea viable; almacenar evidencias cifradas y con acceso restringido; calcular SHA-256 de cada archivo al adquirirlo y al trasladarlo, anotando herramienta y resultado. Conservar el original y los registros de acceso. Si el riesgo exige actuar antes de completar la adquisición, se aísla primero y se documenta la decisión y su posible impacto.

### 3.3 Análisis del correo y del archivo

Examinar cabeceras completas: remitente visible y real, ruta de recepción, dirección de respuesta y resultados SPF, DKIM y DMARC, si constan. Un resultado válido no convierte automáticamente un correo en legítimo. Revisar asunto, redacción, enlaces y destinatarios; identificar a quien lo abrió y si otros lo recibieron.

Para el adjunto, calcular el hash y revisar nombre, tipo real, metadatos y relaciones con los procesos detectados. No ejecutarlo en producción. Si se necesita observar su comportamiento, personal cualificado lo analizará en una máquina virtual aislada y autorizada, sin acceso a datos corporativos y siguiendo un procedimiento seguro. No subir el archivo a servicios públicos sin autorización y valoración de confidencialidad. Buscar el mismo hash y otros indicadores en los equipos de la organización.

### 3.4 Análisis de conexiones y posible extracción

Correlacionar hora, equipo, usuario y proceso con IP, dominio, puerto, frecuencia y bytes enviados. Comparar con el comportamiento habitual y con los accesos a archivos. Revisar, si existen, registros de lectura, compresión y transferencias. Un gran volumen saliente o una conexión repetida son indicios que necesitan contexto; una conexión cifrada puede limitar el contenido observable. Elaborar una línea temporal y distinguir entre intento, acceso confirmado y extracción confirmada. Si no hay datos suficientes, declarar el resultado como indeterminado.

### 3.5 Cadena de custodia

Para cada evidencia se anotan: identificador, descripción, origen, fecha y hora con zona, persona que la recoge, método, hash SHA-256, ubicación y condiciones de almacenamiento. Cada entrega registra quién entrega y recibe, fecha, finalidad y firma o constancia equivalente; se verifica el hash tras el traslado.

**Ejemplo de asiento, no una intervención real:** E-001 | copia del correo original | origen: buzón afectado | recogida: [fecha y responsable] | hash: [resultado real] | almacenaje: [ubicación segura] | transferencia: [quién, cuándo y por qué].

### 3.6 Práctica real: cálculo de SHA-256

En un entorno local autorizado se creó un archivo inofensivo con los tres bytes `abc`, sin salto de línea. Se ejecutaron:

    printf abc > evidencia.txt
    sha256sum evidencia.txt > sha256.txt
    sha256sum -c sha256.txt

Resultado obtenido:

    ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad  evidencia.txt
    evidencia.txt: OK

La segunda orden guarda la huella; la tercera recalcula el hash y lo compara con el guardado. «OK» indica que coincide con esa referencia en el momento de la comprobación. Si cambia el archivo, el resultado deja de coincidir. Esto no demuestra que la referencia original sea auténtica: hay que protegerla y documentar su obtención. El resultado de esta prueba está recogido en el documento original. Los archivos auxiliares de esa ejecución no se han recuperado para este paquete. No se ha analizado malware real.

## 4. Respuesta y recuperación

### 4.1 Procedimiento de actuación

1. **Activar y coordinar.** El responsable de seguridad abre INC-001, asigna funciones y establece un canal alternativo seguro. Dirección decide prioridades; informática ejecuta; protección de datos y asesoría valoran las obligaciones.
2. **Contener equipos.** Aislar de la red el equipo afectado mediante EDR o desconexión física, manteniendo la capacidad de gestión segura si existe. No apagar ni reiniciar de forma automática: puede perderse evidencia volátil. Si la amenaza exige otra acción inmediata, documentar la decisión.
3. **Extender la búsqueda.** Localizar equipos con el correo, hash o comportamiento relacionado. Aislar los que muestren compromiso y delimitar el alcance, incluidos servidores y nube.
4. **Bloquear comunicaciones.** Bloquear indicadores verificados en firewall, DNS, proxy y correo, valorando efectos sobre servicios compartidos. Vigilar intentos alternativos; una IP puede cambiar o alojar servicios legítimos.
5. **Proteger identidades.** Desde un equipo fiable, deshabilitar o restringir cuentas comprometidas, revocar sesiones y tokens, restablecer contraseñas y revisar MFA, reglas de correo y accesos privilegiados. Coordinar cambios para no alertar al atacante antes de contener accesos persistentes; actuar inmediatamente si el daño continúa.
6. **Erradicar.** Identificar vía de entrada, persistencia, tareas, cuentas y configuraciones alteradas. Eliminar los mecanismos de acceso y corregir vulnerabilidades. Como opción preferente en equipos confirmados, reinstalar desde una imagen limpia y confiable; no asumir que borrar el adjunto basta.
7. **Recuperar.** Restaurar datos y servicios prioritarios desde copias anteriores al compromiso, probadas y aisladas. Validar integridad, permisos y funcionamiento; desplegar por fases en una red controlada y monitorizar antes de volver a producción.
8. **Cerrar y aprender.** Tras un periodo de vigilancia definido por el equipo, documentar alcance, impacto, decisiones, costes, notificaciones y pendientes. Celebrar una revisión, asignar mejoras y fechas, y probarlas posteriormente.

La prioridad inmediata es cortar el daño, incluso si se necesita preservar después parte de la evidencia. La recuperación debe ser aprobada por el responsable técnico y dirección cuando se haya controlado el acceso del atacante y exista un nivel de riesgo aceptable.

### 4.2 Ciberresiliencia

- **Anticipación:** inventario de activos, evaluación de riesgos, formación, copias probadas, registros y simulacros. Permite detectar y preparar la respuesta antes del ataque.
- **Resistencia:** MFA, mínimos privilegios, segmentación, parches y filtrado de correo. Limita la entrada y propagación.
- **Recuperación:** copias inmutables o desconectadas, planes de continuidad, restauraciones ensayadas y vuelta gradual. Reduce el tiempo de interrupción.
- **Evolución:** revisar lo sucedido, actualizar controles y formación, asignar responsables y comprobar que las mejoras funcionan en nuevos ejercicios.

## 5. Notificación y organismos de respuesta

### 5.1 Modelo de comunicación interna

**Asunto: Aviso de seguridad - correo que suplanta a Recursos Humanos**

Hola a todos: hemos detectado un correo sospechoso que aparenta proceder de Recursos Humanos. No abráis sus adjuntos ni pulséis sus enlaces. Si ya lo habéis hecho o habéis introducido vuestra contraseña, avisad inmediatamente al departamento de informática mediante [canal y teléfono interno]. No borréis el mensaje ni apaguéis el equipo sin recibir instrucciones. Estamos investigando el alcance y os comunicaremos las novedades por [canal alternativo]. Gracias por vuestra colaboración.

El mensaje se enviará desde un canal fiable y sin revelar datos innecesarios. Se adaptará a los hechos confirmados y lo aprobará el responsable de comunicación junto con seguridad.

### 5.2 Cuándo notificar una brecha de datos personales

Una sospecha de malware no demuestra por sí sola una brecha de datos personales. El responsable del tratamiento debe investigar si ha habido acceso, divulgación, pérdida, alteración o destrucción no autorizados y documentar lo sucedido. En cuanto tenga constancia de una brecha, debe evaluar el riesgo para los derechos y libertades de las personas, considerando tipo de datos, volumen, facilidad de identificación y posibles consecuencias.

Si es improbable que exista riesgo para esas personas, no se exige notificar a la autoridad, pero sí documentar la brecha y la justificación. En otro caso, debe notificarse a la autoridad competente —en este supuesto, normalmente la AEPD— sin dilación indebida y, si es posible, dentro de las **72 horas desde que el responsable tiene constancia de la brecha**. Si se supera el plazo, se explican los motivos; la información puede completarse por fases. No hay que esperar a conocer todos los detalles. Si el riesgo para las personas es alto, también hay que comunicarlo a los afectados sin dilación indebida, salvo que concurra una excepción legal aplicable. El encargado del tratamiento debe informar al responsable sin dilación indebida al conocer la brecha. [1][2]

La notificación debe incluir naturaleza del incidente, categorías y número aproximado de personas y registros si se conocen, contacto del delegado de protección de datos o punto de contacto, consecuencias probables y medidas adoptadas o previstas. En el caso planteado, se activa desde el inicio la valoración con el responsable de protección de datos; la extracción todavía no está confirmada.

### 5.3 CERT y CSIRT

Un CERT o CSIRT es un equipo especializado en preparación, detección, análisis y coordinación de respuesta a incidentes. Puede difundir alertas, asesorar en contención y recuperación, compartir indicadores y coordinarse con otros organismos. Su ámbito depende de su misión y del tipo de entidad afectada.

- **INCIBE-CERT:** equipo español de referencia para empresas y ciudadanía dentro de su ámbito. Para esta empresa privada sería el primer recurso a consultar. INCIBE ofrece el teléfono gratuito y confidencial **017** y canales de ayuda; consultar su web para horarios y condiciones vigentes. [3]
- **CCN-CERT:** equipo del Centro Criptológico Nacional, orientado principalmente al sector público y a los sistemas y entidades de su ámbito, incluidos determinados sistemas de interés estratégico. Una empresa privada ordinaria no debe asumir que recibe atención directa; puede colaborar cuando corresponda por su ámbito o por coordinación institucional. [4]

## 6. Simulación de reunión del equipo de respuesta

**Situación inicial:** reunión de emergencia por canal alternativo. Participan responsable de seguridad, técnico de sistemas, responsable de protección de datos y dirección. Las siguientes intervenciones son ficticias.

**Seguridad:** «Tenemos un equipo con ejecución maliciosa y conexiones externas. Aislamos el equipo, conservamos lo disponible y buscamos el mismo indicador en el resto».

**Sistemas:** «Se ha encontrado otro equipo infectado». **Decisión:** aislarlo también, registrar la hora y revisar si comparte correo, credenciales o accesos. Ampliar la búsqueda a los demás equipos y servidores. No asumir que la infección se limita a dos equipos.

**Protección de datos:** «Hay indicios de extracción de información». **Decisión:** conservar logs y analizar qué datos y personas podrían estar afectados. Diferenciar indicio de confirmación; valorar inmediatamente si ya hay constancia de una brecha y activar el plazo y las comunicaciones que correspondan, sin esperar al cierre de la investigación.

**Sistemas:** «El atacante mantiene acceso a la infraestructura». **Decisión:** elevar la prioridad, contener los accesos activos, aislar sistemas implicados y revocar sesiones y credenciales desde un entorno fiable. Revisar persistencia y cuentas privilegiadas. Coordinar las acciones y documentar su impacto; si hay daño en curso, contenerlo de inmediato.

**Dirección:** «Necesitamos recuperar todos los servicios ya». **Seguridad:** «Podemos restaurar primero los servicios críticos en un entorno controlado, pero reabrir todo con el atacante dentro puede provocar una nueva intrusión o más pérdida de datos». **Decisión:** acordar prioridades y alternativas temporales, restaurar desde copias fiables solo tras controlar el acceso, validar y monitorizar. Dirección acepta de forma informada el riesgo residual; seguridad documenta la decisión.

**Cierre:** fijar responsables y la hora de la próxima revisión. Mantener informadas a las áreas afectadas y registrar cada decisión.

## 7. Conclusiones

La gestión del incidente no termina al eliminar el archivo o reinstalar el equipo. La organización debe identificar la causa de entrada y los controles que permitieron su ejecución, comprobar si otras cuentas o equipos están afectados y verificar que las medidas implantadas reducen el riesgo de repetición. En el laboratorio se confirmó una alerta de autenticación fallida en Wazuh, se diagnosticó y corrigió un fallo de máscara de red, se registró la conexión de prueba mediante Sysmon y se comprobó el efecto del firewall mediante una prueba diferencial. El apartado 13 establece un plan verificable de mejora y criterios de cierre.

El correo fraudulento ha desencadenado un incidente que puede afectar a equipos, identidades, carpetas y datos de clientes. La respuesta debe empezar por limitar el daño y verificar el alcance, sin tratar la posible extracción como un hecho hasta disponer de pruebas. La recuperación exige eliminar el acceso del atacante y comprobar las copias antes de restaurar. Como mejora permanente, la empresa necesita formación, MFA, control de permisos, registros centralizados, copias probadas y un procedimiento de respuesta ensayado. La comunicación temprana y la evaluación de la brecha son tan importantes como el trabajo técnico.

## 8. Fuentes consultadas

[1] AEPD. Notificación de brechas de datos personales a la autoridad de control: https://www.aepd.es/derechos-y-deberes/cumple-tus-deberes/medidas-de-cumplimiento/brechas-de-datos-personales-notificacion

[2] AEPD. ¿A quién hay que notificar las brechas de datos personales?: https://www.aepd.es/preguntas-frecuentes/2-tus-obligaciones-como-responsable-del-tratamiento/11-brechas-de-datos-personales/FAQ-0233-a-quien-hay-que-notificar-las-brechas-de-datos-personales

[3] INCIBE. Línea de ayuda en ciberseguridad: https://www.incibe.es/linea-de-ayuda-en-ciberseguridad

[4] CCN-CERT. Misión y objetivos: https://www.ccn-cert.cni.es/es/sobre-nosotros/mision-y-objetivos.html

[5] NIST. SP 800-61 Rev. 3, recomendaciones de respuesta a incidentes (2025): https://csrc.nist.gov/pubs/sp/800/61/r3/final

[6] INCIBE. INCIBE-CERT: https://www.incibe.es/incibe-cert

Fuentes consultadas para preparar esta versión: noviembre de 2026.

## 9. Anexo: práctica reproducible y GitHub

La versión original hacía referencia a una carpeta `practica` con `evidencia.txt`, `sha256.txt` y `verificacion.txt`, generados durante la prueba del apartado 3.6; no se dispone de esos archivos originales en esta recopilación. En Linux, desde esa carpeta, ejecutar `sha256sum -c sha256.txt`. Para la entrega, realizar la prueba en un entorno autorizado y añadir una captura propia donde se vean los comandos y su resultado. En Windows PowerShell puede utilizarse `Get-FileHash .\evidencia.txt -Algorithm SHA256`; debe compararse el resultado con el hash documentado.

Propuesta de repositorio: este documento en Markdown, el PDF definitivo, la carpeta `practica` y una carpeta `capturas` con imágenes propias. No incluir muestras maliciosas, datos de clientes, credenciales, direcciones internas ni registros reales sin autorización. Revisar con el profesor si el repositorio debe ser público o privado. Este trabajo no se ha publicado en GitHub.

## 10. Práctica: investigación de una conexión de red simulada

El 22 de noviembre de 2026 se realizó una simulación en un laboratorio con dos máquinas virtuales de VirtualBox. Windows 11 representó el equipo investigado y Kali Linux un servidor de pruebas. La conexión fue creada deliberadamente: no se ejecutó malware ni se demostró una filtración. La actividad adapta el uso de Get-NetTCPConnection presentado en material de Jesús Ninoc: https://github.com/jesusninoc/scripting-and-security-2/blob/master/Windows%20Post%20Exploitation%20Cmdlets%20Execution%20%28PowerShell%29.md.

## 10.1 Preparación y conectividad

Las máquinas se conectaron a una red interna de laboratorio. Windows utilizó 192.168.56.11 y Kali 192.168.56.10. Desde Windows se ejecutó ping 192.168.56.10 y se recibieron cuatro respuestas, sin pérdida de paquetes. Esto confirmó la comunicación de red para la prueba.

## 10.2 Servidor y conexión simulada

En Kali se creó una carpeta temporal y se inició un servidor HTTP ligado a la dirección de laboratorio y al puerto 8080. Desde Windows, PowerShell abrió una conexión TCP hacia ese servidor. La conexión representa una comunicación a investigar; no reproduce el correo, la ejecución de malware ni el envío de datos.

## 10.3 Identificación de la conexión y el proceso

Get-NetTCPConnection mostró origen 192.168.56.11:52747, destino 192.168.56.10:8080, estado Established y PID 8464. Al consultar Get-Process -Id 8464, el nombre del proceso fue powershell. Estos valores son los observados en esta ejecución y pueden variar en otras.

## 10.4 Registro y preservación de la evidencia

Se creó la carpeta PracticaIncidente en el escritorio y se guardó la información de la conexión en conexion.txt. Se calculó su hash SHA-256 con Get-FileHash; el resultado aparece en la captura. El hash permite comparar el archivo con esa referencia y detectar cambios posteriores. En la práctica solo se calculó: no consta una segunda comprobación ni una cadena de custodia formal.

## 10.5 Cierre de la conexión

Se cerró la conexión con $conexion.Close(). La consulta posterior mostró TimeWait en lugar de Established, estado temporal asociado al cierre de TCP. A continuación se detuvo el servidor de Kali con Ctrl+C; la terminal confirmó su interrupción.

## 10.6 Conclusiones y límites

Se comprobó cómo relacionar una conexión TCP con un proceso en Windows, registrar sus datos y calcular una huella de integridad. La IP de Kali era un destino de laboratorio conocido y la conexión se creó intencionadamente. Ni la existencia de PowerShell ni una conexión por sí mismas demuestran actividad maliciosa o extracción de datos. No se analizaron malware, correo, tráfico ni datos personales reales.

## 10.7 Comandos utilizados

```text
# Kali Linux
mkdir -p /tmp/practica-incidente
cd /tmp/practica-incidente
python3 -m http.server 8080 --bind 192.168.56.10

# Windows PowerShell
$conexion = [System.Net.Sockets.TcpClient]::new("192.168.56.10", 8080)
Get-NetTCPConnection -RemoteAddress 192.168.56.10 -RemotePort 8080 |
  Select-Object LocalAddress, LocalPort, RemoteAddress, RemotePort, State, OwningProcess
Get-Process -Id 8464
New-Item -ItemType Directory -Path "$HOME\Desktop\PracticaIncidente" -Force
Get-NetTCPConnection -RemoteAddress 192.168.56.10 -RemotePort 8080 |
  Select-Object LocalAddress, LocalPort, RemoteAddress, RemotePort, State, OwningProcess |
  Format-List | Out-File "$HOME\Desktop\PracticaIncidente\conexion.txt"
Get-Content "$HOME\Desktop\PracticaIncidente\conexion.txt"
Get-FileHash "$HOME\Desktop\PracticaIncidente\conexion.txt" -Algorithm SHA256
$conexion.Close()
Get-NetTCPConnection -RemoteAddress 192.168.56.10 -RemotePort 8080
```

## 10.8 Capturas

**Captura 1. Configuración de red y prueba de comunicación entre las máquinas.**

![Captura 1](capturas/01_red_windows.jpeg)

**Captura 2. Servidor de pruebas iniciado en Kali Linux.**

![Captura 2](capturas/02_servidor_kali.jpeg)

**Captura 3. Creación de la conexión TCP desde PowerShell.**

![Captura 3](capturas/03_conexion_windows.jpeg)

**Captura 4. Consulta de la conexión: direcciones, puertos, estado y PID.**

![Captura 4](capturas/04_conexion_activa.jpeg)

**Captura 5. Identificación del proceso asociado al PID.**

![Captura 5](capturas/05_proceso.jpeg)

**Captura 6. Contenido de la evidencia guardada en conexion.txt.**

![Captura 6](capturas/06_evidencia.jpeg)

**Captura 7. Cálculo de la huella SHA-256 de la evidencia.**

![Captura 7](capturas/07_hash.jpeg)

**Captura 8. Cierre de la conexión y estado temporal TimeWait.**

![Captura 8](capturas/08_cierre.jpeg)

**Captura 9. Detención del servidor de pruebas en Kali.**

![Captura 9](capturas/09_fin_servidor.jpeg)



## 11. Ampliación: laboratorio SOC, detección y contención

### 11.1 Arquitectura y alcance

El laboratorio autorizado utiliza VirtualBox, sin Windows Server. Se incorporó Ubuntu Server con Wazuh para centralizar la monitorización de un puesto Windows 11. Kali Linux representa un destino de comunicaciones controlado, no un atacante real. El escenario empresarial y la simulación técnica son independientes: no se emplearon datos de clientes ni se acredita una intrusión real.

| Equipo | Dirección de laboratorio | Función |
|---|---|---|
| Windows 11 | 192.168.56.11 | Puesto del empleado, agente Wazuh |
| Kali Linux | 192.168.56.10 | Servidor HTTP de pruebas, TCP 8080 |
| Ubuntu Server | 192.168.56.12 | Wazuh Manager y panel web |

Windows cuenta además con una interfaz NAT 10.0.2.15. El panel Wazuh se consultó desde Windows mediante HTTPS. Las direcciones son privadas y no son indicadores de compromiso públicos.

### 11.2 Disponibilidad del SIEM y conexión del agente

En Ubuntu se comprobó el estado del servicio y la escucha TCP del manager:

```bash
sudo systemctl status wazuh-manager
sudo ss -lntp | grep 1514
sudo /var/ossec/bin/agent_control -l
```

En Windows se consultó el servicio:

```powershell
Get-Service WazuhSvc
```

El manager estaba activo, `wazuh-remoted` escuchaba en 0.0.0.0:1514 y WazuhSvc estaba Running. El agente 001, PC-EMPLEADO-01, figuraba Active. Aunque una comprobación TCP directa había fallado según el registro de trabajo, el estado del agente y la recepción de una alerta posterior aportan evidencia funcional de comunicación. No se atribuye una causa concreta al fallo de la prueba TCP.

**Evidencia 18. Wazuh Manager activo (running).**

![Wazuh Manager activo (running).](capturas/18_wazuh_manager.png)

**Evidencia 19. Puerto TCP 1514 en escucha.**

![Puerto TCP 1514 en escucha.](capturas/19_wazuh_puerto.png)

**Evidencia 20. Servicio WazuhSvc en estado Running.**

![Servicio WazuhSvc en estado Running.](capturas/20_wazuh_agente_servicio.png)

**Evidencia 21. Agente 001 PC-EMPLEADO-01 en estado Active.**

![Agente 001 PC-EMPLEADO-01 en estado Active.](capturas/21_wazuh_agente_activo.png)

### 11.3 Detección de autenticación fallida

Se investigó el evento Windows Security 4625, correspondiente a un inicio de sesión fallido. En Ubuntu se consultaron las alertas almacenadas por el manager:

```bash
sudo grep '"eventID":"4625"' /var/ossec/logs/alerts/alerts.json | tail -n 2
```

En el panel web, Threat Hunting > Events, se utilizó el filtro `data.win.system.eventID: "4625"` y un intervalo de 24 horas.

| Campo | Resultado observado |
|---|---|
| Fecha de alerta | 30/11/2026, 22:36:05 UTC (23:36:05 en el panel) |
| Agente | 001, PC-EMPLEADO-01 |
| IP del agente | 192.168.56.11 |
| Evento | 4625 |
| Regla Wazuh | 60122 |
| Nivel | 5 |
| Descripción | Logon Failure - Unknown user or bad password |
| Resultado del filtro web | 1 evento |

La alerta demuestra que el SIEM recibe y procesa un registro de autenticación de Windows. La consulta JSON y la interfaz gráfica son dos vistas de la misma alerta, no dos incidentes. Un fallo aislado no demuestra fuerza bruta ni compromiso; se investigaría su frecuencia, usuario, origen, contexto y posibles accesos posteriores. El registro recoge un inicio de sesión de tipo 2 y origen local; no acredita acceso remoto de Kali.

**Evidencia 22. Alerta JSON: evento 4625, regla 60122, nivel 5.**

![Alerta JSON: evento 4625, regla 60122, nivel 5.](capturas/22_wazuh_evento_4625_servidor.png)

**Evidencia 23. Threat Hunting: un evento, regla 60122, nivel 5.**

![Threat Hunting: un evento, regla 60122, nivel 5.](capturas/23_wazuh_evento_4625_dashboard.png)

### 11.4 Contención mediante firewall

Se pretende impedir la comunicación saliente del puesto hacia el servidor HTTP de laboratorio. Inicialmente se observó un fallo de conectividad: `Test-NetConnection 192.168.56.10 -Port 8080` devolvió False antes de crear la regla. Los adaptadores de Windows estaban activos; ARP registró la IP de Kali y el servidor Python escuchaba en 8080. Estas observaciones no determinan por sí solas la causa del fallo.

Durante la configuración se empleó accidentalmente `New-NetFirewallHyperVRule`, que administra otro tipo de firewall. También se crearon reglas adicionales por usar New en lugar de Get. No consta su eliminación; deben revisarse antes de reutilizar el laboratorio. Finalmente se utilizó el cmdlet convencional y el nombre exacto de la regla creada:

```powershell
New-NetFirewallRule -DisplayName "Bloque C2" -Direction Outbound -RemoteAddress 192.168.56.10 -Protocol TCP -RemotePort 8080 -Action Block
Get-NetFirewallRule -DisplayName "Bloque C2" | Format-Table DisplayName,Enabled,Direction,Action
```

Resultado: Bloque C2, True, Outbound, Block. La creación mostró estado OK en el almacén persistente. La configuración quedó acreditada el 30 de noviembre; su eficacia se comprobó el 1 de diciembre mediante la prueba diferencial del apartado 11.7. El nombre C2 identifica la simulación; no implica que exista un servidor malicioso real.

La validación posterior se documenta en el apartado 11.7. La reactivación final debe comprobarse antes de reutilizar el laboratorio. No desactivar el firewall completo.

**Evidencia 10. Prueba TCP inicial fallida; origen NAT.**

![Prueba TCP inicial fallida; origen NAT.](capturas/10_tcp_fallido.png)

**Evidencia 12. Dos adaptadores activos; Windows usa también 192.168.56.11.**

![Dos adaptadores activos; Windows usa también 192.168.56.11.](capturas/12_adaptadores_windows.png)

**Evidencia 14. Entrada ARP dinámica para 192.168.56.10.**

![Entrada ARP dinámica para 192.168.56.10.](capturas/14_arp_windows.png)

**Evidencia 15. Servidor Python escuchando en TCP 8080.**

![Servidor Python escuchando en TCP 8080.](capturas/15_http_kali.png)

**Evidencia 29. Creación correcta de Bloque C2: salida, TCP 8080, IP 192.168.56.10.**

![Creación correcta de Bloque C2: salida, TCP 8080, IP 192.168.56.10.](capturas/29_firewall_creacion.png)

**Evidencia 32. Regla Bloque C2 habilitada, Outbound, Block.**

![Regla Bloque C2 habilitada, Outbound, Block.](capturas/32_firewall_verificacion.png)

### 11.5 Actividades adicionales de la ampliación

El registro de trabajo de las sesiones anteriores menciona monitorización de integridad (FIM), Sysmon, Wireshark, EICAR/Defender y permisos NTFS. Las capturas originales de esas sesiones no están disponibles en esta recopilación. Por tanto, se describe su finalidad sin atribuirles resultados concretos no verificables:

| Control | Finalidad y comprobación que debe documentarse |
|---|---|
| FIM | Detectar creación o modificación de archivos de prueba y consultar la alerta asociada. |
| Sysmon | Relacionar eventos de creación de proceso y conexiones de red con su contexto. |
| Wireshark | Observar el tráfico autorizado entre máquinas y diferenciar conexión de transferencia de datos. |
| Defender / EICAR | Verificar el funcionamiento del antivirus con un archivo de prueba inocuo; no es malware real. |
| NTFS | Comprobar mínimos privilegios mediante una cuenta de prueba y permisos de carpeta. |

Estas actividades no sustituyen las evidencias originales. No se ha ejecutado una campaña de phishing real ni se ha incluido FTK o análisis forense especializado.

### 11.6 Recuperación y cierre del laboratorio

El procedimiento empresarial de recuperación se desarrolla en el apartado 4. En la práctica inicial se cerró la conexión TCP y se detuvo el servidor HTTP. Para la ampliación se propone comprobar el estado de servicios, revisar las reglas temporales y accidentales, conservar únicamente la configuración autorizada y volver a una instantánea limpia si procede. No se ha demostrado una restauración de copias ni una erradicación real del malware.

### 11.7 Diagnóstico, corrección y validación del 1 de diciembre

**Diagnóstico de causa raíz de la incidencia del laboratorio.** Kali no respondía a Windows ni alcanzaba Ubuntu. Con `ip -br a` y `ip route` se observó que eth1 tenía 192.168.56.10/32 y no existía una ruta directa para 192.168.56.0/24. Se corrigió el prefijo a /24; el sistema incorporó la ruta de subred. Windows pasó de cuatro paquetes perdidos a cuatro recibidos y Kali alcanzó Ubuntu sin pérdidas. Kali seguía sin recibir respuesta ICMP desde Windows, lo que podría deberse a su política de entrada; no se modificó ni se confirmó esa causa. El cambio de dirección mediante `ip addr` es temporal; su persistencia no se ha verificado.

```bash
ip -br a
ip route
sudo ip addr del 192.168.56.10 dev eth1
sudo ip addr add 192.168.56.10/24 dev eth1
ip route
ping -c 4 192.168.56.12
```

La eliminación inicial sin prefijo produjo una advertencia; la segunda eliminación explícita devolvió que la dirección ya no existía, porque la primera la había retirado. La adición posterior fue correcta. Este diagnóstico demuestra una incidencia técnica de configuración, no un ataque.

**Validación de la contención.** Con el servidor HTTP activo en Kali, Windows obtuvo `PingSucceeded: True` y `TcpTestSucceeded: False`. Se consultaron las reglas activas y se identificó Bloque C2. Al deshabilitar temporalmente únicamente esa regla en el laboratorio, la misma prueba TCP devolvió True. Esto aporta evidencia del efecto de la regla sobre la comunicación concreta, sin desactivar el firewall general.

```powershell
Get-NetFirewallRule -Direction Outbound -Action Block -Enabled True
Disable-NetFirewallRule -DisplayName "Bloque C2"
Test-NetConnection 192.168.56.10 -Port 8080
```

Por seguridad, el procedimiento de cierre exige `Enable-NetFirewallRule -DisplayName "Bloque C2"` y repetir la prueba para comprobar que vuelve a fallar. No se dispone de captura que acredite esa última repetición.

**Detección e investigación con Sysmon.** Se comprobó el servicio Sysmon64 en estado Running y se consultaron los eventos 3 de conexión de red. El evento del 1 de diciembre a las 13:39:00 (12:38:59.264 UTC en el registro) identifica powershell.exe, PID 7920, origen 192.168.56.11:58761, destino 192.168.56.10:8080, TCP. Se relaciona el comportamiento con el proceso y el destino del laboratorio. La conexión fue intencionada y no acredita malware ni fuga de datos.

```powershell
Get-Service *Sysmon*
Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Sysmon/Operational'; ID=3} -MaxEvents 200 | Where-Object Message -Match '192\.168\.56\.10' | Format-List TimeCreated,Message
```

Se comprobó además que el agente ya tenía configurados los canales de Sysmon y Defender, por lo que no se duplicaron las entradas. La recepción centralizada está acreditada para la autenticación fallida del apartado 11.3; no se atribuye al SIEM una alerta de red que no se haya observado. La detección local y la centralizada se distinguen expresamente.

**Evidencia 33. Kali no recibe respuesta de Windows ni de Ubuntu.**

![Kali no recibe respuesta de Windows ni de Ubuntu.](capturas/33_fallo_ping_kali.png)

**Evidencia 34. eth1 con prefijo /32; falta ruta directa a la subred.**

![eth1 con prefijo /32; falta ruta directa a la subred.](capturas/34_diagnostico_prefijo.png)

**Evidencia 35. Cambio a /24, ruta directa y ping correcto a Ubuntu.**

![Cambio a /24, ruta directa y ping correcto a Ubuntu.](capturas/35_correccion_red.png)

**Evidencia 36. Windows pasa de 100 % a 0 % de pérdida hacia Kali.**

![Windows pasa de 100 % a 0 % de pérdida hacia Kali.](capturas/36_ping_windows_recuperado.png)

**Evidencia 37. Servidor HTTP de laboratorio escuchando en 8080.**

![Servidor HTTP de laboratorio escuchando en 8080.](capturas/37_http_kali.png)

**Evidencia 38. Ping correcto y prueba TCP fallida con la regla activa.**

![Ping correcto y prueba TCP fallida con la regla activa.](capturas/38_tcp_bloqueado.png)

**Evidencia 39. Regla Bloque C2 activa, saliente y de bloqueo.**

![Regla Bloque C2 activa, saliente y de bloqueo.](capturas/39_regla_activa.png)

**Evidencia 40. Desactivación de la regla y prueba TCP exitosa.**

![Desactivación de la regla y prueba TCP exitosa.](capturas/40_tcp_permitido.png)

**Evidencia 41. Servicio Sysmon64 activo y eventos de conexión.**

![Servicio Sysmon64 activo y eventos de conexión.](capturas/41_sysmon_activo.png)

**Evidencia 42. Evento 3 de la conexión de PowerShell al destino de prueba.**

![Evento 3 de la conexión de PowerShell al destino de prueba.](capturas/42_sysmon_conexion.png)

**Evidencia 43. Configuración existente de canales Sysmon y Defender en el agente.**

![Configuración existente de canales Sysmon y Defender en el agente.](capturas/43_canales_agente.png)

## 12. Matriz de resultados y limitaciones

| Bloque | Desarrollo | Evidencia |
|---|---|---|
| 1. Prevención y concienciación | Riesgos, normas, formación, cartel, guía y criptografía | Apartado 1 |
| 2. Detección y auditoría | Clasificación, registros, herramientas, ficha y alerta SIEM | Apartados 2, 11.2–11.3 y 11.7 |
| 3. Investigación y análisis | Correlación de procesos y conexiones, integridad SHA-256 | Apartados 3 y 10 |
| 4. Respuesta y recuperación | Procedimiento y regla de contención configurada | Apartados 4, 11.4 y 11.7; prueba diferencial realizada |
| 5. Notificación | Comunicación interna, brechas, CERT/CSIRT | Apartado 5; modelos académicos |
| 6. Simulación | Reunión y decisiones de respuesta | Apartado 6; ejercicio de mesa ficticio |

**Conclusión de la ampliación.** Se ha demostrado la recepción de alertas de Windows en Wazuh y la configuración de una regla de bloqueo. Se conserva la prueba inicial de conexión e identificación de proceso y su huella SHA-256. La prueba diferencial confirmó el efecto del bloqueo en el laboratorio. No se ha confirmado exfiltración ni ataque real. La empresa debería combinar controles de prevención, monitorización centralizada, procedimientos ensayados y validación de la recuperación.

**Inventario.** El ZIP incluye 32 capturas recuperadas de la entrega anterior y 11 capturas seleccionadas del 1 de diciembre, con un índice y huellas SHA-256. Las imágenes de sesiones intermedias no recuperadas no se presentan como disponibles. El enunciado literal no se ha recuperado como documento independiente; los seis bloques siguen la estructura del trabajo previo.

**Referencias técnicas complementarias para consulta:** documentación oficial Wazuh (https://documentation.wazuh.com/), Microsoft Learn (https://learn.microsoft.com/powershell/module/netsecurity/new-netfirewallrule) y documentación de eventos Windows (https://learn.microsoft.com/windows/security/threat-protection/auditing/event-4625). Se conserva la bibliografía del trabajo inicial.


## 13. Análisis de causa raíz y plan de mejora

### 13.1 Reconstrucción del incidente y preguntas de investigación

En el caso empresarial, el vector inicial conocido por el enunciado es un correo que suplanta a Recursos Humanos; el trabajador ejecutó un adjunto. A continuación se observaron alertas de antivirus, conexiones sospechosas e intentos de acceso a recursos compartidos. La salida de datos de clientes es una sospecha, no un hecho acreditado. No se dispone de una cronología con horas reales. La secuencia descrita no demuestra por sí sola que todos los eventos compartan un origen.

Como responsable, abriría INC-001, asignaría gravedad provisional alta por el posible impacto sobre datos y recursos compartidos, y revisaría esa clasificación cuando se conociera el alcance. Aislaría los equipos sospechosos, preservaría el correo original y los registros disponibles, y coordinaría la búsqueda de indicadores en el resto de la organización. La protección de las personas y la continuidad de servicios críticos se valorarían junto con Dirección y protección de datos.

### 13.2 Causa inmediata, factores contribuyentes y comprobaciones

| Hallazgo o hipótesis | Qué comprobar | Qué permitiría concluir |
|---|---|---|
| Correo fraudulento y ejecución (enunciado) | Cabeceras, trazas de entrega, adjunto, registros de ejecución y alerta de antivirus | Vector, destinatarios y secuencia de ejecución |
| Posible fallo del filtro de correo | Política aplicada, resultado SPF/DKIM/DMARC, clasificación y cuarentena | Si el control existía y por qué permitió el mensaje |
| Posible restricción de ejecución insuficiente | Políticas de aplicaciones, privilegios y registros del endpoint | Si la ejecución se permitió y bajo qué permisos |
| Posible acceso a carpetas compartidas | Registros de acceso, permisos efectivos, usuario y equipo origen | Intentos frente a accesos efectivos y alcance |
| Posible extracción de información | Registros proxy/DNS/firewall, volumen, destino y auditoría de archivos | Si hubo transferencias y qué datos pudieron verse afectados |
| Falta de procedimiento formal (enunciado) | Entrevistas, inventario, asignación de responsabilidades | Carencia organizativa y necesidades de preparación |

No atribuiría automáticamente la responsabilidad al empleado: la ejecución es el desencadenante inmediato, pero hay que determinar qué barreras técnicas y organizativas faltaban o no funcionaron. Tampoco interpretaría un inicio de sesión fallido aislado como prueba de fuerza bruta.

### 13.3 Registro de decisiones y adaptación en el laboratorio

| Situación observada | Decisión y razonamiento | Resultado y límite |
|---|---|---|
| Conexión TCP establecida en la primera simulación | Relacionar conexión y PID, consultar el proceso y conservar la salida | PowerShell, PID 8464; evidencia con hash, sin malware real |
| Necesidad de supervisión centralizada | Incorporar Ubuntu y Wazuh en vez de depender solo del puesto | Manager activo y agente 001 activo |
| Dudas sobre conectividad y detección | Consultar servicios y alertas JSON además del panel | Evento 4625, regla 60122, nivel 5; dos vistas de una alerta |
| Fallo de conectividad | Revisar interfaces y rutas de Kali; corregir prefijo /32 a /24 | Windows recupera ping hacia Kali; Kali recupera ping hacia Ubuntu |
| Error al utilizar cmdlets de firewall | Utilizar New-NetFirewallRule y verificar con Get-NetFirewallRule | Bloque C2 habilitada; TCP falla con la regla activa y funciona al desactivarla |

La dificultad de conectividad se resolvió mediante diagnóstico de interfaces y rutas. La comparación posterior permite separar el fallo de red del efecto del control de contención. La evidencia de autenticación en Ubuntu y el panel confirma que la ruta de monitorización funcionó para ese evento, aunque otras comprobaciones TCP fallaran.

### 13.4 Plan correctivo y preventivo

Los plazos se cuentan desde la activación del plan empresarial y son propuestas, no actuaciones ya ejecutadas.

| Prioridad / plazo | Acción y responsable | Verificación de eficacia |
|---|---|---|
| Inmediata | Seguridad y TI: aislar afectados, conservar evidencias, buscar el correo y bloquear indicadores confirmados | Inventario de afectados y aislamiento comprobado; búsqueda documentada |
| 24 horas | Identidad: restringir cuentas comprometidas, revocar sesiones y revisar accesos | Sesiones revocadas; accesos autorizados comprobados |
| 72 horas | Seguridad y protección de datos: valorar alcance y posible brecha | Decisión motivada, notificación cuando proceda según apartado 5 |
| 7 días | Correo y endpoint: revisar filtros, adjuntos, ejecución y parches | Prueba inocua de correo y ejecución; registro del control |
| 14 días | SOC: ajustar reglas Wazuh y definir responsables de alertas | Pruebas positiva/negativa y trazabilidad hasta el panel |
| 30 días | TI: revisar permisos de carpetas, segmentación y copias | Pruebas de acceso autorizado/denegado y restauración controlada |
| 30 días | RR. HH. y Seguridad: formación y ejercicio de respuesta | Medir comunicaciones de phishing y tiempos de respuesta; revisión de resultados |

### 13.5 Erradicación, recuperación y cierre

No devolvería un equipo comprometido a producción únicamente porque un antivirus dejó de alertar. Tras la contención y la recogida de evidencias, evaluaría la confianza en el sistema. Si no es posible garantizar su integridad, optaría por reconstruirlo desde una imagen conocida y fiable, aplicar actualizaciones, restaurar solo datos comprobados y renovar credenciales desde un equipo seguro. Antes de reconectar comprobaría el agente, las políticas, el antivirus y los accesos necesarios; mantendría vigilancia reforzada. La ausencia de alertas, por sí sola, no demuestra ausencia de compromiso.

En el laboratorio se recuperó la conectividad y se demostró el efecto del bloqueo mediante la comparación del mismo destino y puerto con la regla activa y desactivada. Queda por documentar la reactivación final, comprobar que no afecta a servicios legítimos y hacer persistente la configuración de red. También se deben revisar las reglas creadas accidentalmente.

Cerraría el incidente empresarial cuando se delimite el alcance razonablemente, se controle el acceso del atacante, se verifique la recuperación, se documenten las decisiones de notificación y queden asignadas las acciones pendientes. Si persiste una incertidumbre relevante, se registrará como riesgo residual, con responsable y fecha de revisión. Dirección y Seguridad aprobarán el cierre.

### 13.6 Lecciones aprendidas y seguimiento

En una revisión posterior, Seguridad, TI, Dirección, RR. HH. y protección de datos reconstruirían la cronología, identificarían los controles deficientes sin convertir al trabajador en único culpable y acordarían mejoras. Se medirían el tiempo de detección y contención, el porcentaje de agentes activos, el resultado de las pruebas de reglas, los permisos revisados y la eficacia de las simulaciones de phishing. No se inventan valores de referencia: primero se establece una línea base y se fijan objetivos realistas con los responsables.

Mi aprendizaje principal es que la seguridad exige investigar y verificar. Una prueba fallida es información útil para revisar el diagnóstico; una regla configurada no equivale a una regla eficaz; una alerta no equivale a un compromiso confirmado. El objetivo final es que la organización pueda explicar qué pasó, por qué ocurrió, qué hizo para limitar el impacto y cómo ha comprobado que es menos probable que vuelva a ocurrir.
