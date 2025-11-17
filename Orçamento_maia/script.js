// GARANTE QUE O BOTÃO SÓ FUNCIONA QUANDO A LIB ESTIVER CARREGADA
document.addEventListener("DOMContentLoaded", () => {
    window.jsPDFReady = true;
});

// === VARIÁVEIS FIXAS DA EMPRESA ===
const DADOS_EMPRESA = {
    nome: "Maia Pinturas",
    responsavel: "Thiago",
    telefone: "(11) 97240-1742",
    instagram: "@maiapinturas",
    email: "maiapinturas@gmail.com"
};

// === ADICIONAR SERVIÇOS ===
function addItem() {
    const div = document.createElement('div');
    div.className = 'item';
    div.innerHTML = `
      <input type="text" placeholder="Serviço">
      <input type="number" placeholder="Valor (R$)" step="0.01">
      <button onclick="this.parentNode.remove()">❌</button>
    `;
    document.getElementById('items').appendChild(div);
}

// === PREVIEW DAS FOTOS ===
function addPhotos(event) {
    const container = document.getElementById('photos');
    container.innerHTML = '';
    Array.from(event.target.files).forEach(file => {
      const img = document.createElement('img');
      img.src = URL.createObjectURL(file);
      container.appendChild(img);
    });
}

// === CALCULAR TOTAL ===
function calcularTotal() {
    const items = document.querySelectorAll('#items .item');
    let total = 0;
    items.forEach(item => {
      const val = parseFloat(item.querySelectorAll('input')[1].value) || 0;
      total += val;
    });
    return total;
}

// === ENVIAR WHATSAPP ===
function enviarWhatsApp() {
    const nome = document.getElementById("clientName").value || "Cliente";
    const telefone = document.getElementById("clientContact").value || "";
    const prazo = document.getElementById("prazoObra").value || "não informado";
    const total = calcularTotal();

    const msg =
      `Olá ${nome}, segue o resumo do seu orçamento:\n\n` +
      `👷‍♂️ *${DADOS_EMPRESA.nome}*\n` +
      `📅 Data: ${new Date().toLocaleDateString('pt-BR')}\n` +
      `📍 Prazo médio da obra: ${prazo}\n` +
      `💰 Total estimado: R$ ${total.toFixed(2)}\n\n`;

    const link = `https://wa.me/55${telefone.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`;
    window.open(link, "_blank");
}

// === GERAR PDF ===
async function generatePDF() {

    if (!window.jspdf || !window.jspdf.jsPDF) {
      alert("Aguarde 1 segundo e clique novamente: a biblioteca do PDF ainda está carregando.");
      return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // LOGO
    const logo = new Image();
    logo.src = "assets/pintor.jpg";

    await new Promise(res => logo.onload = res);

    doc.addImage(logo, "JPEG", 10, 10, 50, 50);

    // TEXTO
    doc.setFontSize(12);
    doc.text("Orçamento Maia Pintura", 10, 70);
    doc.text(`Cliente: ${document.getElementById("clientName").value}`, 10, 80);
    doc.text(`Contato: ${document.getElementById("clientContact").value}`, 10, 90);
    doc.text(`Endereço: ${document.getElementById("address").value}`, 10, 100);
    doc.text(`Prazo médio: ${document.getElementById("prazoObra").value}`, 10, 110);

    // SERVIÇOS
    doc.text("Serviços:", 10, 125);
    let y = 135;

    const items = document.querySelectorAll('#items .item');

    items.forEach(item => {
      const nome = item.querySelectorAll("input")[0].value;
      const valor = item.querySelectorAll("input")[1].value;
      doc.text(`- ${nome}: R$ ${valor}`, 10, y);
      y += 10;
    });

    // TOTAL
    doc.text(`Total: R$ ${calcularTotal().toFixed(2)}`, 10, y + 10);

    // ============================
    // 🔥 INSERIR IMAGEM NO RODAPÉ
    // ============================

    const footerImage = new Image();
    footerImage.src = "assets/pintor.jpg";

    await new Promise(res => footerImage.onload = res);

    // posição: x = 150 | y = 260 (ajustado para o rodapé da página A4)
    doc.addImage(footerImage, "JPEG", 150, 260, 50, 50);

    // SALVAR PDF
    doc.save("orcamento_maia.pdf");
}
