# Распознаватель нот для записи игры

Собирает `piano/vendor/hear/hear.js` из `worker.js`.

    npm install
    npm run build

Рядом с `hear.js` лежат файлы из npm без изменений: `model.json` и `group1-shard1of1.bin` из `@spotify/basic-pitch/model`, `tfjs-backend-wasm.wasm` и `tfjs-backend-wasm-simd.wasm` из `@tensorflow/tfjs-backend-wasm/dist`.

Вход: `{id, x}`, где `x` это Float32Array, 22050 Гц, моно. Ответы: `{id, p}` ход работы, потом `{id, ct, sure, weak}`. Нота: `[начало, конец, высота MIDI, сила]`, время в секундах. `ct` строй пианино в центах.
