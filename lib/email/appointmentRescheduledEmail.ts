// lib/email/appointmentRescheduledEmail.ts
import { escapeHtml } from "@/lib/email/mailer"

// 2026-12-10 -> 10.12.2026.
const fmt = (d: string) => d.split("-").reverse().join(".") + "."

export const appointmentRescheduledEmail = ({
  name,
  oldDate,
  oldTime,
  date,
  time,
}: {
  name: string
  oldDate: string
  oldTime: string
  date: string
  time: string
}) => `
  <div style="margin:0;padding:0;background:#f4f4f7;font-family:Arial,sans-serif;">

    <table align="center" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:40px auto;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 5px 20px rgba(0,0,0,0.05);">

      <tr>
        <td style="background:#0f0f0f;color:#ffffff;padding:20px;text-align:center;">
          <h1 style="margin:0;font-size:20px;letter-spacing:1px;">LEYLUNA BEAUTY STUDIO</h1>
        </td>
      </tr>

      <tr>
        <td style="padding:30px;">

          <h2 style="margin:0 0 10px 0;color:#111;">Zdravo ${escapeHtml(name)},</h2>

          <p style="margin:0 0 20px 0;color:#555;font-size:14px;line-height:1.6;">
            Vaš termin je pomeren.
          </p>

          <div style="margin:25px 0;padding:18px;border-radius:8px;text-align:center;background:#3b82f6;color:#ffffff;">
            <div style="font-size:16px;font-weight:bold;margin-bottom:5px;">Novi termin</div>
            <div style="font-size:15px;">${escapeHtml(fmt(date))} u ${escapeHtml(time)}</div>
          </div>

          <div style="margin-top:20px;font-size:14px;color:#333;">
            <p style="margin:5px 0;color:#777;">Raniji termin: ${escapeHtml(fmt(oldDate))} u ${escapeHtml(oldTime)}</p>
          </div>

          <p style="margin-top:30px;font-size:13px;color:#777;line-height:1.6;">
            Ako vam novi termin ne odgovara, slobodno nas kontaktirajte.
          </p>

          <p style="margin-top:15px;font-size:13px;color:#999;">
            Srdačan pozdrav,<br/>
            <b>LEYLUNA Beauty Studio tim</b>
          </p>

        </td>
      </tr>

      <tr>
        <td style="background:#fafafa;padding:15px;text-align:center;font-size:12px;color:#aaa;">
          © ${new Date().getFullYear()} LEYLUNA Beauty Studio. Sva prava zadržana.
        </td>
      </tr>

    </table>

  </div>
`