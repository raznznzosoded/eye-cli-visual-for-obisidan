# ASCII Eye for Obsidian

An animated, procedural ASCII eye in its own Obsidian tab. Watch it blink and look around, or let its gaze follow your pointer. Adjust the colors, shape and digital background to make a terminal-inspired visual for your workspace.

[English](#features) · [Русский](#ascii-eye-для-obsidian)

![Blue ASCII eye surrounded by animated character clouds and digital rain](images/ascii-eye-blue.png)

![Violet ASCII eye surrounded by animated character clouds and digital rain](images/ascii-eye-violet.png)

The images show two possible looks. The eye is generated from characters at runtime; it is not a video or a static image.

## Features

- A resizable Obsidian view with an animated eye, autonomous gaze, pointer or touch interaction, and optional blinking.
- Ten color presets plus custom iris, accent, sclera and background colors.
- Controls for character density, iris fibers, glow, eye tension, corner shape, lashes and eyebrow.
- Procedural character clouds, a moving cloud map, static texture, optional character rain and independent glitch effects. The rain is inspired by `cmatrix`.
- An eight-second rainbow iris effect that leaves your saved palette unchanged.
- Animation pauses when the view or document is hidden. Lower character density if rendering is slow on your device.

This is an ASCII art visualization and visual ambience plugin, not a terminal emulator or a command-line interface.

## Installation

Requires Obsidian 1.15.1 or later. The manifest permits mobile installation, but mobile use has not been verified on real devices.

### From a release

If a [GitHub release](https://github.com/raznznzosoded/eye-cli-visual-for-obisidan/releases) with the plugin files is available, download `main.js`, `manifest.json` and `styles.css` from its assets. Then follow the manual installation steps below. A source-code archive alone is not the same as a release containing the built plugin files.

### Manual installation

1. Obtain `main.js`, `manifest.json` and `styles.css` from this repository or a release. To build `main.js` from source, see [Development](#development).
2. Create `<your-vault>/.obsidian/plugins/ascii-eye/` and copy all three files into it. If your vault uses a custom Obsidian configuration folder, use that folder instead of `.obsidian`.
3. In Obsidian, enable community plugins if necessary, reload the app or refresh the community plugin list, and enable **ASCII Eye**.
4. Click the eye icon in the ribbon or run **ASCII Eye: Открыть глаз** (Russian) or **ASCII Eye: Open eye** (English) from the command palette. Move or resize the tab as you would any other Obsidian view.

If you assigned a hotkey to the former command ID `ascii-eye:open-ascii-eye`, reassign it in Obsidian's hotkey settings to `ascii-eye:open` after updating.

## Settings and use

Click **+** in the top-right corner of the eye view to open its settings; **−** closes them. New installations default to English; existing installations without a saved language retain Russian. Use **РУС** at the bottom of the settings panel to switch to Russian, or **ENG** to switch back; the language is saved. The command palette label may require a plugin or app reload to reflect the change.

- **Preset** selects a palette; changing it replaces the current custom palette colors.
- **Gaze** switches between **Autonomous** and **Follow pointer**. **Speed** changes gaze speed; **Blink** toggles blinking.
- Color pickers and density, glow, cloud, glitch, tension and corner controls adjust the visual. **Eye shape** contains eye shape, eyelash and eyebrow controls.
- **Background** contains background color, cloud and texture settings, an always-black background option, the moving cloud map and character rain. A zero value hides or disables the corresponding effect where applicable.
- **Eye rainbow** starts the temporary rainbow iris effect. Press it again to restart it.

Settings are saved with the plugin. Pointer and touch events are handled inside the Obsidian window; autonomous mode does not require pointer input.

## Privacy and performance

The plugin renders locally and does not use external services or make network requests in its own code. It stores its settings using Obsidian's plugin data API. Pointer tracking is limited to the Obsidian window; it does not track the system pointer outside it.

Rendering is capped at 30 frames per second, with limits on the character grid and canvas size. Actual performance depends on the device and view size.

## Development

With Node.js and npm installed:

```sh
npm ci
npm test
npm run build
```

The build writes `main.js` to the repository root.

## License

Distributed under the [MIT License](LICENSE).

---

# ASCII Eye для Obsidian

Анимированный процедурный глаз из ASCII-символов в отдельной вкладке Obsidian. Глаз моргает и самостоятельно переводит взгляд или следует за указателем. Цвета, форму и цифровой фон можно настроить под своё рабочее пространство. Примеры показаны на скриншотах выше.

## Возможности

- Вкладка с изменяемым размером, автономным взглядом, реакцией на указатель или касание и отключаемым морганием.
- Десять цветовых пресетов и отдельные цвета радужки, акцента, белка и фона.
- Настройка плотности символов и волокон, свечения, напряжения взгляда, уголков глаза, ресниц и брови.
- Символьные облака, движущаяся облачная карта, неподвижная текстура, необязательный символьный дождь и независимые эффекты глитча. Дождь вдохновлён `cmatrix`.
- Восьмисекундный радужный эффект радужки без изменения сохранённой палитры.
- При скрытии вкладки или документа анимация приостанавливается. Если отрисовка работает медленно, уменьшите плотность символов.

Это визуализация ASCII-арта, а не эмулятор терминала или командная строка. Изображение генерируется программно, а не воспроизводится из видео.

## Установка

Нужен Obsidian 1.15.1 или новее. Манифест разрешает установку на мобильные устройства, но работа на реальных мобильных устройствах не проверена.

### Из релиза

Если в [релизах GitHub](https://github.com/raznznzosoded/eye-cli-visual-for-obisidan/releases) доступны готовые файлы плагина, скачайте `main.js`, `manifest.json` и `styles.css` из файлов релиза и выполните шаги ручной установки. Архив исходного кода сам по себе не заменяет релиз с собранным плагином.

### Вручную

1. Возьмите `main.js`, `manifest.json` и `styles.css` из репозитория или релиза. Чтобы собрать `main.js` из исходного кода, используйте команды из раздела [Разработка](#разработка).
2. Создайте папку `<хранилище>/.obsidian/plugins/ascii-eye/` и скопируйте в неё все три файла. Если для настроек Obsidian выбрана другая папка, используйте её вместо `.obsidian`.
3. Разрешите сторонние плагины в Obsidian, при необходимости перезапустите приложение или обновите список плагинов и включите **ASCII Eye**.
4. Нажмите значок глаза на боковой панели или выполните команду **ASCII Eye: Открыть глаз** (на английском — **ASCII Eye: Open eye**) через палитру команд. Вкладку можно перемещать и изменять её размер.

Если для прежнего идентификатора команды `ascii-eye:open-ascii-eye` была назначена горячая клавиша, после обновления назначьте её заново для `ascii-eye:open` в настройках горячих клавиш Obsidian.

## Настройки и использование

Кнопка **+** в правом верхнем углу открывает настройки; **−** закрывает их. При новой установке интерфейс английский; у существующих пользователей без сохранённого языка остаётся русский. Кнопка **РУС** внизу панели переключает язык на русский, **ENG** возвращает английский; выбор сохраняется. Для обновления названия команды в палитре может потребоваться перезагрузка плагина или приложения.

- **Пресет** выбирает палитру. При смене пресета пользовательские цвета заменяются цветами выбранного пресета.
- **Взгляд** переключает автономное движение и следование за указателем; **Скорость** меняет скорость взгляда, **Моргание** включает и выключает моргание.
- Цвета, плотность символов и волокон, свечение, облака, глитч, напряжение и острота уголков регулируются отдельно. В разделе **Форма глаза** находятся настройки формы, ресниц и брови.
- В разделе **Фон** доступны цвет фона, облака и текстура, принудительно чёрный фон, движущаяся облачная карта и символьный дождь. Нулевое значение соответствующего параметра скрывает или отключает эффект там, где это предусмотрено.
- **Радуга глаза** запускает временный радужный эффект; повторное нажатие начинает его заново.

Настройки сохраняются в данных плагина. Указатель и касания обрабатываются внутри окна Obsidian; автономному режиму указатель не нужен.

## Приватность и производительность

Плагин отрисовывает изображение локально; в его коде нет сетевых запросов и обращения к внешним сервисам. Настройки сохраняются через API данных плагинов Obsidian. Отслеживание указателя ограничено окном Obsidian, за его пределами системный указатель не отслеживается.

Частота отрисовки ограничена 30 кадрами в секунду, размеры сетки символов и canvas также ограничены. Фактическая производительность зависит от устройства и размера вкладки.

## Разработка

Установите Node.js и npm, затем выполните:

```sh
npm ci
npm test
npm run build
```

Сборка создаёт `main.js` в корне репозитория.

## Лицензия

Плагин распространяется под [лицензией MIT](LICENSE).
