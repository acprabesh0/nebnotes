// Edit this list to change labels, files or dates, or to add more PDFs
const notes = [
  { title: "Organic Chemistry-Start to Ether",   file: "pdfs/starttoether.pdf", updated: "" },
  { title: "Organic Chemistry-From Carboxylic acid",   file: "pdfs/fromcarboxylic.pdf", updated: "12/17/2026" },
  { title: "Inorganic Chemistry", file: "pdfs/Inorganic.pdf", updated: "Latest" },
  { title: "Physical Chemistry",  file: "pdfs/Physical_Chemistry.pdf", updated: "Upto Ether" },
];

const list = document.getElementById("notes");

for (const note of notes) {
  const link = document.createElement("a");
  link.href = note.file;

  const label = document.createElement("span");
  label.textContent = note.title;

  const date = document.createElement("small");
  date.textContent = "Last updated: " + note.updated;

  label.append(date);
  link.append(label);
  list.append(link);
}
