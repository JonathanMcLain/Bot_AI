import 'dotenv/config';
import { Bot } from 'grammy';
import { GrammyError, HttpError } from 'grammy';
import mongoose from 'mongoose';
import { InlineKeyboard } from 'grammy';
import { User } from './models/User.js';
import { hydrate } from '@grammyjs/hydrate';
import { MyContext } from './models/types.js';
import { start } from './commands/index.js';

const BOT_TOKEN = process.env.BOT_TOKEN;
if (!BOT_TOKEN) {
  throw new Error('BOT_TOKEN is not defined in .env file');
  
}
const bot = new Bot<MyContext>(BOT_TOKEN);
bot.use(hydrate());

// Ответ на команду /start
bot.command('start', start);

bot.callbackQuery('register_yes', async (ctx) => {

      const newUser = new User({
          telegramId: ctx.from?.id,
          firstName: ctx.from?.first_name,
          userName: ctx.from?.username,
        });
        await newUser.save();
        
        const registeredUser = await User.findOne({ telegramId: ctx.from?.id });
        const regDate = registeredUser?.createdAt.toLocaleDateString('ru-RU', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        });

        await ctx.editMessageText(
          `✅ Вы успешно зарегистрировались!\n\n` +
          `Ваше имя: ${ctx.from.first_name}\n` +
          `Ваш никнейм: ${ctx.from.username}\n` +
          `Ваш id: ${ctx.from.id}\n`,
          {
            reply_markup: new InlineKeyboard()
              .text('Меню', 'menu')
          }
        );
});
bot.callbackQuery('register_no', async (ctx) => {
  await ctx.editMessageText('❌ Вы отказались от регистрации.');
});
bot.callbackQuery('menu', async (ctx) => {
  await ctx.editMessageText(
          'Вы в главном меню нашего бота.\n' +
          'Отсюда вы можете попасть во все разделы бота.',
          {
            reply_markup: new InlineKeyboard()
              .text('AI чат бот', 'ai_chat')
              .text('Сгенирировать картинку', 'generate_image')
              .row()
              .text('Прием заявок', 'applications')
              .text('Мой профиль', 'my_profile')
          }
        )
});
bot.callbackQuery('my_profile', async (ctx) => {
        const user = await User.findOne({ telegramId: ctx.from?.id });
        if (!user) {
          await ctx.editMessageText('Пользователь не найден.');
          return;
        }
        const profileDate = user.createdAt.toLocaleDateString('ru-RU', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        });

        await ctx.editMessageText(
          `Ваш профиль: \n\n` +
          `Ваше имя: ${ctx.from.first_name}\n` +
          `Ваш никнейм: ${ctx.from.username}\n` +
          `Ваш id: ${ctx.from.id}\n` +
          `Дата регистрации: ${profileDate}`,
          
          {
            reply_markup: new InlineKeyboard()
              .text('Вернуться', 'back')
          }
        );
});
bot.callbackQuery('back', async (ctx) => {
  await ctx.editMessageText(
          'Вы в главном меню нашего бота.\n' +
          'Отсюда вы можете попасть во все разделы бота.',
          {
            reply_markup: new InlineKeyboard()
              .text('AI чат бот', 'ai_chat')
              .text('Сгенирировать картинку', 'generate_image')
              .row()
              .text('Прием заявок', 'applications')
              .text('Мой профиль', 'my_profile')
          }
        )
});
bot.callbackQuery('ai_chat', async (ctx) => {
  await ctx.editMessageText('AI чат бот в разработке. Скоро будет доступен!', {
    reply_markup: new InlineKeyboard()
      .text('Вернуться', 'back')
  });

});
bot.callbackQuery('generate_image', async (ctx) => {
  await ctx.editMessageText('Генерация изображений в разработке. Скоро будет доступна!', {
    reply_markup: new InlineKeyboard()
      .text('Вернуться', 'back')
  });
});
bot.callbackQuery('applications', async (ctx) => {
  await ctx.editMessageText('Прием заявок в разработке. Скоро будет доступен!', {
    reply_markup: new InlineKeyboard()
      .text('Вернуться', 'back')
  });
});

// Обработка ошибок согласно документации
bot.catch((err) => {
  const ctx = err.ctx;
  console.error(`Error while handling update ${ctx.update.update_id}:`);
  const e = err.error;

  if (e instanceof GrammyError) {
    console.error('Error in request:', e.description);
  } else if (e instanceof HttpError) {
    console.error('Could not contact Telegram:', e);
  } else {
    console.error('Unknown error:', e);
  }
});

// Функция запуска бота
async function startBot() {
  // Подключение к MongoDB
  const MONGO_URI = process.env.MONGO_URI;
  if (!MONGO_URI) {
    throw new Error('MONGO_URI is not defined in .env file');
  }

  try {
    await mongoose.connect(MONGO_URI)
    bot.start();
    console.log('MongoDB connected & Bot started');
  } catch (error) {
    console.error('Error in startBot:', error);
  }
}

startBot();
