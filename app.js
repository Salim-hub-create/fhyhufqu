// Note: currencyService and notesStorage functions are imported from service files
// This is a placeholder - in actual use, these are loaded via script tags or modules

// ==================== STATE ====================
let currentTab = 'calculator'
let calculatorState = { display: '0', prevValue: null, operation: null, waitingForOperand: false, scientific: false }
let notesState = { notes: [], filter: null, searchTerm: '' }
let converterState = { baseCurrency: 'USD', targetCurrency: 'EUR', amount: '1', result: null, rate: null, loading: false, currencies: [], history: [], isOffline: false, timestamp: null }

const app = document.getElementById('app')

// ==================== CALCULATOR ====================
function renderCalculator() {
  const state = calculatorState
  const html = `
    <div style="display: flex; flex-direction: column; min-height: 100%; padding: 16px; gap: 12px; background-color: var(--bg); overflow-y: auto;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
        <h1 style="font-size: 24px; font-weight: 700;">Calculator</h1>
        <button id="sciBtn" style="font-size: 12px; padding: 6px 12px; background-color: ${state.scientific ? 'var(--primary)' : 'transparent'}; color: ${state.scientific ? '#FFFFFF' : 'var(--primary)'}; border: 1px solid ${state.scientific ? 'var(--primary)' : 'var(--border)'}; border-radius: 4px; font-weight: 600;">
          ${state.scientific ? 'Basic' : 'Scientific'}
        </button>
      </div>
      <div style="background-color: var(--surface); padding: 24px 16px; border-radius: 12px; text-align: right; box-shadow: var(--shadow); margin-bottom: 12px;">
        <div style="font-size: 14px; color: var(--text-secondary); min-height: 20px;">${state.operation ? `${state.prevValue} ${state.operation}` : ''}</div>
        <div style="font-size: 40px; font-weight: 700; color: var(--primary);">${state.display}</div>
      </div>
      ${state.scientific ? `<div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 8px;">
        <button class="sci-btn" data-op="sqrt" style="padding: 12px; font-size: 14px; border-radius: 8px; background-color: #F0F1F2;">√</button>
        <button class="sci-btn" data-op="sin" style="padding: 12px; font-size: 14px; border-radius: 8px; background-color: #F0F1F2;">sin</button>
        <button class="sci-btn" data-op="cos" style="padding: 12px; font-size: 14px; border-radius: 8px; background-color: #F0F1F2;">cos</button>
        <button class="sci-btn" data-op="tan" style="padding: 12px; font-size: 14px; border-radius: 8px; background-color: #F0F1F2;">tan</button>
        <button class="sci-btn" data-op="pow" style="padding: 12px; font-size: 14px; border-radius: 8px; background-color: #F0F1F2;">x²</button>
        <button class="sci-btn" data-op="1/x" style="padding: 12px; font-size: 14px; border-radius: 8px; background-color: #F0F1F2;">1/x</button>
        <button class="sci-btn" data-op="±" style="padding: 12px; font-size: 14px; border-radius: 8px; background-color: #F0F1F2;">±</button>
        <button class="sci-btn" data-op="ln" style="padding: 12px; font-size: 14px; border-radius: 8px; background-color: #F0F1F2;">ln</button>
      </div>` : ''}
      <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px;">
        <button id="clear" style="grid-column: 1 / 3; padding: 16px; font-size: 18px; font-weight: 600; border-radius: 8px; background-color: var(--warning); color: #FFFFFF;">CLEAR</button>
        <button class="op-btn" data-op="%" style="padding: 16px; font-size: 18px; font-weight: 600; border-radius: 8px; background-color: var(--accent); color: #FFFFFF;">%</button>
        <button class="op-btn" data-op="÷" style="padding: 16px; font-size: 18px; font-weight: 600; border-radius: 8px; background-color: var(--accent); color: #FFFFFF;">÷</button>
        <button class="num-btn" data-num="7" style="padding: 16px; font-size: 18px; font-weight: 600; border-radius: 8px; background-color: #F0F1F2;">7</button>
        <button class="num-btn" data-num="8" style="padding: 16px; font-size: 18px; font-weight: 600; border-radius: 8px; background-color: #F0F1F2;">8</button>
        <button class="num-btn" data-num="9" style="padding: 16px; font-size: 18px; font-weight: 600; border-radius: 8px; background-color: #F0F1F2;">9</button>
        <button class="op-btn" data-op="×" style="padding: 16px; font-size: 18px; font-weight: 600; border-radius: 8px; background-color: var(--accent); color: #FFFFFF;">×</button>
        <button class="num-btn" data-num="4" style="padding: 16px; font-size: 18px; font-weight: 600; border-radius: 8px; background-color: #F0F1F2;">4</button>
        <button class="num-btn" data-num="5" style="padding: 16px; font-size: 18px; font-weight: 600; border-radius: 8px; background-color: #F0F1F2;">5</button>
        <button class="num-btn" data-num="6" style="padding: 16px; font-size: 18px; font-weight: 600; border-radius: 8px; background-color: #F0F1F2;">6</button>
        <button class="op-btn" data-op="-" style="padding: 16px; font-size: 18px; font-weight: 600; border-radius: 8px; background-color: var(--accent); color: #FFFFFF;">−</button>
        <button class="num-btn" data-num="1" style="padding: 16px; font-size: 18px; font-weight: 600; border-radius: 8px; background-color: #F0F1F2;">1</button>
        <button class="num-btn" data-num="2" style="padding: 16px; font-size: 18px; font-weight: 600; border-radius: 8px; background-color: #F0F1F2;">2</button>
        <button class="num-btn" data-num="3" style="padding: 16px; font-size: 18px; font-weight: 600; border-radius: 8px; background-color: #F0F1F2;">3</button>
        <button class="op-btn" data-op="+" style="padding: 16px; font-size: 18px; font-weight: 600; border-radius: 8px; background-color: var(--accent); color: #FFFFFF;">+</button>
        <button class="num-btn" data-num="0" style="grid-column: 1 / 3; padding: 16px; font-size: 18px; font-weight: 600; border-radius: 8px; background-color: #F0F1F2;">0</button>
        <button id="decimal" style="padding: 16px; font-size: 18px; font-weight: 600; border-radius: 8px; background-color: #F0F1F2;">.</button>
        <button id="equals" style="padding: 16px; font-size: 18px; font-weight: 600; border-radius: 8px; background-color: var(--primary); color: #FFFFFF;">=</button>
      </div>
    </div>
  `
  app.innerHTML = html
  attachCalculatorListeners()
}

