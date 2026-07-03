console.log("Exportador TXT: client.js carregado");

const WHITE_ICON = "https://cdn.hyperdev.com/us-east-1%3A3d31b21c-01a0-4da2-8827-4bc6e88b7618%2Ficon-white.svg";
const BLACK_ICON = "https://cdn.hyperdev.com/us-east-1%3A3d31b21c-01a0-4da2-8827-4bc6e88b7618%2Ficon-black.svg";

function sanitizeFileName(name) {
  return String(name || "trello-board")
    .replace(/[\\/:*?"<>|]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

function formatDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleString("pt-BR");
}

function groupCardsByList(cards) {
  const cardsByList = {};

  cards.forEach(function (card) {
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

  output += "BOARD: " + board.name + "\n";
  output += "URL: " + (board.url || "") + "\n";
  output += "EXPORTADO EM: " + new Date().toLocaleString("pt-BR") + "\n";
  output += "\n========================================\n\n";

  lists.forEach(function (list) {
    output += "COLUNA: " + list.name + "\n";
    output += "----------------------------------------\n";

    const listCards = cardsByList[list.id] || [];

    listCards.sort(function (a, b) {
      return (a.pos || 0) - (b.pos || 0);
    });

    if (listCards.length === 0) {
      output += "(sem cards)\n\n";
      return;
    }

    listCards.forEach(function (card, index) {
      output += index + 1 + ". " + card.name + "\n";

      if (card.desc) {
        output += "   Descrição:\n";
        output += "   " + card.desc.replace(/\n/g, "\n   ") + "\n";
      }

      if (card.due) {
        output += "   Vencimento: " + formatDate(card.due) + "\n";
      }

      if (card.url) {
        output += "   Link: " + card.url + "\n";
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

  setTimeout(function () {
    URL.revokeObjectURL(url);
  }, 1000);
}

window.TrelloPowerUp.initialize({
  "board-buttons": function (t, opts) {
    console.log("Exportador TXT: board-buttons chamado");

    return [
      {
        text: "Exportar TXT",
        icon: {
          dark: WHITE_ICON,
          light: BLACK_ICON
        },
        condition: "always",
        callback: async function (t) {
          console.log("Exportador TXT: botão clicado");

          try {
            const board = await t.board("id", "name", "url");

            console.log("Board carregado:", board);

            const lists = await t.lists("id", "name");

            console.log("Listas carregadas:", lists);

            const cards = await t.cards(
              "id",
              "name",
              "desc",
              "due",
              "url",
              "idList",
              "pos"
            );

            console.log("Cards carregados:", cards);

            const txt = formatBoardAsTxt(board, lists, cards);
            const filename = sanitizeFileName(board.name) + ".txt";

            console.log("Arquivo TXT gerado:", filename);

            downloadTxt(filename, txt);
          } catch (error) {
            console.error("Erro ao exportar TXT:", error);

            alert(
              "Erro ao exportar o board:\n\n" +
              (error && error.message ? error.message : String(error))
            );
          }
        }
      }
    ];
  }
});
