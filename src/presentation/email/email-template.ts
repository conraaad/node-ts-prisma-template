interface ValidationEmailParams {
  userName: string;
  tokenUrl: string;       // La URL completa amb el token (ex: https://tudomini.com/verify?token=...)
  expirationHours?: number; // Opcional: per informar quant de temps tenen
}

export const getValidationEmailTemplate = ({ 
  userName, 
  tokenUrl, 
  expirationHours
}: ValidationEmailParams): string => {
  return `
    <!DOCTYPE html>
    <html lang="ca" style="margin:0; padding:0;">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Verifica el teu correu electrònic</title>
      </head>
      <body style="margin:0; padding:0; background-color:#ffffff; font-family:Arial, Helvetica, sans-serif; color:#000000;">
        <table align="center" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px; margin:auto; background-color:#ffffff; border:1px solid #e0e0e0;">
          
          <tr>
            <td style="background-color:#000000; color:#ffffff; text-align:center; padding:30px 20px; font-size:24px; letter-spacing:1px; font-weight:bold;">
              f&F
            </td>
          </tr>

          <tr>
            <td style="padding:40px 20px; text-align:center;">
              <h1 style="margin:0; font-size:26px;">Hola, ${userName}!</h1>
              <p style="font-size:16px; color:#333333; margin-top:15px;">
                Gràcies per registrar-te. Per confirmar el teu compte i començar a utilitzar la plataforma, només cal que facis clic al botó de sota.
              </p>
            </td>
          </tr>

          <tr>
            <td align="center" style="padding:20px 30px;">
              <a href="${tokenUrl}" style="background-color:#000000; color:#ffffff; text-decoration:none; padding:15px 35px; border-radius:4px; font-weight:bold; display:inline-block; font-size:16px;">
                Verificar el meu compte
              </a>
            </td>
          </tr>

          <tr>
            <td style="padding:20px 30px; line-height:1.6; color:#666666; font-size:14px; text-align:center;">
              <p>
                Aquest enllaç de verificació <strong>expirarà en ${expirationHours} hores</strong>.
              </p>
              <p style="margin-top:10px;">
                Si el botó no funciona, pots copiar i enganxar aquesta URL al teu navegador:<br>
                <span style="color:#000000; word-break:break-all;">${tokenUrl}</span>
              </p>
            </td>
          </tr>

          <tr>
            <td style="background-color:#f9f9f9; color:#999999; text-align:center; padding:30px 20px; font-size:11px;">
              © ${new Date().getFullYear()} f&F.<br>
              Has rebut aquest correu perquè t'has registrat a la nostra plataforma.<br>
              Si no has estat tu, pots ignorar aquest missatge amb total seguretat.
            </td>
          </tr>
          
        </table>
      </body>
    </html>
  `;
};