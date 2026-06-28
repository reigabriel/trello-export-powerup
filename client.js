const ICON = "https://cdn-icons-png.flaticon.com/512/724/724933.png";

console.log("Power-Up Exportador TXT carregado.");

function sanitizeFileName(name) {
  return name
    .replace(/[\\/:*?"<>|]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

function formatDate(value) {
  if (!value) return "";

  try {
    return new Date(value).toLocaleString("pt-BR");
  } catch (error) {
    return value;
  }
}

function groupCardsByList(cards) {
  const cardsByList = {};

  cards.forEach((card) => {
    if (!cardsByList[card.idList]) {
      cardsByList[card.idList] = [];
    }

    cardsByList[card.idList].push(card);
  });

  return cardsByList;
}

function formatBoardAsTxt(board, lists, cards) {
  const cardsByList = groupCardsByList(cards);

  let output = "";

  output += `BOARD: ${board.name}\n`;
  output += `URL: ${board.url || ""}\n`;
  output += `EXPORTADO EM: ${new Date().toLocaleString("pt-BR")}\n`;
  output += "\n========================================\n\n";

  lists.forEach((list) => {
    output += `COLUNA: ${list.name}\n`;
    output += "----------------------------------------\n";

    const listCards = cardsByList[list.id] || [];

    if (listCards.length === 0) {
      output += "(sem cards)\n\n";
      return;
    }

    listCards.forEach((card, index) => {
      output += `${index + 1}. ${card.name}\n`;

      if (card.desc) {
        output += `   Descrição:\n`;
        output += `   ${card.desc.replace(/\n/g, "\n   ")}\n`;
      }

      if (card.due) {
        output += `   Vencimento: ${formatDate(card.due)}\n`;
      }

      if (card.url) {
        output += `   Link: ${card.url}\n`;
      }

      output += "\n";
    });

    output += "\n";
  });

  return output;
}

function downloadTxt(filename, content) {
  const blob = new Blob([content], {
    type: "text/plain;charset=utf-8"
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";

  document.body.appendChild(link);
  link.click();

  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

window.TrelloPowerUp.initialize({
  "board-buttons": function (t) {
    return [
      {
        text: "Exportar TXT",
        icon: {
          dark: ICON,
          light: ICON
        },
        condition: "always",
        callback: async function (t) {
          try {
            const board = await t.board("id", "name", "url");

            const lists = await t.lists(
              "id",
              "name",
              "pos"
            );

            const cards = await t.cards(
              "id",
              "name",
              "desc",
              "due",
              "url",
              "idList",
              "pos"
            );

            lists.sort((a, b) => a.pos - b.pos);
            cards.sort((a, b) => a.pos - b.pos);

            const txt = formatBoardAsTxt(board, lists, cards);
            const filename = `${sanitizeFileName(board.name)}.txt`;

            downloadTxt(filename, txt);
          } catch (error) {
            console.error("Erro ao exportar TXT:", error);
            alert("Erro ao exportar o board. Veja o console do navegador para detalhes.");
          }
        }
      }
    ];
  }
});
