export const GAME_PROMPTS = [
  {
    prompt: "Länder mit über 30 Mio. Einwohnern",
    answers: ["china", "indien", "usa", "vereinigte staaten", "indonesien", "pakistan", "brasilien", "nigeria", "bangladesch", "russland", "mexiko", "japan", "äthiopien", "philippinen", "ägypten", "vietnam", "kongo", "türkei", "iran", "deutschland", "thailand", "uk", "großbritannien", "frankreich", "italien", "südafrika", "tansania", "myanmar", "kenia", "südkorea", "kolumbien", "spanien", "uganda", "argentinien", "algerien", "sudan", "ukraine", "irak", "afghanistan", "polen", "kanada", "marokko", "saudi-arabien", "usbekistan", "peru", "angola", "malaysia", "mosambik", "ghana", "jemen", "nepal", "venezuela"]
  },
  {
    prompt: "Länder in Südamerika",
    answers: ["argentinien", "bolivien", "brasilien", "chile", "ecuador", "guyana", "kolumbien", "paraguay", "peru", "suriname", "uruguay", "venezuela"]
  },
  {
    prompt: "Hauptstädte in Europa",
    answers: ["berlin", "paris", "london", "madrid", "rom", "wien", "bern", "amsterdam", "brüssel", "prag", "warschau", "budapest", "stockholm", "oslo", "kopenhagen", "helsinki", "athen", "lisabon", "dublin", "reykjavik"]
  },
  {
    prompt: "Länder, die mit 'A' beginnen",
    answers: ["afghanistan", "albanien", "algerien", "andorra", "angola", "antigua und barbuda", "äquatorialguinea", "argentinien", "armenien", "aserbaidschan", "äthiopien", "australien"]
  }
];

export function getRandomPrompt() {
  return GAME_PROMPTS[Math.floor(Math.random() * GAME_PROMPTS.length)];
}
