// Pemberitahuan lewat bot Telegram (gratis). Env: TELEGRAM_BOT_TOKEN (dari @BotFather), TELEGRAM_CHAT_ID (ID obrolan pemilik dengan bot).
export function telegramEnabled(): boolean {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);
}

export async function sendAdminTelegram(summary: string, link: string): Promise<boolean> {
  if (!telegramEnabled()) return false;
  try {
    const res = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: process.env.TELEGRAM_CHAT_ID,
        text: `Julexbz: ${summary}`.slice(0, 3500),
        reply_markup: { inline_keyboard: [[{ text: 'Buka dan putuskan', url: link }]] },
        disable_web_page_preview: true,
      }),
    });
    if (!res.ok) console.error('Telegram gagal', res.status);
    return res.ok;
  } catch {
    console.error('Telegram tidak terjangkau');
    return false;
  }
}
