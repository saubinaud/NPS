import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import OpenAI from 'openai';
import { generateNpsEmailHtml, generateNpsEmailText } from './emailTemplate.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from project root
dotenv.config({ path: path.join(__dirname, '../.env') });
// Fallback if it's in the same dir
if (!process.env.OPENAI_API_KEY) dotenv.config();

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || 'dummy_key_to_prevent_startup_crash'
});

// ========== AI CLASSIFICATION ==========
async function classifyNPS(score, aspectsText, feedback) {
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'tu_api_key_aqui') {
        console.warn("⚠️ No OPENAI_API_KEY set. Skipping AI classification...");
        return null;
    }

    try {
        const response = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            response_format: { type: "json_object" },
            messages: [
                {
                    role: "system",
                    content: `Eres un experto en CX. Clasifica la respuesta NPS en DOS dimensiones.
DIMENSIÓN 1 — Problema Raíz (Asigna 1 o 2 códigos. Si es positivo, solo X):
- L1: Demora sin información.
- L2: Demora con inf., igual tardó.
- P1: Producto dañado.
- P2: Producto diferente.
- P3: Producto incompleto.
- A1: Demora en responder.
- A2: Trato descortés.
- A3: Buena atención.
- X1: Entrega rápida.
- X2: Superó expectativas.
- X3: Atención excepcional.
- X4: Satisfacción general.
- Z1: Comentario vacío.
- Z2: Texto irrelevante.
- Z3: Revisión humana requerida.

DIMENSIÓN 2 — Estado Emocional (exactamente 1 código):
- E1: Frustración activa.
- E2: Decepción silenciosa.
- E3: Desconfianza explícita.
- E4: Indiferencia.
- E5: Satisfacción genuina.
- E6: Entusiasmo / Advocacy.

REGLAS:
1. Comentario vacío → asigna Z1 + E4.
2. Score 9-10 pero menciona problema → problema + X secundario.
3. Score 0-6 pero texto positivo → X4 + E5, y marca Z3 en D1.
4. Nunca mezcles L, P, A con X, salvo Regla 2.

SALIDA ESTRICTA EN JSON:
{
  "problema_raiz": ["L1: Demora sin información"],
  "estado_emocional": "E2: Decepción silenciosa",
  "razonamiento": "Explicación breve",
  "resumen_ia": "Breve resumen de lo que entendiste del problema del cliente y un pequeño consejo accionable para solucionarlo. (Max 2 oraciones)"
}`
                },
                {
                    role: "user",
                    content: `Score: ${score}\nAspectos: ${aspectsText}\nComentario: ${feedback}`
                }
            ],
            temperature: 0.1
        });
        return JSON.parse(response.choices[0].message.content);
    } catch (err) {
        console.error("❌ OpenAI Error:", err.message);
        return null;
    }
}

const app = express();
const PORT = process.env.PORT || 3001;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// ========== DATA FILES ==========
const DATA_DIR = path.join(__dirname, 'data');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const SURVEYS_FILE = path.join(DATA_DIR, 'surveys.json');
const EMAIL_LOG_FILE = path.join(DATA_DIR, 'email_log.json');
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');

// Ensure data directory and files exist
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(ORDERS_FILE)) fs.writeFileSync(ORDERS_FILE, '[]');
if (!fs.existsSync(SURVEYS_FILE)) fs.writeFileSync(SURVEYS_FILE, '[]');
if (!fs.existsSync(EMAIL_LOG_FILE)) fs.writeFileSync(EMAIL_LOG_FILE, '[]');
if (!fs.existsSync(SETTINGS_FILE)) fs.writeFileSync(SETTINGS_FILE, JSON.stringify({ autoSendEnabled: true }));

app.use(express.json());

// ========== HELPERS ==========
function readJSON(file) {
    return JSON.parse(fs.readFileSync(file, 'utf-8'));
}
function writeJSON(file, data) {
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
}
function readOrders() { return readJSON(ORDERS_FILE); }
function writeOrders(orders) { writeJSON(ORDERS_FILE, orders); }
function readSurveys() { return readJSON(SURVEYS_FILE); }
function writeSurveys(surveys) { writeJSON(SURVEYS_FILE, surveys); }
function readEmailLog() { return readJSON(EMAIL_LOG_FILE); }
function writeEmailLog(log) { writeJSON(EMAIL_LOG_FILE, log); }
function readSettings() { return readJSON(SETTINGS_FILE); }
function writeSettings(settings) { writeJSON(SETTINGS_FILE, settings); }

// ========== EMAIL TRANSPORT ==========
let emailTransporter = null;

