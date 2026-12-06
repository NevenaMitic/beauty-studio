import { escapeHtml } from "@/lib/email/mailer"

export const getStatusConfig = (status: string) => {
  switch (status) {
    case "approved":
      return {
        title: "Termin potvrđen",
        message:
          "Vaš termin je uspešno potvrđen. Radujemo se vašem dolasku.",
        color: "#22c55e",
      }

    case "cancelled":
      return {
        title: "Termin otkazan",
        message:
          "Nažalost, vaš termin je otkazan od strane salona zbog nepredviđenih okolnosti. Molimo vas da izaberete novi termin koji vam odgovara.",
        color: "#6b7280",
      }

    case "rejected":
      return {
        title: "Termin nije odobren",
        message:
          "Vaš zahtev za terminom trenutno nije mogao biti prihvaćen. Predlažemo da pokušate sa drugim terminom.",
        color: "#ef4444",
      }

    default:
      return {
        title: "Zahtev na čekanju",
        message:
          "Vaš zahtev za terminom je uspešno zabeležen i trenutno je na čekanju. Bićete obavešteni čim bude potvrđen.",
        color: "#f59e0b",
      }
  }
}

export const appointmentEmailTemplate = ({
  name,
  date,
  time,
  status,
}: {
  name: string
  date: string
  time: string
  status: string
}) => {
  const config = getStatusConfig(status)

  return `
  <div style="margin:0;padding:0;background:#f4f4f7;font-family:Arial,sans-serif;">
    
    <table align="center" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:40px auto;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 5px 20px rgba(0,0,0,0.05);">
      
      <!-- HEADER -->
      <tr>
        <td style="background:#0f0f0f;color:#ffffff;padding:20px;text-align:center;">
          <h1 style="margin:0;font-size:20px;letter-spacing:1px;">LEYLUNA BEAUTY STUDIO</h1>
        </td>
      </tr>

      <!-- BODY -->
      <tr>
        <td style="padding:30px;">
          
          <h2 style="margin:0 0 10px 0;color:#111;">
            Zdravo ${escapeHtml(name)},
          </h2>

          <p style="margin:0 0 20px 0;color:#555;font-size:14px;line-height:1.6;">
            Ovim putem vas obaveštavamo o promeni statusa vašeg zakazanog termina.
          </p>

          <!-- STATUS BOX -->
          <div style="
            margin:25px 0;
            padding:18px;
            border-radius:8px;
            text-align:center;
            background:${config.color};
            color:#ffffff;
          ">
            <div style="font-size:16px;font-weight:bold;margin-bottom:5px;">
              ${config.title}
            </div>
            <div style="font-size:13px;opacity:0.95;">
              ${config.message}
            </div>
          </div>

          <!-- DETAILS -->
          <div style="margin-top:20px;font-size:14px;color:#333;">
            <p style="margin:5px 0;"><b>Datum:</b> ${date}</p>
            <p style="margin:5px 0;"><b>Vreme:</b> ${time}</p>
          </div>

          <!-- FOOTER TEXT -->
          <p style="margin-top:30px;font-size:13px;color:#777;line-height:1.6;">
            Ukoliko imate dodatnih pitanja ili želite da zakažete novi termin, slobodno nas kontaktirajte.
          </p>

          <p style="margin-top:15px;font-size:13px;color:#999;">
            Srdačan pozdrav,<br/>
            <b>LEYLYNA Beauty Studio tim</b>
          </p>

        </td>
      </tr>

      <!-- FOOTER -->
      <tr>
        <td style="background:#fafafa;padding:15px;text-align:center;font-size:12px;color:#aaa;">
          © ${new Date().getFullYear()} LEYLUNA Beauty Studio. Sva prava zadržana.
        </td>
      </tr>

    </table>

  </div>
  `
}