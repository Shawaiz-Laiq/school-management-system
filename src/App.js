// import logo from './logo.svg';
// import './App.css';

// function App() {
//   return (
//     <div className="App">
//       <header className="App-header">
//         <img src={logo} className="App-logo" alt="logo" />
//         <p>
//           Edit <code>src/App.js</code> and save to reload.
//         </p>
//         <a
//           className="App-link"
//           href="https://reactjs.org"
//           target="_blank"
//           rel="noopener noreferrer"
//         >
//           Learn React
//         </a>
//       </header>
//     </div>
//   );
// }

// export default App;


import React, { useEffect, useRef, useState } from "react";
import "./App.css";

const questions = [
  {
    type: "mcq",
    question: "Which of the following is not the advantage of computer?",
    options: ["Efficiency", "Reliability", "Safety", "Fast results"],
    marks: 1,
  },
  {
    type: "mcq",
    question: "Which component is known as the brain of computer?",
    options: ["Monitor", "CPU", "Keyboard", "Mouse"],
    marks: 1,
  },
  {
    type: "mcq",
    question: "Which of the following is an input device?",
    options: ["Printer", "Monitor", "Keyboard", "Speaker"],
    marks: 1,
  },
  {
    type: "written",
    question: "Explain the basic functions of a computer system.",
    marks: 5,
  },
  {
    type: "written",
    question: "Differentiate between hardware and software with examples.",
    marks: 5,
  },
  ...Array.from({ length: 21 }, (_, i) => ({
    type: i % 2 === 0 ? "mcq" : "written",
    question: `Practice question ${i + 6}: Explain the relevant concept in detail.`,
    options: ["Option A", "Option B", "Option C", "Option D"],
    marks: i % 2 === 0 ? 1 : 5,
  })),
];

function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  function submit(e) {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      alert("Please enter username and password.");
      return;
    }
    onLogin(username);
  }

  return (
    <div className="login-screen">
      <header className="login-header">
        <div className="vu-logo">
          <div className="vu-mark">VU</div>
          <div>
            <strong>Virtual University of Pakistan</strong>
            <small>Federal Government University</small>
          </div>
        </div>
        <div className="vutes-logo">▤ VU<span>TES</span></div>
      </header>

      <form className="login-box" onSubmit={submit}>
        <div className="login-title">Login Here</div>
        <div className="login-fields">
          <input
            value={username}
            onChange={e => setUsername(e.target.value)}
            placeholder="Username"
          />
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Password"
          />
          <button type="submit">▣ &nbsp; Login</button>
        </div>
      </form>

      <div className="login-copyright">
        © 2026 IT Department, Virtual University of Pakistan
      </div>
    </div>
  );
}

function AnswerEditor({ value, onChange }) {
  const editor = useRef(null);
  const [fontSize, setFontSize] = useState("16px");
  const [fontFamily, setFontFamily] = useState("Arial");

  function command(cmd) {
    editor.current?.focus();
    document.execCommand(cmd, false, null);
    onChange(editor.current.innerHTML);
  }

  function changeFontSize(size) {
    setFontSize(size);
    editor.current?.focus();

    const selection = window.getSelection();
    if (!selection || !selection.rangeCount || selection.isCollapsed) return;

    const range = selection.getRangeAt(0);
    const span = document.createElement("span");
    span.style.fontSize = size;
    try {
      range.surroundContents(span);
    } catch {
      span.appendChild(range.extractContents());
      range.insertNode(span);
    }
    selection.removeAllRanges();
    onChange(editor.current.innerHTML);
  }

  function changeFontFamily(font) {
    setFontFamily(font);
    editor.current?.focus();
    document.execCommand("fontName", false, font);
    onChange(editor.current.innerHTML);
  }

  return (
    <div className="word-editor">
      <div className="editor-heading">Answer</div>

      <div className="word-toolbar">
        <select
          aria-label="Font family"
          value={fontFamily}
          onChange={e => changeFontFamily(e.target.value)}
        >
          <option>Arial</option>
          <option>Calibri</option>
          <option>Times New Roman</option>
          <option>Verdana</option>
          <option>Georgia</option>
        </select>

        <select
          aria-label="Font size"
          value={fontSize}
          onChange={e => changeFontSize(e.target.value)}
        >
          {["12px", "14px", "16px", "18px", "20px", "22px", "24px", "28px", "32px", "36px"].map(s =>
            <option key={s}>{s}</option>
          )}
        </select>

        <span className="toolbar-divider" />
        <button type="button" title="Bold" onMouseDown={e => e.preventDefault()} onClick={() => command("bold")}><b>B</b></button>
        <button type="button" title="Italic" onMouseDown={e => e.preventDefault()} onClick={() => command("italic")}><i>I</i></button>
        <button type="button" title="Underline" onMouseDown={e => e.preventDefault()} onClick={() => command("underline")}><u>U</u></button>
        <span className="toolbar-divider" />
        <button type="button" title="Bullet list" onMouseDown={e => e.preventDefault()} onClick={() => command("insertUnorderedList")}>• List</button>
        <button type="button" title="Numbered list" onMouseDown={e => e.preventDefault()} onClick={() => command("insertOrderedList")}>1. List</button>
        <button type="button" title="Align left" onMouseDown={e => e.preventDefault()} onClick={() => command("justifyLeft")}>☰</button>
        <button type="button" title="Align center" onMouseDown={e => e.preventDefault()} onClick={() => command("justifyCenter")}>≡</button>
        <button type="button" title="Undo" onMouseDown={e => e.preventDefault()} onClick={() => command("undo")}>↶</button>
        <button type="button" title="Redo" onMouseDown={e => e.preventDefault()} onClick={() => command("redo")}>↷</button>
      </div>

      <div
        ref={editor}
        className="writing-area"
        contentEditable
        suppressContentEditableWarning
        data-placeholder="Write your answer here..."
        onInput={() => onChange(editor.current.innerHTML)}
        style={{ fontFamily, fontSize }}
      />
      <div className="editor-footer">
        <span>Rich Text Editor</span>
        <span>Font size: {fontSize}</span>
      </div>
    </div>
  );
}

