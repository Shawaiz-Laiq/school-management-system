import Card from "../../teacher/components/Card";

const PARTS = [
  ["What is this app", "A web app that handles a school's daily work in one place."],
  ["Manager", "Creates classes and teachers, sets periods and exams, and looks after fees, results, parents and messages."],
  ["Reception", "Adds parents and students, marks attendance, submits fees and prints admit cards."],
  ["Teacher", "Marks class attendance, makes and checks papers and replies to parents."],
  ["Student", "Takes online exams using the ID and password on the admit card."],
  ["Order of work", "First classes, then teachers, periods, parents and students. After that: attendance, fees, exams and results."],
  ["Where to find the steps", "The Help page explains every task step by step. To find something quickly, ask the 🤖 bot."],
];

export default function About() {
  return <Card title="About this app">
    {PARTS.map(([h, text]) => <div key={h}><h3>{h}</h3><p>{text}</p></div>)}
  </Card>;
}
