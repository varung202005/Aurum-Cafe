"""
Email service using Python's built-in smtplib.
Works with Gmail App Passwords (recommended) or any SMTP provider.
"""
import smtplib
import logging
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from app.core.config import settings

logger = logging.getLogger(__name__)


def _build_confirmation_html(name: str, date: str, time: str, guests: int, occasion: str | None, ref_id: int) -> str:
    occasion_line = f"<p><strong>Occasion:</strong> {occasion}</p>" if occasion else ""
    return f"""
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body {{ font-family: Georgia, serif; background: #0f0a06; color: #faf8f3; margin: 0; padding: 0; }}
    .container {{ max-width: 560px; margin: 40px auto; padding: 48px; background: #1a1108; border-top: 2px solid #c9a84c; }}
    .logo {{ font-size: 28px; letter-spacing: 8px; color: #c9a84c; margin-bottom: 4px; }}
    .sub {{ font-size: 11px; letter-spacing: 5px; color: rgba(201,168,76,0.5); margin-bottom: 40px; }}
    h1 {{ font-weight: 300; font-size: 26px; margin-bottom: 8px; }}
    .details {{ background: rgba(201,168,76,0.06); border-left: 2px solid #c9a84c; padding: 20px 24px; margin: 28px 0; }}
    .details p {{ margin: 6px 0; font-size: 14px; color: rgba(250,248,243,0.75); }}
    .details strong {{ color: #c9a84c; font-style: normal; }}
    .ref {{ font-size: 11px; letter-spacing: 3px; color: rgba(201,168,76,0.4); margin-top: 32px; }}
    .footer {{ margin-top: 40px; padding-top: 24px; border-top: 1px solid rgba(201,168,76,0.1); font-size: 12px; color: rgba(250,248,243,0.3); }}
    a {{ color: #c9a84c; }}
  </style>
</head>
<body>
  <div class="container">
    <div class="logo">AURUM</div>
    <div class="sub">CAFÉ & RESERVE · NEW DELHI</div>

    <h1>Your table is reserved, {name.split()[0]}.</h1>
    <p style="font-size:14px;color:rgba(250,248,243,0.55);line-height:1.8;">
      Thank you for choosing Aurum. We have received your reservation request and our team will confirm within 2 hours.
    </p>

    <div class="details">
      <p><strong>Guest:</strong> {name}</p>
      <p><strong>Date:</strong> {date}</p>
      <p><strong>Time:</strong> {time}</p>
      <p><strong>Guests:</strong> {guests}</p>
      {occasion_line}
    </div>

    <p style="font-size:13px;color:rgba(250,248,243,0.45);line-height:1.9;">
      Need to cancel or modify? Contact us at least 24 hours before your booking —
      <a href="mailto:hello@aurumcafe.in">hello@aurumcafe.in</a> or call
      <a href="tel:+919876543210">+91 98765 43210</a>.
    </p>

    <div class="ref">RESERVATION REF: #AUR-{ref_id:04d}</div>

    <div class="footer">
      14 Lodhi Colony, New Delhi 110003<br>
      © Aurum Café & Reserve
    </div>
  </div>
</body>
</html>
"""


def send_reservation_confirmation(
    guest_email: str,
    guest_name: str,
    date: str,
    time: str,
    guests: int,
    occasion: str | None,
    reservation_id: int,
) -> bool:
    """Send confirmation email to the guest. Returns True on success."""
    if not settings.SMTP_PASSWORD:
        logger.warning("SMTP_PASSWORD not set — skipping email send")
        return False

    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = f"Your Aurum Reservation — {date} at {time}"
        msg["From"] = settings.EMAILS_FROM
        msg["To"] = guest_email

        html = _build_confirmation_html(guest_name, date, time, guests, occasion, reservation_id)
        msg.attach(MIMEText(html, "html"))

        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
            server.ehlo()
            server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.sendmail(settings.EMAILS_FROM, [guest_email], msg.as_string())

        logger.info(f"Confirmation email sent to {guest_email} for reservation #{reservation_id}")
        return True

    except Exception as exc:
        logger.error(f"Failed to send email to {guest_email}: {exc}")
        return False


def send_admin_notification(
    guest_name: str,
    guest_email: str,
    date: str,
    time: str,
    guests: int,
    occasion: str | None,
    special_requests: str | None,
    reservation_id: int,
) -> bool:
    """Notify the café team about a new reservation."""
    if not settings.SMTP_PASSWORD:
        return False

    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = f"New Reservation #{reservation_id} — {guest_name} on {date}"
        msg["From"] = settings.EMAILS_FROM
        msg["To"] = settings.ADMIN_EMAIL

        body = f"""
New reservation received:

Reference:  #AUR-{reservation_id:04d}
Guest:      {guest_name} ({guest_email})
Date:       {date}
Time:       {time}
Guests:     {guests}
Occasion:   {occasion or '—'}
Requests:   {special_requests or '—'}

Log in to confirm or manage this reservation.
"""
        msg.attach(MIMEText(body, "plain"))

        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
            server.ehlo()
            server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.sendmail(settings.EMAILS_FROM, [settings.ADMIN_EMAIL], msg.as_string())

        return True
    except Exception as exc:
        logger.error(f"Failed to send admin notification: {exc}")
        return False
