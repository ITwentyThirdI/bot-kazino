require("dotenv").config();
const TelegramBot = require("node-telegram-bot-api");
const { HttpsProxyAgent } = require("https-proxy-agent");
const { SocksProxyAgent } = require("socks-proxy-agent");

const token = process.env.BOT_TOKEN;
const partnerUrl = process.env.PARTNER_URL || "https://zref.pro/133870";
const proxyUrl = process.env.PROXY_URL;

if (!token) {
  console.error("BOT_TOKEN не найден. Проверь файл .env");
  process.exit(1);
}

function createAgent(url) {
  if (!url) return undefined;
  if (url.startsWith("socks://") || url.startsWith("socks5://") || url.startsWith("socks4://")) {
    return new SocksProxyAgent(url);
  }
  return new HttpsProxyAgent(url);
}

const agent = createAgent(proxyUrl);
const botOptions = {
  polling: true,
};

if (agent) {
  botOptions.request = { agent };
  console.log("Используется прокси:", proxyUrl.replace(/\/\/.*:.*@/, "//***:***@"));
}

const bot = new TelegramBot(token, botOptions);

const welcomeText =
  "🎰 Добро пожаловать!\n\n" +
  "Лучшие бонусы и щедрые предложения ждут тебя.\n" +
  "Переходи по ссылке ниже, регистрируйся и забирай свой стартовый бонус.\n\n" +
  "🔥 Быстрая регистрация\n" +
  "💰 Бонусы новым игрокам\n" +
  "⚡ Мгновенный вход в игру\n\n" +
  "Нажми кнопку, чтобы перейти:";

bot.onText(/\/start/, (msg) => {
  bot.sendMessage(msg.chat.id, welcomeText, {
    reply_markup: {
      inline_keyboard: [
        [{ text: "🎰 Перейти и забрать бонус", url: partnerUrl }],
      ],
    },
  });
});

bot.on("polling_error", (err) => {
  console.error("Ошибка polling:", err.message);
  if (String(err.message).includes("ETIMEDOUT") || String(err.message).includes("ECONNREFUSED")) {
    console.error(
      "Нет доступа к api.telegram.org. Включи VPN или укажи PROXY_URL в .env\n" +
        "Примеры:\n" +
        "  PROXY_URL=http://127.0.0.1:7890\n" +
        "  PROXY_URL=socks5://127.0.0.1:1080"
    );
  }
});

console.log("Бот запущен. Нажми Ctrl+C для остановки.");