function attachCalculatorListeners() {
  document.querySelectorAll('.num-btn').forEach(btn => btn.addEventListener('click', () => handleCalcNumber(parseInt(btn.dataset.num))))
  document.querySelectorAll('.op-btn').forEach(btn => btn.addEventListener('click', () => handleCalcOperation(btn.dataset.op)))
  document.querySelectorAll('.sci-btn').forEach(btn => btn.addEventListener('click', () => handleScientific(btn.dataset.op)))
  document.getElementById('decimal').addEventListener('click', handleCalcDecimal)
  document.getElementById('clear').addEventListener('click', handleCalcClear)
  document.getElementById('equals').addEventListener('click', handleCalcEquals)
  document.getElementById('sciBtn').addEventListener('click', () => { calculatorState.scientific = !calculatorState.scientific; renderCalculator() })
}

function handleCalcNumber(num) {
  const state = calculatorState
  state.display = state.waitingForOperand ? String(num) : (state.display === '0' ? String(num) : state.display + num)
  state.waitingForOperand = false
  renderCalculator()
}

function handleCalcDecimal() {
  const state = calculatorState
  if (state.waitingForOperand) { state.display = '0.'; state.waitingForOperand = false }
  else if (!state.display.includes('.')) state.display += '.'
  renderCalculator()
}

function handleCalcOperation(op) {
  const state = calculatorState
  const inputValue = parseFloat(state.display)
  if (state.prevValue === null) { state.prevValue = inputValue }
  else if (state.operation) {
    const result = computeCalc(state.prevValue, inputValue, state.operation)
    state.display = String(result)
    state.prevValue = result
  }
  state.operation = op
  state.waitingForOperand = true
  renderCalculator()
}

