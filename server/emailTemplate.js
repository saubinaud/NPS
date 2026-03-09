/**
 * Genera el HTML del email NPS con branding Unaluka.
 * @param {object} order - La orden con datos del cliente
 * @param {string} surveyUrl - URL completa del survey
 * @returns {string} HTML del email
 */
export function generateNpsEmailHtml(order, surveyUrl) {
    return `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Tu opinión nos importa - Unaluka</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f5f7;font-family:'Archivo',Arial,Helvetica,sans-serif;">
    <table role="presentation" style="width:100%;border-collapse:collapse;background-color:#f4f5f7;">
        <tr>
            <td style="padding:24px 16px;">
                <table role="presentation" style="max-width:560px;margin:0 auto;border-collapse:collapse;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08);">
                    
                    <!-- HEADER -->
                    <tr>
                        <td style="background:linear-gradient(135deg,#F30B0B 0%,#D10909 50%,#B50808 100%);padding:28px 32px;text-align:left;">
                            <img src="https://unaluka.com/cdn/shop/files/UNALUKA_BLANCO-13_8c502049-c3b6-45ea-be20-c9ad8e0c7ade_150x.svg?v=1725871317" 
                                 alt="Unaluka" 
                                 style="height:40px;width:auto;" />
                        </td>
                    </tr>

                    <!-- BODY -->
                    <tr>
                        <td style="padding:40px 32px 32px;">
                            <h1 style="font-size:22px;font-weight:700;color:#1A1D21;margin:0 0 8px;line-height:1.3;">
                                ¡Hola${order.customerName ? ', ' + order.customerName.split(' ')[0] : ''}! 👋
                            </h1>
                            <p style="font-size:15px;color:#495057;margin:0 0 24px;line-height:1.6;">
                                Tu pedido <strong style="color:#1A1D21;">#${order.orderId}</strong> ha sido entregado exitosamente.
                            </p>

                            <div style="background:#FFF8F8;border:1px solid #FECACA;border-radius:12px;padding:24px;margin-bottom:28px;">
                                <p style="font-size:14px;color:#333E48;margin:0;line-height:1.6;text-align:center;">
                                    Nos encantaría conocer tu experiencia de compra. Tu opinión nos ayuda a seguir mejorando.
                                </p>
                            </div>

                            <!-- CTA BUTTON -->
                            <table role="presentation" style="width:100%;border-collapse:collapse;">
                                <tr>
                                    <td style="text-align:center;padding:8px 0 16px;">
                                        <a href="${surveyUrl}" 
                                           style="display:inline-block;background:linear-gradient(135deg,#F30B0B 0%,#D10909 100%);color:#ffffff;font-size:16px;font-weight:700;text-decoration:none;padding:16px 48px;border-radius:12px;letter-spacing:0.3px;">
                                            ⭐ Califica tu experiencia
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <p style="font-size:12px;color:#ADB5BD;margin:16px 0 0;text-align:center;line-height:1.5;">
                                Solo te tomará 30 segundos. ¡Gracias por confiar en Unaluka!
                            </p>
                        </td>
                    </tr>

                    <!-- FOOTER -->
                    <tr>
                        <td style="padding:20px 32px;border-top:1px solid #F1F3F5;text-align:center;">
                            <p style="font-size:11px;color:#ADB5BD;margin:0;line-height:1.5;">
                                © ${new Date().getFullYear()} Unaluka. Todos los derechos reservados.<br>
                                Este correo fue enviado porque realizaste una compra en unaluka.com
                            </p>
                        </td>
                    </tr>

                </table>
            </td>
        </tr>
    </table>
</body>
</html>`;
}

/**
 * Genera el texto plano alternativo del email.
 */
export function generateNpsEmailText(order, surveyUrl) {
    const name = order.customerName ? order.customerName.split(' ')[0] : 'Cliente';
    return `¡Hola ${name}!

Tu pedido #${order.orderId} ha sido entregado exitosamente.

Nos encantaría conocer tu experiencia de compra. Tu opinión nos ayuda a seguir mejorando.

Califica tu experiencia aquí: ${surveyUrl}

Solo te tomará 30 segundos. ¡Gracias por confiar en Unaluka!

© ${new Date().getFullYear()} Unaluka`;
}
