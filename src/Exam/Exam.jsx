import { examLogin, examSubmit, examPing } from "../schoolSync";

import React, { useEffect, useRef, useState } from "react";
import "./Exam.css";
import { saveSub } from "./examStore";


function Login({ onLogin }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    function submit(e) {
        e.preventDefault();
        setError("Please wait...");
        examLogin(username.trim(), password).then(
            (d) => onLogin({ exam: d.exam, student: d.student, secondsLeft: d.seconds, token: d.token, draft: d.draft }),
            (err) => setError(err.message) // sirf server faisla karta hai
        );
    }

    return (
        <div className="login-screen">
            <header className="login-header">
                <div className="vu-logo">
                    <div className="vu-mark">OGS</div>
                    <div>
                        <strong>Oxford Grammer school</strong>
                        <small>A Group Of Schools</small>
                    </div>
                </div>

                <div className="vutes-logo">
                    OGS<span>TEST</span>
                </div>
            </header>

            <form className="login-box" onSubmit={submit}>
                <div className="login-title">Login Here</div>

                <div className="login-fields">
                    <input
                        value={username}
                        onChange={e => { setUsername(e.target.value); setError(""); }}
                        placeholder="Student ID (from admit card)"
                    />

                    <input
                        type="password"
                        value={password}
                        onChange={e => { setPassword(e.target.value); setError(""); }}
                        placeholder="Password (from admit card)"
                    />

                    {error && <p role="alert" style={{ color: "#b42318", fontSize: 13, fontWeight: 700, margin: "4px 0" }}>{error}</p>}

                    <button type="submit">▣ &nbsp; Login</button>
                </div>
            </form>

            <div className="login-copyright">
                © 2026 IT Department, Khanzada compaines
            </div>
        </div>
    );
}