function computeCalc(prev, current, op) {
  switch (op) {
    case '+': return prev + current
    case '-': return prev - current
    case '×': return prev * current
    case '÷': return prev / current
    case '%': return prev % current
    default: return current
  }
}

function handleCalcEquals() {
  const state = calculatorState
  if (state.operation && state.prevValue !== null) {
    const inputValue = parseFloat(state.display)
    const result = computeCalc(state.prevValue, inputValue, state.operation)
    state.display = String(result)
    state.prevValue = null
    state.operation = null
    state.waitingForOperand = true
  }
  renderCalculator()
}

function handleCalcClear() {
  calculatorState = { display: '0', prevValue: null, operation: null, waitingForOperand: false, scientific: false }
  renderCalculator()
}

function handleScientific(op) {
  const state = calculatorState
  const value = parseFloat(state.display)
  let result
  switch (op) {
    case 'sqrt': result = Math.sqrt(value); break
    case 'sin': result = Math.sin(value * Math.PI / 180); break
    case 'cos': result = Math.cos(value * Math.PI / 180); break
    case 'tan': result = Math.tan(value * Math.PI / 180); break
    case 'pow': result = Math.pow(value, 2); break
    case '1/x': result = 1 / value; break
    case '±': result = -value; break
    case 'ln': result = Math.log(value); break
    default: result = value
  }
  state.display = String(result)
  state.waitingForOperand = true
  renderCalculator()
}

