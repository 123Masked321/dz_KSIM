(() => {
    const STORAGE_KEY = 'ytChatBotPhrases';
    const MIN_DELAY = 10000;
    const MAX_DELAY = 20000;

    if (window.__ytChatBot) {
        window.__ytChatBot.stop = true;
        alert('Бота зупинено');
        return;
    }

    function savePhrases(array) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(array));
    }

    function loadPhrases() {
        try {
            const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
            return Array.isArray(data) ? data : [];
        } catch (e) {
            return [];
        }
    }

    function promptParse(inputText) {
        return inputText.split('/').map(p => p.trim()).filter(p => p !== '');
    }

    function addPhrases() {
        const input = prompt("Додайте одну фразу або декілька через /");
        if (!input) return;
        const newPhrases = promptParse(input);
        if (newPhrases.length === 0) return;
        const phrases = loadPhrases();
        for (let i = 0; i < newPhrases.length; i++) {
            phrases.push(newPhrases[i]);
        }
        savePhrases(phrases);
        alert('Додано фраз: ' + newPhrases.length)
    }

    function numberedList(array) {
        return array.map((p,i) => (i + 1) +  '. ' + p).join('\n');
    }

    function deletePhrases() {
        const phrases = loadPhrases();
        if (phrases.length === 0) {
            alert("Список фраз порожній");
            return;
        }
        const input = prompt("Введіть номер фрази або декілька номерів через / \n Усі фрази:\n"+ numberedList(phrases));
        if (!input) return;
        const rawNumbers = promptParse(input);
        const delNumbers = rawNumbers.map(p => Number(p)).filter(n => Number.isInteger(n) && n >= 1 && n <= phrases.length);
        if (delNumbers.length < rawNumbers.length) {
            alert("Деякі номери були введені некоректно, їх буде пропущено");
        }
        if (delNumbers.length === 0) return;
        const result = phrases.filter((p, i) => !delNumbers.includes(i+1));
        savePhrases(result);
        alert('Видалено фраз: ' + (phrases.length - result.length))
    }

    function showPhrases() {
        const phrases = loadPhrases();
        alert(phrases.length ? numberedList(phrases) : 'Список фраз порожній');
    }

    function sleep(ms) {
        return new Promise(function (resolve) {
            setTimeout(resolve, ms);
        });
    }

    function randomDelay() {
        return MIN_DELAY + Math.random() * (MAX_DELAY - MIN_DELAY);
    }

    async function sendMessage(doc, text) {
        const inputChat = doc.querySelector('yt-live-chat-text-input-field-renderer #input');
        if (!inputChat) throw new Error('Поле не знайдено');
        inputChat.focus();
        doc.execCommand('selectAll', false, null);
        doc.execCommand('insertText', false, text);
        await sleep(500);
        const sendButton = doc.querySelector('#send-button button');
        if (!sendButton) throw new Error('Кнопку не знайдено');
        sendButton.click();
    }

    async function runBot() {
        const messages = loadPhrases();
        if (messages.length === 0) {
            alert('Немає фраз. Спочатку додайте їх (пункт 2 меню).');
            return;
        }

        const frame = document.querySelector('iframe#chatframe');
        const doc = frame ? frame.contentDocument : document;
        if (!doc) {
            alert('Чат не знайдено');
            return;
        }

        const state = { stop: false };
        window.__ytChatBot = state;
        console.log('Бот запущено, фраз: ' + messages.length);

        while (messages.length > 0) {
            const randomIndex = Math.floor(Math.random() * messages.length);
            try {
                await sendMessage(doc, messages[randomIndex]);
                console.log('Бот надіслав повідомлення. Текст: ' + messages[randomIndex]);
                messages.splice(randomIndex, 1);
            } catch (e) {
                alert(e.message);
                break;
            }
            if (messages.length === 0) break;
            const timeToWait = randomDelay();
            console.log('Бот надішле наступне повідомлення через ' + (timeToWait / 1000).toFixed(1) + ' c');
            await sleep(timeToWait);
            if (state.stop) {
                console.log('Бота зупинено користувачем');
                break;
            }
        }
        delete window.__ytChatBot;
        console.log('Бот завершив роботу');
    }
    while (true){
        const choice = prompt(
            'Бот для чату YouTube\n\n' +
            '1 — запустити бота\n' +
            '2 — додати фрази\n' +
            '3 — видалити фрази\n' +
            '4 — показати фрази\n' +
            '0 — закрити бота\n\n' +
            'Фраз збережено: ' + loadPhrases().length
        );

        if (choice === '1') {
            runBot();
            break;
        }
        else if (choice === '2') addPhrases();
        else if (choice === '3') deletePhrases();
        else if (choice === '4') showPhrases();
        else if (choice === '0' || choice === null) break;
        else alert("Потрібно вводити 1 або 2 або 3 або 4 або 0");
    }
})();