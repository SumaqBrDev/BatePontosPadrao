# Manual de Usuario — Privacidad y Consentimientos LGPD

> **Estado:** Este manual describe la implementación técnica de desarrollo. Los textos legales y las reglas finales de tratamiento están pendientes de aprobación del responsable legal/DPO.

## 1. Objetivo

BatePontosPadrao permite consultar los documentos legales aplicables, registrar decisiones de consentimiento por finalidad y versión, revocar finalidades opcionales y solicitar una exportación de los datos personales propios.

Aceptar una casilla no constituye por sí solo una certificación jurídica. La aprobación legal de los documentos, finalidades, bases legales, retención y responsables es obligatoria antes de producción.

## 2. Documentos legales públicos

Cualquier visitante puede acceder a:

- `/termos` — Termos de Serviço.
- `/privacidade` — Política de Privacidade.
- `/cookies` — Política de Cookies y preferencias.

Cada página muestra el título, la versión, la fecha de vigencia y la referencia/hash del documento publicado.

Si una página muestra el marcador de aprobación pendiente, el documento todavía no está listo para producción.

## 3. Crear una cuenta

1. Abra `/solicitar-assinatura`.
2. Complete e-mail, nombre completo y CPF.
3. Revise los enlaces de Termos de Serviço y Política de Privacidade.
4. Abra los documentos en otra pestaña si necesita leerlos sin perder los datos del formulario.
5. Marque la casilla obligatoria únicamente después de leer los documentos.
6. Opcionalmente, seleccione marketing o newsletter si desea recibir esas comunicaciones.
7. Recuerde: las opciones de marketing/newsletter son opcionales y no deben ser necesarias para crear la cuenta.
8. Seleccione **Criar empresa e iniciar trial grátis**.
9. Si falta la aceptación obligatoria, el sistema no envía el formulario.
10. Si no se puede comprobar la versión de los documentos, espere y use el botón de reintento; no intente continuar con información no verificable.

## 4. Re-consentimiento de usuarios existentes

Cuando una versión obligatoria cambia o un usuario todavía no tiene evidencia válida:

1. Inicie sesión normalmente.
2. El sistema abrirá la pantalla de re-consentimiento antes de permitir operaciones protegidas.
3. Lea las versiones actuales de Termos y Privacidade.
4. Marque la aceptación obligatoria.
5. Confirme el envío.
6. El sistema volverá a la pantalla que intentaba abrir.
7. La opción de cerrar sesión permanece disponible aunque el consentimiento esté pendiente.

## 5. Consultar consentimientos

Después de iniciar sesión:

1. Abra el menú **Privacidade**.
2. Entre en la pantalla de consentimientos.
3. Revise el estado actual por finalidad.
4. Revise el historial para identificar versión, fecha, origen y estado de cada evento.
5. Los eventos anteriores no se reemplazan cuando se registra una nueva decisión.

## 6. Revocar consentimientos opcionales

1. Abra **Privacidade** → consentimientos.
2. Localice una finalidad opcional, como marketing o newsletter.
3. Seleccione **Revogar**.
4. Confirme la acción.
5. Compruebe que aparece un nuevo evento de revocación en el historial.

No use la revocación opcional para intentar borrar la cuenta. La revocación de marketing/newsletter no elimina los datos operativos ni la cuenta.

Los documentos obligatorios de servicio no se revocan desde esta acción estándar. Si necesita ejercer un derecho relacionado con esos documentos, use el canal de privacidad definido por el responsable legal.

## 7. Exportar mis datos

1. Abra la pantalla de consentimientos.
2. Seleccione **Exportar meus dados**.
3. Guarde el archivo JSON descargado en un lugar seguro.
4. Revise que el archivo contenga únicamente sus datos autorizados y el historial de consentimientos.
5. No comparta el archivo públicamente: puede contener información personal y registros de actividad.

La exportación no debe contener contraseñas, hashes de contraseña, tokens, claves, secretos ni datos de otros usuarios.

## 8. Preferencias de cookies y scripts opcionales

1. Al abrir la aplicación por primera vez, revise el panel de preferencias.
2. Seleccione una de las opciones:
   - aceptar todas las categorías disponibles;
   - permitir solamente las necesarias;
   - personalizar categorías.
3. Las categorías opcionales comienzan sin consentimiento.
4. Puede modificar la decisión desde el panel de privacidad.
5. Las preferencias se guardan con la versión de la política y la fecha de decisión.

Actualmente no hay proveedores opcionales activos. La aplicación mantiene el bloqueo para evitar que futuras integraciones carguen scripts sin pasar por el control de consentimiento.

## 9. Qué no hacer

- No marcar la casilla obligatoria por otra persona.
- No marcar automáticamente consentimientos opcionales.
- No usar la cuenta de otra persona para solicitar una exportación.
- No compartir archivos de exportación en Jira, chats públicos o tickets sin protección.
- No copiar documentos legales de desarrollo a producción sin aprobación.
- No agregar analytics, pixels, chat o publicidad sin registrar el proveedor y su categoría de consentimiento.
- No interpretar este sistema como certificación legal.

## 10. Recuperación ante errores

### Los documentos legales no cargan

1. Confirme la conexión de red.
2. Presione el botón de reintento.
3. Si el problema continúa, no complete el alta.
4. Informe la hora, la ruta y el mensaje visible al soporte.

### El sistema solicita re-consentimiento repetidamente

1. Verifique que la aceptación fue confirmada.
2. Cierre sesión e inicie sesión nuevamente.
3. Si continúa, informe la cuenta afectada y el mensaje `CONSENT_REQUIRED` al soporte por el canal privado. Nunca envíe la contraseña.

### La exportación falla

1. Reintente desde una sesión autenticada válida.
2. No envíe tokens ni credenciales al soporte.
3. Solicite asistencia por el contacto de privacidad.

## 11. Canal de privacidad y responsabilidades

- Responsable del tratamiento: **pendiente de aprobación legal/DPO**.
- Contacto de privacidad: **pendiente de aprobación legal/DPO**.
- Administradores: pueden consultar historial de usuarios de su propia empresa únicamente cuando la autorización del proyecto lo permita.
- Usuarios: pueden consultar sus propios registros, revocar finalidades opcionales y solicitar una exportación.
- Superadministradores: siguen las reglas de gobernanza definidas por el responsable del proyecto; no deben usar privilegios técnicos para acceder indiscriminadamente a datos personales.

## 12. Rutas de referencia

- Login: `/login`
- Alta: `/solicitar-assinatura`
- Termos: `/termos`
- Privacidade: `/privacidade`
- Cookies: `/cookies`
- Re-consentimiento: `/privacidade/reconsentimento`
- Consentimientos: `/privacidade/consentimentos`