// ==================== NOTES ====================
function renderNotes() {
  const state = notesState
  const filteredNotes = state.notes.filter(note => {
    const matchesCategory = !state.filter || note.category === state.filter
    const matchesSearch = note.title.toLowerCase().includes(state.searchTerm.toLowerCase()) || note.body.toLowerCase().includes(state.searchTerm.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const html = `
    <div style="display: flex; flex-direction: column; height: 100%; padding: 16px; gap: 12px; background-color: var(--bg);">
      <h1 style="font-size: 24px; font-weight: 700; margin: 0;">Notes</h1>
      <input id="noteSearch" type="text" placeholder="Search notes..." value="${state.searchTerm}" style="padding: 12px 16px; border-radius: 8px; border: 1px solid var(--border); font-size: 14px; background-color: var(--surface);" />
      ${state.notes.length > 0 ? `<div style="display: flex; gap: 8px; overflow-x: auto; padding-bottom: 8px;">
        <button class="cat-filter" data-cat="" style="padding: 8px 16px; border-radius: 20px; border: none; background-color: ${!state.filter ? 'var(--primary)' : 'var(--surface)'}; color: ${!state.filter ? '#FFFFFF' : 'var(--text-primary)'}; font-size: 12px; font-weight: 600; white-space: nowrap;">All</button>
        ${[...new Set(state.notes.map(n => n.category))].map(cat => `<button class="cat-filter" data-cat="${cat}" style="padding: 8px 16px; border-radius: 20px; border: none; background-color: ${state.filter === cat ? 'var(--primary)' : 'var(--surface)'}; color: ${state.filter === cat ? '#FFFFFF' : 'var(--text-primary)'}; font-size: 12px; font-weight: 600; white-space: nowrap;">${cat}</button>`).join('')}
      </div>` : ''}
      <div style="flex: 1; overflow: auto;">
        ${filteredNotes.length === 0 ? `<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; color: var(--text-secondary); text-align: center;"><div style="font-size: 48px; margin-bottom: 12px;">📭</div><div>No notes yet</div></div>` : `<div style="display: flex; flex-direction: column; gap: 12px;">
          ${filteredNotes.map(note => {
            const date = new Date(note.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
            return `<div class="note-card" data-id="${note.id}" style="background-color: var(--surface); padding: 16px; border-radius: 8px; box-shadow: var(--shadow); cursor: pointer; border: 1px solid var(--border);">
              <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                <div style="flex: 1;"><h3 style="font-size: 16px; font-weight: 600; margin-bottom: 8px; color: var(--primary);">${note.title || 'Untitled'}</h3>
                <p style="font-size: 14px; color: var(--text-secondary); line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">${note.body || 'No content'}</p>
                <div style="display: flex; gap: 12px; margin-top: 10px; font-size: 11px; color: #A0A0A0;"><span>${date}</span>${note.category ? `<span>📁 ${note.category}</span>` : ''}</div></div>
                <button class="delete-note" data-id="${note.id}" style="background-color: transparent; border: none; font-size: 18px; color: var(--text-secondary);">✕</button>
              </div>
            </div>`
          }).join('')}
        </div>`}
      </div>
      <button id="newNote" class="fab" style="display: block;">+</button>
    </div>
  `
  app.innerHTML = html
  attachNotesListeners()
}

function attachNotesListeners() {
  document.getElementById('noteSearch').addEventListener('input', (e) => { notesState.searchTerm = e.target.value; renderNotes() })
  document.querySelectorAll('.cat-filter').forEach(btn => btn.addEventListener('click', () => { notesState.filter = btn.dataset.cat || null; renderNotes() }))
  document.querySelectorAll('.note-card').forEach(card => card.addEventListener('click', () => { const note = notesState.notes.find(n => n.id === card.dataset.id); renderNoteEditor(note) }))
  document.querySelectorAll('.delete-note').forEach(btn => btn.addEventListener('click', (e) => { e.stopPropagation(); deleteNote(btn.dataset.id); notesState.notes = loadNotes(); renderNotes() }))
  document.getElementById('newNote').addEventListener('click', () => renderNoteEditor({ id: Date.now().toString(), title: '', body: '', category: 'General', createdAt: Date.now(), updatedAt: Date.now() }))
}

function renderNoteEditor(note) {
  const categories = ['General', 'Work', 'Personal', 'Ideas', 'Todo', 'Other']
  const html = `
    <div style="display: flex; flex-direction: column; height: 100%; padding: 16px; background-color: var(--bg); gap: 12px;">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <h1 style="font-size: 24px; font-weight: 700;">Edit Note</h1>
        <button id="closeEditor" style="background-color: transparent; border: none; font-size: 24px; color: var(--text-secondary);">✕</button>
      </div>
      <input id="noteTitle" type="text" value="${note.title || ''}" placeholder="Note title..." style="padding: 12px 16px; border-radius: 8px; border: 1px solid var(--border); font-size: 16px; font-weight: 600; background-color: var(--surface);" />
      <select id="noteCategory" style="padding: 10px 16px; border-radius: 8px; border: 1px solid var(--border); font-size: 14px; background-color: var(--surface); color: var(--text-primary);">
        ${categories.map(cat => `<option value="${cat}" ${note.category === cat ? 'selected' : ''}>${cat}</option>`).join('')}
      </select>
      <textarea id="noteBody" placeholder="Write your note..." style="flex: 1; padding: 16px; border-radius: 8px; border: 1px solid var(--border); font-size: 14px; background-color: var(--surface); resize: none; line-height: 1.6;">${note.body || ''}</textarea>
      <div style="display: flex; gap: 12px;">
        <button id="saveNote" style="flex: 1; padding: 14px 16px; border-radius: 8px; border: none; background-color: var(--primary); color: #FFFFFF; font-size: 16px; font-weight: 600;">Save</button>
        <button id="cancelEdit" style="padding: 14px 24px; border-radius: 8px; border: 1px solid var(--border); background-color: var(--surface); color: var(--text-primary); font-size: 16px; font-weight: 600;">Cancel</button>
      </div>
    </div>
  `
  app.innerHTML = html
  document.getElementById('closeEditor').addEventListener('click', () => renderNotes())
  document.getElementById('cancelEdit').addEventListener('click', () => renderNotes())
  document.getElementById('saveNote').addEventListener('click', () => {
    const updated = { ...note, title: (document.getElementById('noteTitle').value.trim() || 'Untitled'), body: document.getElementById('noteBody').value, category: document.getElementById('noteCategory').value, updatedAt: Date.now() }
    saveNote(updated)
    notesState.notes = loadNotes()
    renderNotes()
  })
}

// ==================== CONVERTER ====================
async function renderConverter() {
  const state = converterState
  const html = `
    <div style="display: flex; flex-direction: column; height: 100%; padding: 16px; gap: 12px; background-color: var(--bg);">
      <h1 style="font-size: 24px; font-weight: 700; margin: 0;">Currency Converter</h1>
      ${state.isOffline ? `<div style="padding: 8px 12px; background-color: #FFF4E6; color: var(--warning); border-radius: 6px; font-size: 12px; font-weight: 600; text-align: center;">⚠️ Offline mode - using cached rates</div>` : ''}
      <div style="background-color: var(--surface); padding: 16px; border-radius: 12px; box-shadow: var(--shadow);">
        <div style="display: flex; gap: 12px; margin-bottom: 16px;">
          <div style="flex: 1;"><label style="font-size: 12px; font-weight: 600; color: var(--text-secondary); display: block; margin-bottom: 8px;">From</label>
          <select id="baseCurrency" style="width: 100%; padding: 12px 14px; border-radius: 8px; border: 1px solid var(--border); font-size: 14px; font-weight: 600; background-color: var(--surface); color: var(--primary);">
            ${state.currencies.map(curr => `<option value="${curr.code}" ${state.baseCurrency === curr.code ? 'selected' : ''}>${curr.code} - ${curr.name}</option>`).join('')}
          </select></div>
          <button id="swapCurrency" style="align-self: flex-end; background-color: #F0F1F2; padding: 10px 12px; border-radius: 8px; font-size: 18px;">⇄</button>
          <div style="flex: 1;"><label style="font-size: 12px; font-weight: 600; color: var(--text-secondary); display: block; margin-bottom: 8px;">To</label>
          <select id="targetCurrency" style="width: 100%; padding: 12px 14px; border-radius: 8px; border: 1px solid var(--border); font-size: 14px; font-weight: 600; background-color: var(--surface); color: var(--primary);">
            ${state.currencies.map(curr => `<option value="${curr.code}" ${state.targetCurrency === curr.code ? 'selected' : ''}>${curr.code} - ${curr.name}</option>`).join('')}
          </select></div>
        </div>
        <input id="convertAmount" type="number" value="${state.amount}" placeholder="Enter amount" style="width: 100%; padding: 14px 16px; border-radius: 8px; border: 1px solid var(--border); font-size: 16px; font-weight: 600; margin-bottom: 12px; background-color: var(--bg);" />
        <button id="convertBtn" ${state.loading ? 'disabled' : ''} style="width: 100%; padding: 14px 16px; border-radius: 8px; border: none; background-color: ${state.loading ? '#B0B0B0' : 'var(--primary)'}; color: #FFFFFF; font-size: 16px; font-weight: 600; cursor: ${state.loading ? 'not-allowed' : 'pointer'};">
          ${state.loading ? '⏳ Converting...' : 'Convert'}
        </button>
      </div>
      ${state.result !== null ? `<div style="background-color: var(--surface); padding: 20px; border-radius: 12px; box-shadow: var(--shadow);">
        <div style="font-size: 14px; color: var(--text-secondary); margin-bottom: 8px;">${state.amount} ${state.baseCurrency} =</div>
        <div style="font-size: 36px; font-weight: 700; color: var(--primary); margin-bottom: 12px;">${state.result.toFixed(2)} ${state.targetCurrency}</div>
        ${state.rate ? `<div style="font-size: 12px; color: #A0A0A0;">Rate: 1 ${state.baseCurrency} = ${state.rate.toFixed(4)} ${state.targetCurrency}${state.timestamp ? `<div>${new Date(state.timestamp).toLocaleTimeString()}</div>` : ''}</div>` : ''}
      </div>` : ''}
      ${state.history.length > 0 ? `<div style="flex: 1; overflow: auto;">
        <h3 style="font-size: 14px; font-weight: 600; color: var(--text-secondary); margin-bottom: 10px;">History</h3>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${state.history.slice(0, 5).map(entry => `<button class="history-item" data-from="${entry.from}" data-to="${entry.to}" data-amount="${entry.amount}" style="background-color: var(--surface); padding: 12px; border-radius: 8px; border: 1px solid var(--border); text-align: left; font-size: 13px; color: var(--text-primary);">
            ${entry.amount} ${entry.from} → ${entry.result.toFixed(2)} ${entry.to}
          </button>`).join('')}
        </div>
      </div>` : ''}
    </div>
  `
  app.innerHTML = html
  attachConverterListeners()
}

function attachConverterListeners() {
  document.getElementById('baseCurrency').addEventListener('change', (e) => converterState.baseCurrency = e.target.value)
  document.getElementById('targetCurrency').addEventListener('change', (e) => converterState.targetCurrency = e.target.value)
  document.getElementById('convertAmount').addEventListener('input', (e) => converterState.amount = e.target.value)
  document.getElementById('convertBtn').addEventListener('click', handleConvert)
  document.getElementById('swapCurrency').addEventListener('click', () => {
    const temp = converterState.baseCurrency
    converterState.baseCurrency = converterState.targetCurrency
    converterState.targetCurrency = temp
    renderConverter()
  })
  document.querySelectorAll('.history-item').forEach(btn => {
    btn.addEventListener('click', () => {
      converterState.baseCurrency = btn.dataset.from
      converterState.targetCurrency = btn.dataset.to
      converterState.amount = btn.dataset.amount
      renderConverter()
    })
  })
}

async function handleConvert() {
  const state = converterState
  if (!state.amount || isNaN(state.amount) || parseFloat(state.amount) < 0) return

  state.loading = true
  renderConverter()

  try {
    const result = await convertCurrency(state.baseCurrency, state.targetCurrency, parseFloat(state.amount))
    state.result = result.result
    state.rate = result.rate
    state.timestamp = new Date()

    const newEntry = {
      id: Date.now(),
      from: state.baseCurrency,
      to: state.targetCurrency,
      amount: parseFloat(state.amount),
      result: result.result,
      rate: result.rate,
      timestamp: new Date().toISOString(),
    }
    state.history = [newEntry, ...state.history.slice(0, 19)]
    localStorage.setItem('converter_history', JSON.stringify(state.history))
  } catch (error) {
    console.error('Conversion failed:', error)
    // Try to use cached rate
    const cached = loadCurrencyCache(`${state.baseCurrency}-${state.targetCurrency}`)
    if (cached) {
      state.rate = cached.rate
      state.result = parseFloat(state.amount) * cached.rate
      state.timestamp = new Date(cached.timestamp)
    } else {
      alert('Conversion failed. Make sure you have internet connection or try again later.')
    }
  }

  state.loading = false
  renderConverter()
}

// ==================== NAVIGATION ====================
function renderNav() {
  const nav = document.createElement('div')
  nav.className = 'nav-bar'
  const tabs = [
    { id: 'calculator', icon: '🧮', label: 'Calculator' },
    { id: 'notes', icon: '📝', label: 'Notes' },
    { id: 'converter', icon: '💱', label: 'Converter' },
  ]
  tabs.forEach(tab => {
    const btn = document.createElement('button')
    btn.className = `nav-button ${currentTab === tab.id ? 'active' : ''}`
    btn.innerHTML = `<span>${tab.icon}</span><span>${tab.label}</span>`
    btn.addEventListener('click', () => switchTab(tab.id))
    nav.appendChild(btn)
  })
  document.body.appendChild(nav)
}

function switchTab(tabId) {
  currentTab = tabId
  document.querySelector('.nav-bar')?.remove()
  if (tabId === 'calculator') renderCalculator()
  else if (tabId === 'notes') { notesState.notes = loadNotes(); renderNotes() }
  else if (tabId === 'converter') renderConverter()
  renderNav()
}

// ==================== INIT ====================
function init() {
  app.style.cssText = 'display: flex; flex-direction: column; height: 100vh; width: 100%;'
  converterState.currencies = getCurrencies()
  converterState.isOffline = !navigator.onLine
  window.addEventListener('online', () => { converterState.isOffline = false; if (currentTab === 'converter') renderConverter() })
  window.addEventListener('offline', () => { converterState.isOffline = true; if (currentTab === 'converter') renderConverter() })
  const saved = localStorage.getItem('converter_history')
  if (saved) converterState.history = JSON.parse(saved)
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(err => console.log('SW registration failed:', err))
  renderCalculator()
  renderNav()
}

init()
