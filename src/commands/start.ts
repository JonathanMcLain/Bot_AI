import { InlineKeyboard } from "grammy";
import { User } from "../models/User.js";
import { MyContext } from "../models/types.js";


export const start = async (ctx: MyContext) => {
  if (!ctx.from) {
    return ctx.reply('User info is not available');
  }

  const { id, first_name, username } = ctx.from;

  try {
    const menuKeyboard = new InlineKeyboard()
    .text('Меню', 'menu')
    const existingUser = await User.findOne({ telegramId: id });
    if (existingUser) {
      return ctx.reply(`Вы уже зарегистрированы\n\nВаше имя: ${username}\nВаш никнейм: ${first_name}\nВаш id: ${id}`,{
        reply_markup: menuKeyboard,
      });
    } else {
      const registerKeyboard = new InlineKeyboard()
        .text('Да', 'register_yes')
        .text('Нет', 'register_no');

      await ctx.reply('Вы ещё не зарегистрированы. Хотите зарегистрироваться?', {
        reply_markup: registerKeyboard,
      });
    }
  } catch (error) {
    console.error('Ошибка при регистрации пользователя:', error);
    await ctx.reply('Произошла ошибка, попробуйте позже.');
  }
}