function AnswerEditor({ value, onChange }) {
    const editor = useRef(null);
    const [fontSize, setFontSize] = useState("16px");
    const [fontFamily, setFontFamily] = useState("Arial");

    useEffect(() => {
        if (editor.current && editor.current.innerHTML !== (value || "")) {
            editor.current.innerHTML = value || "";
        }
    }, [value]);

    function command(cmd) {
        editor.current?.focus();
        document.execCommand(cmd, false, null);

        if (editor.current) {
            onChange(editor.current.innerHTML);
        }
    }

    function changeFontSize(size) {
        setFontSize(size);
        editor.current?.focus();

        const selection = window.getSelection();

        if (!selection || !selection.rangeCount || selection.isCollapsed) {
            return;
        }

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

        if (editor.current) {
            onChange(editor.current.innerHTML);
        }
    }

    // Urdu ke liye line ko right se left karo, English ke liye left se right
    function setDir(d) {
        editor.current?.focus();
        document.execCommand("formatBlock", false, "div");

        let n = window.getSelection()?.anchorNode;
        while (n && n !== editor.current && !(n.nodeType === 1 && /^(DIV|P|LI)$/.test(n.tagName))) n = n.parentNode;

        if (n && n !== editor.current) {
            n.setAttribute("dir", d);
            n.style.textAlign = d === "rtl" ? "right" : "left";
            onChange(editor.current.innerHTML);
        }
    }

    function changeFontFamily(font) {
        setFontFamily(font);
        editor.current?.focus();
        document.execCommand("fontName", false, font);

        if (editor.current) {
            onChange(editor.current.innerHTML);
        }
    }

    return (
        <div className="word-editor">
            <div className="editor-heading">Answer</div>

            <div className="word-toolbar">
                <select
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
                    value={fontSize}
                    onChange={e => changeFontSize(e.target.value)}
                >
                    {[
                        "12px", "14px", "16px", "18px", "20px",
                        "22px", "24px", "28px", "32px", "36px"
                    ].map(size => (
                        <option key={size} value={size}>{size}</option>
                    ))}
                </select>

                <span className="toolbar-divider" />

                <button type="button" title="Bold"
                    onMouseDown={e => e.preventDefault()}
                    onClick={() => command("bold")}>
                    <b>B</b>
                </button>

                <button type="button" title="Italic"
                    onMouseDown={e => e.preventDefault()}
                    onClick={() => command("italic")}>
                    <i>I</i>
                </button>

                <button type="button" title="Underline"
                    onMouseDown={e => e.preventDefault()}
                    onClick={() => command("underline")}>
                    <u>U</u>
                </button>

                <span className="toolbar-divider" />

                <button type="button"
                    onMouseDown={e => e.preventDefault()}
                    onClick={() => command("insertUnorderedList")}>
                    • List
                </button>

                <button type="button"
                    onMouseDown={e => e.preventDefault()}
                    onClick={() => command("insertOrderedList")}>
                    1. List
                </button>

                <button type="button"
                    onMouseDown={e => e.preventDefault()}
                    onClick={() => command("justifyLeft")}>
                    ☰
                </button>

                <button type="button"
                    onMouseDown={e => e.preventDefault()}
                    onClick={() => command("justifyCenter")}>
                    ≡
                </button>

                <button type="button"
                    onMouseDown={e => e.preventDefault()}
                    onClick={() => command("undo")}>
                    ↶
                </button>

                <button type="button"
                    onMouseDown={e => e.preventDefault()}
                    onClick={() => command("redo")}>
                    ↷
                </button>

                <button type="button" title="Right to left (Urdu)"
                    onMouseDown={e => e.preventDefault()}
                    onClick={() => setDir("rtl")}>
                    اردو ⇠
                </button>

                <button type="button" title="Left to right (English)"
                    onMouseDown={e => e.preventDefault()}
                    onClick={() => setDir("ltr")}>
                    ⇢ En
                </button>
            </div>

            <div
                ref={editor}
                className="writing-area"
                contentEditable
                dir="auto"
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

function Exam({ exam, student, secondsLeft: left, token, draft, onFinish, onLogout }) {
    const questions = exam.questions.map(q => ({
        type: q.type === "mcq" ? "mcq" : "written",
        question: q.text,
        options: q.options,
        marks: q.marks,
    }));
    const [current, setCurrent] = useState(0);
    const [answers, setAnswers] = useState(draft?.answers || {});
    const [saved, setSaved] = useState(draft?.saved || {});
    const [flagged, setFlagged] = useState(draft?.flagged || []);
    const [stopped, setStopped] = useState("");
    const latest = useRef();
    latest.current = { answers, saved, flagged };
    const [seconds, setSeconds] = useState(left);
    const [submitted, setSubmitted] = useState(false);

    const question = questions[current];
    const answer = answers[current] || "";
    const hasAnswer = answer.trim().length > 0;
    const isSaved = !!saved[current];
    const isFlagged = flagged.includes(current);

    // Unsaved answer ke saath question change nahi hoga.
    const locked = hasAnswer && !isSaved;

    const attempted = Object.keys(saved).filter(
        key => saved[key]
    ).length;

    // har 5 second: jawab server par, aur Manager ne roka to paper band
    useEffect(() => {
        if (!token || submitted || stopped) return;
        const ping = () => examPing(token, latest.current).then((r) => {
            if (r.stop) return setStopped(r.stop);
            setSeconds((now) => (Math.abs(now - r.seconds) > 5 ? Math.max(1, r.seconds) : now));
        }, () => { /* net nahi, agli baar */ });
        const timer = setInterval(ping, 5000);
        return () => clearInterval(timer);
    }, [token, submitted, stopped]);

    useEffect(() => {
        if (submitted || stopped) return;

        const timer = setInterval(() => {
            setSeconds(previous => {
                if (previous <= 1) {
                    clearInterval(timer);
                    setSubmitted(true);
                    return 0;
                }

                return previous - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [submitted, stopped]);

    const sentRef = useRef(false);

    useEffect(() => {
        if (submitted && !sentRef.current) {
            sentRef.current = true;
            onFinish(answers);
        }
    }, [submitted]); // eslint-disable-line react-hooks/exhaustive-deps

    const time = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

    function updateAnswer(newAnswer) {
        setAnswers(previous => ({
            ...previous,
            [current]: newAnswer,
        }));

        setSaved(previous => ({
            ...previous,
            [current]: false,
        }));

        // Naya answer dete hi purana flag remove
        setFlagged(previous =>
            previous.filter(item => item !== current)
        );
    }

    function saveAnswer() {
        if (!hasAnswer || isSaved || isFlagged) return;

        setSaved(previous => ({
            ...previous,
            [current]: true,
        }));
    }

    function flagQuestion() {
        if (locked) return;

        // Flag karne par answer aur saved status dono clear.
        setAnswers(previous => {
            const updated = { ...previous };
            delete updated[current];
            return updated;
        });

        setSaved(previous => {
            const updated = { ...previous };
            delete updated[current];
            return updated;
        });

        // Flag toggle: purple on, dobara click par flag off.
        setFlagged(previous =>
            previous.includes(current)
                ? previous.filter(item => item !== current)
                : [...previous, current]
        );
    }

    function goToQuestion(index) {
        if (locked) return;
        if (index < 0 || index >= questions.length) return;

        setCurrent(index);
    }

    function submitPaper() {
        if (
            window.confirm(
                "Are you sure you want to end your exam?"
            )
        ) {
            setSubmitted(true);
        }
    }

    if (stopped) {
        return (
            <div className="submitted-screen">
                <div className="submitted-card">
                    <h1>Paper Stopped</h1>
                    <p>{stopped} Your answers are kept. When it is turned on again, log in with the same ID and password.</p>
                    <button onClick={onLogout}>Logout</button>
                </div>
            </div>
        );
    }

    if (submitted) {
        return (
            <div className="submitted-screen">
                <div className="submitted-card">
                    <div className="success-icon">✓</div>
                    <h1>Paper Submitted</h1>
                    <p>Your exam session has ended. Your answers are saved and sent to your teacher.</p>
                    <h3>Attempted: {attempted} / {questions.length}</h3>
                    <button onClick={onLogout}>Logout</button>
                </div>
            </div>
        );
    }

    return (
        <div className="exam-screen">

            <header className="exam-topbar">
                <div className="course-name">
                    {exam.subject} (Class {exam.cls})
                </div>

                <div className="timer">{time}</div>

                <div className="user-info">
                    <div>
                        <b>{student.name.toUpperCase()}</b>
                        <small>{student.cls}, Roll {student.roll}</small>
                    </div>
                    <div className="user-avatar"></div>
                </div>
            </header>

            <div className="exam-layout">

                <main className="question-main">

                    <div className="question-bar">
                        <strong>
                            Question No : {current + 1} of {questions.length}
                        </strong>

                        <div>
                            Marks: {question.marks} &nbsp; (Total time: {exam.minutes} Min) 🟡
                        </div>
                    </div>

                    <section className="question-box">

                        <div className="question-text">
                            {question.question}
                        </div>

                        {question.type === "mcq" ? (
                            <div className="options-area">
                                <div className="answer-heading">Answer</div>

                                {question.options.map(option => (
                                    <label
                                        className="option-row"
                                        key={option}
                                    >
                                        <input
                                            type="radio"
                                            name={`question-${current}`}
                                            checked={answer === option}
                                            onChange={() => updateAnswer(option)}
                                        />

                                        <span>{option}</span>
                                    </label>
                                ))}
                            </div>
                        ) : (
                            <AnswerEditor
                                key={current}
                                value={answer}
                                onChange={updateAnswer}
                            />
                        )}

                    </section>
                </main>

                <aside className="summary-panel">

                    <h3>Summary</h3>

                    <div className="question-numbers">
                        {questions.map((item, index) => {
                            const isCurrent = current === index;
                            const isQuestionFlagged = flagged.includes(index);
                            const isQuestionSaved = !!saved[index];

                            return (
                                <button
                                    key={index}
                                    disabled={locked}
                                    className={[
                                        isCurrent ? "selected" : "",
                                        isQuestionFlagged ? "flagged" : "",
                                        isQuestionSaved && !isQuestionFlagged
                                            ? "answered"
                                            : "",
                                    ].join(" ")}
                                    onClick={() => goToQuestion(index)}
                                >
                                    {String(index + 1).padStart(2, "0")}
                                </button>
                            );
                        })}
                    </div>

                    <div className="summary-stats">
                        <strong>
                            {Math.round(attempted / questions.length * 100)}%
                        </strong>

                        <div className="summary-progress">
                            <span
                                style={{
                                    width: `${attempted / questions.length * 100}%`
                                }}
                            />
                        </div>

                        <p>Attempted <b>{attempted}</b></p>
                        <p>Flagged <b>{flagged.length}</b></p>
                        <p>Total <b>{questions.length}</b></p>
                    </div>

                    <div className="legend">
                        <span><i className="legend-current" /> Current</span>
                        <span><i className="legend-done" /> Saved</span>
                        <span><i className="legend-flag" /> Flagged</span>
                    </div>

                </aside>
            </div>

            <footer className="exam-footer">

                {/* END EXAM */}
                <div style={{
                    width: `100%`
                }}>
                    <button
                        className="footer-btn end-exam"
                        onClick={submitPaper}
                    >
                        End Exam
                    </button>
                </div>


                {/* FLAG */}

                <button
                    className="footer-btn purple"
                    disabled={!hasAnswer || !isSaved}
                    onClick={flagQuestion}
                >
                    ⚑ Flag
                </button>


                {/* PREVIOUS AND FIRST */}

                <div className="footer-group">
                    <button
                        className="footer-btn orange"
                        disabled={locked || current === 0}
                        onClick={() => goToQuestion(0)}
                    >
                        First
                    </button>
                    <button
                        className="footer-btn orange"
                        disabled={locked || current === 0}
                        onClick={() => goToQuestion(current - 1)}
                    >
                        Previous
                    </button>


                </div>

                {/* NEXT AND LAST */}

                <div className="footer-group">
                    <button
                        className="footer-btn orange"
                        disabled={locked || current === questions.length - 1}
                        onClick={() => goToQuestion(current + 1)}
                    >
                        Next
                    </button>

                    <button
                        className="footer-btn orange"
                        disabled={locked || current === questions.length - 1}
                        onClick={() => goToQuestion(questions.length - 1)}
                    >
                        Last
                    </button>
                </div>


                {/* SAVE */}

                <button
                    className="footer-btn green"
                    disabled={!hasAnswer || isSaved || isFlagged}
                    onClick={saveAnswer}
                >
                    ✓ Save
                </button>

            </footer>
        </div>
    );
}

export default function App() {
    const [session, setSession] = useState(null);

    function finish(answers) {
        const { exam, student } = session;
        if (session.token) return examSubmit(session.token, answers); // server marks lagata hai
        const mcq = exam.questions.map((q, i) => (q.type === "mcq" ? i : -1)).filter(i => i >= 0);
        const got = mcq.reduce((sum, i) => sum + (answers[i] === exam.questions[i].options[exam.questions[i].answer] ? exam.questions[i].marks : 0), 0);
        const max = mcq.reduce((sum, i) => sum + exam.questions[i].marks, 0);
        const clean = Object.fromEntries(Object.entries(answers).filter(([, v]) => String(v).trim()));

        saveSub({
            id: Date.now(),
            examId: exam.id,
            studentKey: student.key,
            answers: clean,
            at: new Date().toISOString(),
            mcq: { got, max },
            written: {},
            checked: !exam.questions.some(q => q.type === "written"),
        });
    }

    return (
        <div className="exam-root">
            {session ? (
                <Exam
                    {...session}
                    onFinish={finish}
                    onLogout={() => setSession(null)}
                />
            ) : (
                <Login onLogin={setSession} />
            )}
        </div>
    );
}