export const generateAIInsight = async (omset, expenses, profit) => {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;

  const prompt = `Analyze this small business financial data:
Omset: ${omset}
Expenses: ${expenses}
Profit: ${profit}

Give short business advice in Indonesian. Keep it concise (max 2-3 sentences) and actionable.`;

  if (!apiKey || apiKey === 'your_key_here' || apiKey === 'your_openai_api_key_here') {
    return generateFallbackInsight(omset, expenses, profit);
  }

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 150,
      }),
    });

    if (!response.ok) throw new Error('Groq API request failed');
    const data = await response.json();
    return data.choices[0].message.content.trim();
  } catch (error) {
    console.error("AI Error:", error);
    return generateFallbackInsight(omset, expenses, profit);
  }
};

export const generateGoalAdvice = async (goalName, targetAmount, savedAmount, targetDate) => {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
  const daysLeft = Math.ceil((new Date(targetDate) - new Date()) / (1000 * 60 * 60 * 24));
  const amountNeeded = targetAmount - savedAmount;
  const dailyNeed = daysLeft > 0 ? Math.ceil(amountNeeded / daysLeft) : 0;

  if (!apiKey || apiKey === 'your_openai_api_key_here') {
    if (daysLeft <= 0) return "Tenggat waktu sudah lewat atau hari ini.";
    return `Untuk mencapai target "${goalName}", Anda masih kurang Rp ${amountNeeded.toLocaleString('id-ID')}. Karena tersisa ${daysLeft} hari lagi, Anda harus menyisihkan rata-rata Rp ${dailyNeed.toLocaleString('id-ID')} per hari mulai sekarang.`;
  }

  const prompt = `Saya memiliki target keuangan bernama "${goalName}".
Target dana: Rp ${targetAmount}
Dana terkumpul: Rp ${savedAmount}
Sisa waktu: ${daysLeft} hari lagi.
Kekurangan: Rp ${amountNeeded} (harus menabung sekitar Rp ${dailyNeed}/hari).

Berikan motivasi dan tips praktis secara singkat (2-3 kalimat) dalam bahasa Indonesia agar saya bisa mencapai target ini tepat waktu.`;

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 150,
      }),
    });

    if (!response.ok) throw new Error('Groq API request failed');
    const data = await response.json();
    
    // Prefix with the mathematical calculation for clarity
    return `💡 Hitungan Matematis:\nKamu perlu menyisihkan sekitar Rp ${dailyNeed.toLocaleString('id-ID')} setiap harinya selama ${daysLeft} hari ke depan.\n\n🤖 Pesan AI:\n${data.choices[0].message.content.trim()}`;
  } catch (error) {
    console.error("AI Error:", error);
    return `Untuk mencapai target "${goalName}", Anda masih kurang Rp ${amountNeeded.toLocaleString('id-ID')}. Karena tersisa ${daysLeft} hari lagi, Anda harus menyisihkan rata-rata Rp ${dailyNeed.toLocaleString('id-ID')} per hari mulai sekarang.`;
  }
};

export const sendChatMessage = async (messages, userContext) => {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
  
  if (!apiKey || apiKey === 'your_openai_api_key_here') {
    return "Maaf, API Key OpenAI Anda belum diatur. Silakan atur VITE_OPENAI_API_KEY di file .env Anda.";
  }

  // System prompt to inject context
  const systemPrompt = `Anda adalah "Yuanda", asisten konsultan keuangan pribadi. Jawab dengan gaya santai tapi profesional.
Konteks Pengguna Bulan Ini:
- Omset Total: Rp ${userContext.omset.toLocaleString('id-ID')}
- Pengeluaran Total: Rp ${userContext.expenses.toLocaleString('id-ID')}
- Profit: Rp ${userContext.profit.toLocaleString('id-ID')}

Jawab pertanyaan pengguna berdasarkan konteks keuangannya jika relevan. Jika tidak relevan, jawab seperti biasa. Hindari jawaban yang terlalu panjang.`;

  const apiMessages = [
    { role: 'system', content: systemPrompt },
    ...messages.map(m => ({ role: m.role, content: m.content }))
  ];

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: apiMessages,
        max_tokens: 500,
      }),
    });

    if (!response.ok) throw new Error('Groq API request failed');
    const data = await response.json();
    return data.choices[0].message.content.trim();
  } catch (error) {
    console.error("AI Chat Error:", error);
    return "Maaf, terjadi kesalahan saat menghubungi server AI. Coba beberapa saat lagi.";
  }
};

const generateFallbackInsight = (omset, expenses, profit) => {
  if (omset === 0 && expenses === 0) return "Belum ada data transaksi.";
  const expenseRatio = omset > 0 ? (expenses / omset) : 1;
  if (expenseRatio > 0.8) return "⚠️ Peringatan: Pengeluaran Anda melebihi 80% dari omset. Pertimbangkan untuk memotong biaya.";
  if (profit > 0 && expenseRatio <= 0.5) return "🎉 Luar biasa! Margin keuntungan sehat. Pertimbangkan untuk menabung sisa profit.";
  if (profit > 0) return "✅ Bisnis berjalan baik. Terus pantau pengeluaran Anda.";
  return "📉 Bisnis sedang merugi. Fokus pada peningkatan penjualan.";
};
