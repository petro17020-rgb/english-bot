const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const BOT_TOKEN = process.env.BOT_TOKEN;
const PORT = process.env.PORT || 3000;

app.post('/api/create-invoice', async (req, res) => {
    try {
        const { plan } = req.body;
        const amount = plan === 'week' ? 40 : 130;
        const title = plan === 'week' ? 'Тижнева підписка' : 'Місячна підписка';

        const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/createInvoiceLink`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                title: title,
                description: `Доступ до English Space на ${plan === 'week' ? '7' : '30'} днів`,
                payload: `pay_${plan}_${Date.now()}`,
                currency: 'XTR',
                prices: [{ label: title, amount: amount }]
            })
        });

        const data = await response.json();
        
        if (data.ok) {
            res.json({ url: data.result });
        } else {
            console.error(data);
            res.status(500).json({ error: 'Помилка Telegram' });
        }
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
