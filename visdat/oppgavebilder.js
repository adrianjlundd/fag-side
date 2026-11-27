// PDF pages containing question content in the NoAnswers papers.
const examImagePages = {
  "2024-2": [7],
  "2024-3": [8],
  "2024-4": [10],
  "2024-5": [11, 12],
  "2024-6": [13, 14],
  "2024-7": [15],
  "2024-8": [16],
  "2024-9": [17],
  "2024-10": [19],
  "2024-11": [20],
  "2024-12": [22],
  "2024-13": [24],
  "2024-14": [25],
  "2024-15": [27],
  "2024-16": [29],
  "2024-17": [30],
  "2024-18": [32],
  "2024-19": [33],
  "2024-20": [35],
  "2024-21": [36],
  "2024-22": [38],
  "2024-23": [39],
  "2024-24": [40],
  "2024-25": [41],
  "2024-26": [42],
  "2024-27": [43, 44],
  "2024-28": [45],
  "2024-29": [46],
  "2025-2": [3],
  "2025-3": [4],
  "2025-4": [5, 6],
  "2025-5": [6],
  "2025-6": [7],
  "2025-7": [8],
  "2025-8": [9],
  "2025-9": [10],
  "2025-10": [11],
  "2025-11": [12, 13, 14],
  "2025-12": [15],
  "2025-13": [16],
  "2025-14": [17],
  "2025-15": [18, 19],
  "2025-16": [20, 21],
  "2025-17": [22, 23],
  "2025-18": [24, 25],
  "2025-19": [26, 27],
  "2025-20": [28],
  "2025-21": [29],
  "2025-22": [30],
  "2025-23": [31],
  "2025-24": [32, 33],
  "2025-25": [34, 35],
  "2025-26": [36, 37],
  "2025-27": [38, 39],
  "2025-28": [40]
};

function originalQuestionImages(q, escape) {
  const nb = window.visdatLanguage === "nb";
  function pages(number, description) {
    return examImagePages[q.aar + "-" + number].map(page => {
      const src = "oppgavebilder/" + q.aar + "-" + number + "-" + page + ".webp";
      const caption = (nb ? "Oppgave " : "Question ") + number + (nb ? " · PDF-side " : " · PDF page ") + page;
      return '<figure class="exam-scan"><figcaption>' + caption +
        ' · <a href="' + src + '" target="_blank" rel="noopener">' +
        (nb ? "Åpne i full størrelse" : "Open full size") + '</a></figcaption>' +
        '<img src="' + src + '" alt="' + escape(caption + " · " + description) + '"></figure>';
    }).join("");
  }
  const context = q.aar === 2025 && (q.nummer === 3 || q.nummer === 9) ? q.nummer - 1 : 0;
  return pages(q.nummer, q.tema) + (context ? '<details><summary>' +
    (nb ? "Se oppgaven som spørsmålet viser til" : "View the question referenced above") +
    '</summary>' + pages(context, nb ? "Oppgavetekst og grunnlag" : "Referenced question") + '</details>' : "");
}