function Exam({ username, onLogout }) {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flagged, setFlagged] = useState([]);
  const [seconds, setSeconds] = useState(47 * 60);
  const [submitted, setSubmitted] = useState(false);

  const question = questions[current];
  const attempted = Object.keys(answers).filter(key => {
    const answer = answers[key];
    return typeof answer === "string" && answer.trim() !== "";
  }).length;

  useEffect(() => {
    if (submitted) return;
    const timer = setInterval(() => {
      setSeconds(s => {
        if (s <= 1) {
          clearInterval(timer);
          setSubmitted(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [submitted]);

  const time = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  function choose(option) {
    setAnswers(prev => ({ ...prev, [current]: option }));
  }

  function toggleFlag() {
    setFlagged(prev =>
      prev.includes(current) ? prev.filter(x => x !== current) : [...prev, current]
    );
  }

  function submitPaper() {
    if (window.confirm("Are you sure you want to submit your paper?")) {
      setSubmitted(true);
    }
  }

  if (submitted) {
    return (
      <div className="submitted-screen">
        <div className="submitted-card">
          <div className="success-icon">✓</div>
          <h1>Paper Submitted</h1>
          <p>Your exam session has ended.</p>
          <h3>Attempted: {attempted} / {questions.length}</h3>
          <button onClick={onLogout}>Logout</button>
        </div>
      </div>
    );
  }

  return (
    <div className="exam-screen">
      <header className="exam-topbar">
        <div className="course-name">CS001 (VU-Computer Proficiency License)</div>
        <div className="timer">{time}</div>
        <div className="user-info">
          <div><b>{username.toUpperCase()}</b><small>GUEST</small></div>
          <div className="user-avatar">👤</div>
        </div>
      </header>

      <div className="question-bar">
        <strong>Question No : {current + 1} of {questions.length}</strong>
        <div>Marks: {question.marks} &nbsp; (Time: 1 Min) 🟡</div>
      </div>

      <div className="exam-layout">
        <main className="question-main">
          <section className="question-box">
            <div className="question-text">{question.question}</div>

            {question.type === "mcq" ? (
              <div className="options-area">
                <div className="answer-heading">Answer</div>
                {question.options.map((option, i) => (
                  <label className="option-row" key={option}>
                    <input
                      type="radio"
                      name={`question-${current}`}
                      checked={answers[current] === option}
                      onChange={() => choose(option)}
                    />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
            ) : (
              <AnswerEditor
                key={current}
                value={answers[current] || ""}
                onChange={html => setAnswers(prev => ({ ...prev, [current]: html }))}
              />
            )}
          </section>

          <div className="exam-actions">
            <button disabled={current === 0} onClick={() => setCurrent(c => c - 1)}>‹ Previous</button>
            <button className="flag-button" onClick={toggleFlag}>
              {flagged.includes(current) ? "⚑ Unflag" : "⚑ Flag Question"}
            </button>
            <button onClick={() => setCurrent(c => Math.min(questions.length - 1, c + 1))}>
              Next ›
            </button>
            <button className="submit-button" onClick={submitPaper}>Submit Paper</button>
          </div>
        </main>

        <aside className="summary-panel">
          <h3>Summary</h3>
          <div className="question-numbers">
            {questions.map((q, i) => (
              <button
                key={i}
                className={[
                  current === i ? "selected" : "",
                  answers[i] ? "answered" : "",
                  flagged.includes(i) ? "flagged" : "",
                ].join(" ")}
                onClick={() => setCurrent(i)}
              >
                {String(i + 1).padStart(2, "0")}
              </button>
            ))}
          </div>

          <div className="summary-stats">
            <strong>{Math.round(attempted / questions.length * 100)}%</strong>
            <div className="summary-progress"><span style={{ width: `${attempted / questions.length * 100}%` }} /></div>
            <p>Attempted <b>{attempted}</b></p>
            <p>Flagged <b>{flagged.length}</b></p>
            <p>Total <b>{questions.length}</b></p>
          </div>
          <div className="legend">
            <span><i className="legend-current" /> Current</span>
            <span><i className="legend-done" /> Attempted</span>
            <span><i className="legend-flag" /> Flagged</span>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [username, setUsername] = useState("GUEST");

  function login(name) {
    setUsername(name);
    setLoggedIn(true);
  }

  return loggedIn
    ? <Exam username={username} onLogout={() => setLoggedIn(false)} />
    : <Login onLogin={login} />;
}
