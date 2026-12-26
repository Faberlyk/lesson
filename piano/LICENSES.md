# Чужие материалы в папке piano

- `vendor/verovio.js`: Verovio 6.5.0, LGPL-3.0-or-later, https://www.verovio.org, исходники https://github.com/rism-digital/verovio. Файл взят из npm-пакета `verovio` без изменений.
- `snd/`: Salamander Grand Piano, Alexander Holm, CC BY 3.0, https://creativecommons.org/licenses/by/3.0/. Три слоя силы удара (4, 8, 12) из npm-пакетов `@audio-samples/piano-velocity*`. Записи укорочены и сжаты.
- `scores/chopin-*`: Humdrum digital scores of Chopin first editions, Narodowy Instytut Fryderyka Chopina, CC BY 4.0, https://github.com/pl-wnifc/humdrum-chopin-first-editions. Переведены в MEI, редакторские пометки проекта убраны.
- Остальные `scores/`: библиотека MuseTrainer, https://github.com/musetrainer/library, заявлена как общественное достояние. Переведены в MEI.
- `scores/tchaikovsky-french-song`, `tchaikovsky-sick-doll`, `bach-musette-d`, `schumann-soldiers-march`, `lmozart-bourlesque`: общественное достояние, набраны для этого сайта (`tools/build_school.py`).
- `scores/aaron-splashes`: М. Аарон, «Брызги прибоя». Права не проверены, это НЕ общественное достояние по умолчанию.
- Переложения (`easy-*` в `library.json`) сделаны для этого сайта.
- `wide-*.woff2`: Roboto Flex, The Roboto Flex Project Authors, SIL Open Font License 1.1, https://github.com/TypeNetwork/Roboto-Flex. Взято одно начертание (ширина 151, вес 1000) из npm-пакета `@fontsource-variable/roboto-flex`. Текст лицензии: `OFL.txt`.
- `covers/`: обложки пьес, собственный 3D-рендер этого сайта (`tools/covers.py`), чужих фотографий нет.
- `glyphs.json`: контуры букв Inter Bold (The Inter Project Authors, https://github.com/rsms/inter) и нотных знаков Leipzig (RISM Digital Center, https://github.com/rism-digital/verovio), оба SIL Open Font License 1.1. Взята часть знаков, переведены в команды PDF.

- `vendor/hear/`: распознавание нот в записи игры. Модель и разбор нот Basic Pitch, Spotify AB, Apache License 2.0, https://github.com/spotify/basic-pitch-ts (npm `@spotify/basic-pitch` 1.0.1). Расчёты TensorFlow.js 3.21.0, Google LLC, Apache License 2.0, https://github.com/tensorflow/tfjs. `hear.js` собран из `tools/hear/worker.js`, модель и wasm без изменений. Текст лицензии: `vendor/hear/LICENSE`.

## Голос Яны

`snd/yana/*.mp3`: синтезированы моделью Supertonic 3 (Supertone Inc., веса OpenRAIL-M, код MIT, https://github.com/supertone-inc/supertonic), встроенный голос. Голос искусственный, живого человека не копирует.