async function setupEmailTransport() {
    try {
        // Use Ethereal for testing (free, no config needed)
        const testAccount = await nodemailer.createTestAccount();
        emailTransporter = nodemailer.createTransport({
            host: testAccount.smtp.host,
            port: testAccount.smtp.port,
            secure: testAccount.smtp.secure,
            auth: {
                user: testAccount.user,
                pass: testAccount.pass,
            },
        });
        console.log('📧 Email transport ready (Ethereal test account)');
        console.log(`   User: ${testAccount.user}`);
    } catch (err) {
        console.error('⚠️  Could not create email transport:', err.message);
        console.log('   Emails will be logged but not sent.');
    }
}

async function sendNpsEmail(order) {
    const surveyUrl = `${FRONTEND_URL}/survey/${order.surveyToken}`;
    const html = generateNpsEmailHtml(order, surveyUrl);
    const text = generateNpsEmailText(order, surveyUrl);

    const mailOptions = {
        from: '"Unaluka" <nps@unaluka.com>',
        to: order.customerEmail,
        subject: `${order.customerName?.split(' ')[0] || 'Hola'}, ¿cómo fue tu experiencia con Unaluka? ⭐`,
        html,
        text,
    };

    // Log the email event (for future email marketing provider integration)
    const logEntry = {
        id: randomUUID(),
        orderId: order.orderId,
        customerEmail: order.customerEmail,
        surveyToken: order.surveyToken,
        surveyUrl,
        scheduledAt: order.scheduledSendAt,
        sentAt: new Date().toISOString(),
        status: 'pending',
        previewUrl: null,
    };

    try {
        if (process.env.BREVO_API_KEY && process.env.BREVO_API_KEY !== 'AQUI_TU_API_KEY_DE_BREVO') {
            // Live Production: BREVO HTTP API
            const response = await fetch('https://api.brevo.com/v3/smtp/email', {
                method: 'POST',
                headers: {
                    'accept': 'application/json',
                    'api-key': process.env.BREVO_API_KEY,
                    'content-type': 'application/json'
                },
                body: JSON.stringify({
                    sender: {
                        name: process.env.BREVO_SENDER_NAME || 'Unaluka',
                        email: process.env.BREVO_SENDER_EMAIL || 'nps@unaluka.com'
                    },
                    to: [{
                        email: order.customerEmail,
                        name: order.customerName || 'Cliente'
                    }],
                    subject: mailOptions.subject,
                    htmlContent: html
                })
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.message || 'Error desconocido de Brevo');
            }

            logEntry.status = 'sent_brevo';
            console.log(`✅ Email sent via Brevo to ${order.customerEmail} for order ${order.orderId}`);
        } else if (emailTransporter) {
            // Testing Fallback: ETHEREAL
            const info = await emailTransporter.sendMail(mailOptions);
            logEntry.status = 'sent_ethereal';
            logEntry.messageId = info.messageId;
            logEntry.previewUrl = nodemailer.getTestMessageUrl(info) || null;
            console.log(`✅ Email sent via Ethereal to ${order.customerEmail} for order ${order.orderId}`);
            if (logEntry.previewUrl) {
                console.log(`   Preview: ${logEntry.previewUrl}`);
            }
        } else {
            // No transport available — just log it (simulates email marketing provider signal)
            console.warn('⚠️ No email transport (Brevo or Ethereal) available. Logging email instead.');
            logEntry.status = 'logged';
            console.log(`📋 Email LOGGED (not sent) for ${order.customerEmail} — order ${order.orderId}`);
            console.log(`   Survey URL: ${surveyUrl}`);
        }
    } catch (err) {
        logEntry.status = 'error';
        logEntry.error = err.message;
        console.error(`❌ Failed to send email to ${order.customerEmail}:`, err.message);
    }

    // Save to email log
    const logs = readEmailLog();
    logs.push(logEntry);
    writeEmailLog(logs);

    return logEntry;
}

// ========== SCHEDULER ==========
const SCHEDULER_INTERVAL_MS = 60 * 1000; // Check every 60 seconds

async function checkAndSendEmails() {
    const settings = readSettings();
    if (!settings.autoSendEnabled) return;

    const orders = readOrders();
    const now = new Date();
    let sent = 0;

    for (const order of orders) {
        if (
            order.orderStatus === 'completado' &&
            order.scheduledSendAt &&
            !order.emailSent &&
            !order.surveyCompleted &&
            new Date(order.scheduledSendAt) <= now
        ) {
            const logEntry = await sendNpsEmail(order);
            order.emailSent = true;
            order.emailSentAt = logEntry.sentAt;
            sent++;
        }
    }

    if (sent > 0) {
        writeOrders(orders);
        console.log(`📬 Scheduler: ${sent} email(s) processed.`);
    }
}

