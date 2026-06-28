const ICON = "https://cdn-icons-png.flaticon.com/512/724/724933.png";

function sanitizeFileName(name) {
  return name
    .replace(/[\\/:*?"<>|]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

function formatBoardAsTxt(board, lists, cards) {
  const cardsByList = {};

  for (const card of cards) {
    if (!cardsByList[card.idList]) {
      cardsByList[card.idList] = [];
    }
    cardsByList[card.idList].push(card);
  }

  let output = "";

  output += `BOARD: ${board.name}\n`;
  output += `URL: ${board.url || ""}\n`;
  output += `EXPORTADO EM: ${new Date().toLocaleString("pt-BR")}\n`;
  output += "\n========================================\n\n";

  for (const list of lists) {
    output += `COLUNA: ${list.name}\n`;
    output += "----------------------------------------\n";

    const listCards = cardsByList[list.id] || [];

    if (listCards.length === 0) {
      output += "(sem cards)\n\n";
      continue;
    }

    for (const card of listCards) {
      output += `- ${card.name}\n`;

      if (card.desc) {
        output += `  Descrição: ${card.desc.replace(/\n/g, "\n  ")}\n`;
      }

      if (card.due) {
        output += `  Vencimento: ${new Date(card.due).toLocaleString("pt-BR")}\n`;
      }

      if (card.url) {
        output += `  Link: ${card.url}\n`;
      }

      output += "\n";
    }

    output += "\n";
  }

  return output;
}

function downloadTxt(filename, content) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();

  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

window.TrelloPowerUp.initialize({
  "board-buttons": function (t) {
    return [
      {
        icon: {
          dark: ICON,
          light: ICON
        },
        text: "Exportar TXT",
        condition: "readOnly",
        callback: async function (t) {
          const board = await t.board("id", "name", "url");
          const lists = await t.lists("id", "name");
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
        }
      }
    ];
  }
});