const english={
 'Анимированный глаз из символов':'Animated ASCII eye','Открыть настройки':'Open settings','Закрыть настройки':'Close settings',
 'Пресет':'Preset','Голубой':'Blue','Красный':'Crimson','Спокойный':'Dusk','Аврора':'Aurora','Угли':'Ember','Аметист':'Amethyst','Океан':'Ocean','Золото':'Gold','Роза':'Rose','Иней':'Frost',
 'Взгляд':'Gaze','Автономный':'Autonomous','За указателем':'Follow pointer','Скорость':'Speed','Медленная':'Slow','Средняя':'Medium',
 'Напряжение':'Tension','Радужка':'Iris','Акцент':'Accent','Белок':'Sclera','Фон':'Background','Плотность символов':'Character density','Плотность окружения':'Surrounding density','Плотность волокон':'Fiber density','Свечение':'Glow','Растяжение облаков':'Cloud stretch','Видимость дальних облаков':'Distant cloud visibility','Сила импульса':'Pulse strength','Локальное свечение':'Local glow','Глитч':'Glitch','Цветной глитч':'Color glitch','Острота уголков':'Corner sharpness',
 'Форма глаза':'Eye shape','Заострённость уголков':'Corner pointiness','Длина глаза':'Eye length','Высота левого уголка':'Left corner height','Высота правого уголка':'Right corner height','Ресницы':'Eyelashes','Бровь: видимость':'Eyebrow visibility','Бровь: мягкость':'Eyebrow softness','Бровь: рассеянность':'Eyebrow scatter',
 'Всегда чёрный фон':'Always black background','Грязь':'Dirt','Символьный дождь':'Character rain','Видимость дождя':'Rain visibility','Скорость дождя':'Rain speed','Плотность дождя':'Rain density','Облачная карта':'Cloud map','Скорость карты':'Map speed','Видимость карты':'Map visibility','Мягкость краёв карты':'Map edge softness','Направление карты':'Map direction','Влево':'Left','Вправо':'Right','Вверх':'Up','Вниз':'Down','Моргание':'Blink','Радуга глаза':'Eye rainbow',
 'Указатель отслеживается только внутри окна. На сенсорном экране доступно касание; автономный режим работает без указателя.':'The pointer is tracked only inside the window. Touch is supported on touchscreens; autonomous mode works without a pointer.',
 'Открыть глаз':'Open eye',
 'Открыть ASCII Eye':'Open ASCII Eye','ASCII Eye: не удалось сохранить настройки':'ASCII Eye: failed to save settings'
};
function translate(language,text){return language==='en'?(english[text]||text):text}
module.exports={translate,english};
