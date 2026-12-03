const express = require('express');
const cors = require('cors');
const https = require('https');

const app = express();
app.use(cors());
app.use(express.json());

const BOT_TOKEN = process.env.BOT_TOKEN;
const PORT = process.env.PORT || 3000;

app.post('/api/create-invoice', (req, res) => {
    try {
        const { plan } = req.body;
        const amount = plan === 'week' ? 40 : 130;
        const title = plan === 'week' ? 'Тижнева підписка' : 'Місячна підписка';

        const data = JSON.stringify({
            title: title,
            description: `Доступ до English Space на ${plan === 'week' ? '7' : '30'} днів`,
            payload: `pay_${plan}_${Date.now()}`,
            provider_token: '', 
            currency: 'XTR',
            prices: [{ label: 'XTR', amount: amount }] // ВИПРАВЛЕНО ТУТ!
        });

        const options = {
            hostname: 'api.telegram.org',
            port: 443,
            path: `/bot${BOT_TOKEN}/createInvoiceLink`,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': data.length
            }
        };

        const telegramReq = https.request(options, (telegramRes) => {
            let responseData = '';
            telegramRes.on('data', (chunk) => { responseData += chunk; });
            telegramRes.on('end', () => {
                try {
                    const parsed = JSON.parse(responseData);
                    if (parsed.ok) {
                        res.json({ url: parsed.result });
                    } else {
                        // Показуємо точну помилку від Telegram
                        res.status(500).json({ error: parsed.description || 'Помилка Telegram' });
                    }
                } catch (e) {
                    res.status(500).json({ error: 'Помилка парсингу' });
                }
            });
        });

        telegramReq.on('error', (error) => {
            res.status(500).json({ error: error.message });
        });

        telegramReq.write(data);
        telegramReq.end();

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/', (req, res) => {
    res.send('English Bot Server is running!');
});

app.listen(PORT, () => {
    console.log(`Сервер працює на порту ${PORT}`);
});
