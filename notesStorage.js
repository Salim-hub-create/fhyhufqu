const NOTES_KEY = 'app_notes_v1'

function loadNotes() {
  const raw = localStorage.getItem(NOTES_KEY)
  return raw ? JSON.parse(raw) : []
}

function saveNote(note) {
  const notes = loadNotes().filter(n => n.id !== note.id)
  notes.unshift(note)
  localStorage.setItem(NOTES_KEY, JSON.stringify(notes))
}

function deleteNote(id) {
  const notes = loadNotes().filter(n => n.id !== id)
  localStorage.setItem(NOTES_KEY, JSON.stringify(notes))
}

function getNoteById(id) {
  const notes = loadNotes()
  return notes.find(n => n.id === id)
}
