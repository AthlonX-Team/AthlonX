// Largo máximo de un correo (estándar RFC 5321). Evita que un texto enorme pegado en el campo trabe la página
// o llegue a la base de datos, que también lo limita.
export const EMAIL_MAX_LENGTH = 254