// Start scheduler
setInterval(checkAndSendEmails, SCHEDULER_INTERVAL_MS);
console.log(`⏰ Email scheduler running every ${SCHEDULER_INTERVAL_MS / 1000}s`);

// ========== ADMIN API: ORDERS ==========

// List all orders
app.get('/api/admin/orders', (_req, res) => {
    try {
        const orders = readOrders();
        res.json(orders);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Create new order
app.post('/api/admin/orders', (req, res) => {
    try {
        const { orderId, customerName, customerEmail } = req.body;
        if (!orderId || !customerName || !customerEmail) {
            return res.status(400).json({ error: 'orderId, customerName, customerEmail are required' });
        }

        const order = {
            id: 'ord_' + randomUUID().slice(0, 8),
            orderId,
            customerName,
            customerEmail,
            orderStatus: 'pendiente',
            completedAt: null,
            scheduledSendAt: null,
            emailSent: false,
            emailSentAt: null,
            surveyToken: null,
            surveyCompleted: false,
            surveyCompletedAt: null,
            npsScore: null,
            npsCategory: null,
            feedback: '',
            aspects: [],
        };

        const orders = readOrders();
        orders.push(order);
        writeOrders(orders);

        console.log(`📦 New order created: ${orderId}`);
        res.status(201).json(order);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update order
app.put('/api/admin/orders/:id', (req, res) => {
    try {
        const orders = readOrders();
        const idx = orders.findIndex(o => o.id === req.params.id);
        if (idx === -1) return res.status(404).json({ error: 'Order not found' });

        const order = orders[idx];
        const updates = req.body;
        const oldStatus = order.orderStatus;

        // Apply updates
        Object.assign(order, updates);

        // If status changed to "completado", set timestamps and generate token
        if (updates.orderStatus === 'completado' && oldStatus !== 'completado') {
            const now = new Date();
            order.completedAt = now.toISOString();
            // +24 hours
            const sendAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);
            order.scheduledSendAt = sendAt.toISOString();
            // Generate survey token
            order.surveyToken = randomUUID();
            console.log(`✅ Order ${order.orderId} completed. Email scheduled for ${sendAt.toLocaleString()}`);
        }

        orders[idx] = order;
        writeOrders(orders);

        res.json(order);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete order
app.delete('/api/admin/orders/:id', (req, res) => {
    try {
        let orders = readOrders();
        const idx = orders.findIndex(o => o.id === req.params.id);
        if (idx === -1) return res.status(404).json({ error: 'Order not found' });

        orders.splice(idx, 1);
        writeOrders(orders);

        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Manual trigger: check and send emails NOW
app.post('/api/admin/trigger-send', async (_req, res) => {
    try {
        await checkAndSendEmails();
        const orders = readOrders();
        res.json({ success: true, orders });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Force send to specific selected orders
app.post('/api/admin/send-selected', async (req, res) => {
    try {
        const { orderIds } = req.body;
        if (!Array.isArray(orderIds) || orderIds.length === 0) {
            return res.status(400).json({ error: 'Debes seleccionar al menos una orden.' });
        }

        const orders = readOrders();
        let sentCount = 0;

        for (const order of orders) {
            if (orderIds.includes(order.id)) {
                if (!order.surveyToken) {
                    order.surveyToken = randomUUID();
                }
                const logEntry = await sendNpsEmail(order);
                order.emailSent = true;
                order.emailSentAt = logEntry.sentAt;
                sentCount++;
            }
        }

        writeOrders(orders);
        res.json({ success: true, sentCount });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get settings
app.get('/api/admin/settings', (_req, res) => {
    try {
        res.json(readSettings());
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update settings
app.put('/api/admin/settings', (req, res) => {
    try {
        const settings = Object.assign(readSettings(), req.body);
        writeSettings(settings);
        res.json(settings);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get email log
app.get('/api/admin/email-log', (_req, res) => {
    try {
        const log = readEmailLog();
        res.json(log);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ========== SURVEY API (Token-based) ==========

// Validate survey token
app.get('/api/survey/:token', (req, res) => {
    try {
        const orders = readOrders();
        const order = orders.find(o => o.surveyToken === req.params.token);

        if (!order) {
            return res.status(404).json({ error: 'Survey not found or invalid token' });
        }

        if (order.surveyCompleted) {
            return res.status(400).json({ error: 'Survey already completed', alreadyCompleted: true });
        }

        res.json({
            orderId: order.orderId,
            customerName: order.customerName,
            valid: true,
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Submit survey via token
app.post('/api/survey/:token/submit', async (req, res) => {
    try {
        const orders = readOrders();
        const order = orders.find(o => o.surveyToken === req.params.token);

        if (!order) {
            return res.status(404).json({ error: 'Survey not found or invalid token' });
        }

        if (order.surveyCompleted) {
            return res.status(400).json({ error: 'Survey already completed' });
        }

        const { score, feedback, aspects, category } = req.body;

        if (score === null || score === undefined) {
            return res.status(400).json({ error: 'Score is required' });
        }

        // --- Classify feedback using OpenAI ---
        const aspectsText = (aspects || []).join(', ');
        const aiClassification = await classifyNPS(score, aspectsText, feedback || '');

        // Update order with survey response
        order.npsScore = Number(score);
        order.npsCategory = category || 'unknown';
        order.feedback = feedback || '';
        order.aspects = aspects || [];
        order.aiClassification = aiClassification;
        order.surveyCompleted = true;
        order.surveyCompletedAt = new Date().toISOString();

        writeOrders(orders);

        // Also save to surveys (legacy compatibility)
        const surveys = readSurveys();
        surveys.push({
            id: randomUUID().slice(0, 12),
            orderId: order.orderId,
            token: order.surveyToken,
            score: order.npsScore,
            category: order.npsCategory,
            feedback: order.feedback,
            aspects: order.aspects,
            aiClassification: aiClassification,
            submittedAt: order.surveyCompletedAt,
        });
        writeSurveys(surveys);

        console.log(`📊 NPS response for order ${order.orderId}: Score ${order.npsScore} (${order.npsCategory})`);

        res.status(201).json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ========== LEGACY: Direct survey submit (no token) ==========
app.post('/api/survey', async (req, res) => {
    try {
        const { score, feedback, aspects, category, submittedAt } = req.body;

        if (score === null || score === undefined) {
            return res.status(400).json({ error: 'Score is required' });
        }

        const aspectsText = (aspects || []).join(', ');
        const aiClassification = await classifyNPS(score, aspectsText, feedback || '');

        const survey = {
            id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
            score: Number(score),
            feedback: feedback || '',
            aspects: aspects || [],
            category: category || 'unknown',
            aiClassification: aiClassification,
            submittedAt: submittedAt || new Date().toISOString(),
            createdAt: new Date().toISOString(),
        };

        const surveys = readSurveys();
        surveys.push(survey);
        writeSurveys(surveys);

        console.log(`📊 Direct NPS survey: Score ${survey.score} (${survey.category})`);
        res.status(201).json({ success: true, id: survey.id });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ========== STATS ==========
app.get('/api/stats', (_req, res) => {
    try {
        const orders = readOrders();
        const responded = orders.filter(o => o.surveyCompleted);
        const total = responded.length;

        if (total === 0) {
            return res.json({
                total: 0, npsScore: 0,
                promoters: 0, passives: 0, detractors: 0,
                averageScore: 0, aspectCounts: {},
                totalOrders: orders.length,
                pendingEmails: orders.filter(o => o.scheduledSendAt && !o.emailSent && !o.surveyCompleted).length,
                emailsSent: orders.filter(o => o.emailSent).length,
            });
        }

        const promoters = responded.filter(s => s.npsCategory === 'promoter').length;
        const passives = responded.filter(s => s.npsCategory === 'passive').length;
        const detractors = responded.filter(s => s.npsCategory === 'detractor').length;
        const npsScore = Math.round(((promoters - detractors) / total) * 100);
        const averageScore = +(responded.reduce((s, o) => s + o.npsScore, 0) / total).toFixed(1);

        const aspectCounts = {};
        responded.forEach(o => {
            (o.aspects || []).forEach(a => { aspectCounts[a] = (aspectCounts[a] || 0) + 1; });
        });

        res.json({
            total, npsScore, promoters, passives, detractors, averageScore, aspectCounts,
            totalOrders: orders.length,
            pendingEmails: orders.filter(o => o.scheduledSendAt && !o.emailSent && !o.surveyCompleted).length,
            emailsSent: orders.filter(o => o.emailSent).length,
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ========== ADMIN PANEL HTML ==========
app.get('/admin', (_req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

// ========== HEALTH ==========
app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ========== START ==========
app.listen(PORT, async () => {
    console.log(`🚀 NPS API server running on http://localhost:${PORT}`);
    console.log(`📁 Orders: ${ORDERS_FILE}`);
    console.log(`📁 Surveys: ${SURVEYS_FILE}`);
    console.log(`🔧 Admin panel: http://localhost:${PORT}/admin`);
    await setupEmailTransport();
});
