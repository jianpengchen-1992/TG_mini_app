import { Telegraf, Markup } from 'telegraf';

const BOT_TOKEN = process.env.BOT_TOKEN;     // 从环境变量读取（不要写死）
const WEBAPP_URL = process.env.WEBAPP_URL;   // 你的 Vercel 页面链接（HTTPS）

if (!BOT_TOKEN || !WEBAPP_URL) {
  console.error('请设置环境变量 BOT_TOKEN 和 WEBAPP_URL');
  process.exit(1);
}

const bot = new Telegraf(BOT_TOKEN);

// /start：发送一个“打开 Mini App”按钮
bot.start((ctx) => {
  return ctx.reply(
    '欢迎！点击下方按钮打开 Mini App：',
    Markup.inlineKeyboard([
      Markup.button.webApp('🛍️ 打开商店', WEBAPP_URL)
    ])
  );
});

// 接收 Mini App 回传的数据（来自 index.html 里的 tg.sendData(...)）
bot.on('web_app_data', async (ctx) => {
  try {
    const payload = JSON.parse(ctx.webAppData.data || '{}');
    await ctx.reply(`收到数据 ✅\n${JSON.stringify(payload, null, 2)}`);
  } catch (e) {
    console.error(e);
    await ctx.reply('数据解析失败，请重试。');
  }
});

// 用“长轮询（polling）”方式启动（最省事）
bot.launch().then(() => console.log('Bot started (polling)…'));

// 优雅退出
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
