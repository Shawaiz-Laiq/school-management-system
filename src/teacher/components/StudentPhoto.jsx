import { useState } from "react";

export const getPhotos = () => { try { return JSON.parse(localStorage.getItem("school_photos")) || {}; } catch { return {}; } };

// Photo chhoti kar ke save hoti hai taake browser ki storage na bhare
const shrink = (file) => new Promise((done, fail) => {
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => {
    const size = 200, side = Math.min(img.width, img.height), c = document.createElement("canvas");
    c.width = c.height = size;
    c.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
    URL.revokeObjectURL(url); done(c.toDataURL("image/jpeg", 0.7));
  };
  img.onerror = fail; img.src = url;
});

export default function StudentPhoto({ student, editable }) {
  const [photo, setPhoto] = useState(() => getPhotos()[student.key]);
  const [note, setNote] = useState("");
  const save = (data) => {
    const all = getPhotos();
    if (data) all[student.key] = data; else delete all[student.key];
    try { localStorage.setItem("school_photos", JSON.stringify(all)); setPhoto(data); setNote(data ? "Photo saved." : "Photo removed."); }
    catch { setNote("Storage is full. The photo was not saved."); }
  };
  const box = { width: 120, height: 120, borderRadius: 16, objectFit: "cover", display: "grid", placeItems: "center", fontSize: 44, border: "2px solid var(--line)" };
  return <div>
    {photo ? <img src={photo} alt={student.name} style={box} /> : <div style={box} aria-label="No photo">{student.name?.[0]}</div>}
    {editable && <>
      <label>Student photo<input type="file" accept="image/*" onChange={(e) => e.target.files[0] && shrink(e.target.files[0]).then(save).catch(() => setNote("This file is not a picture."))} /></label>
      {photo && <button type="button" className="btn outline sm" onClick={() => save(null)}>Remove photo</button>}
    </>}
    {note && <p className="notice">{note}</p>}
  </div>;
}
