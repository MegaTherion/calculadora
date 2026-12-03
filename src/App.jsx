import React, { useCallback, useEffect, useState } from 'react';

const operators = {
  divide: '÷',
  multiply: '×',
  subtract: '−',
  add: '+',
};

function calculate(left, right, operator) {
  switch (operator) {
    case 'add':
      return left + right;
    case 'subtract':
      return left - right;
    case 'multiply':
      return left * right;
    case 'divide':
      return right === 0 ? null : left / right;
    default:
      return right;
  }
}

function formatNumber(value) {
  if (!Number.isFinite(value)) return 'Error';
  const rounded = Number(value.toPrecision(10));
  return String(rounded);
}

function App() {
  const [display, setDisplay] = useState('0');
  const [storedValue, setStoredValue] = useState(null);
  const [pendingOperator, setPendingOperator] = useState(null);
  const [replaceDisplay, setReplaceDisplay] = useState(true);
  const [expression, setExpression] = useState('');
  const [lastOperation, setLastOperation] = useState(null);

  const clear = useCallback(() => {
    setDisplay('0');
    setStoredValue(null);
    setPendingOperator(null);
    setReplaceDisplay(true);
    setExpression('');
    setLastOperation(null);
  }, []);

  const enterDigit = useCallback((digit) => {
    if (display === 'Error' || replaceDisplay) {
      setDisplay(digit === '.' ? '0.' : digit);
      setReplaceDisplay(false);
      return;
    }
    if (digit === '.' && display.includes('.')) return;
    if (display.replace('-', '').replace('.', '').length >= 12) return;
    setDisplay(digit === '.' && display === '0' ? '0.' : display + digit);
  }, [display, replaceDisplay]);

  const chooseOperator = useCallback((operator) => {
    const current = Number(display);
    if (!Number.isFinite(current)) {
      clear();
      return;
    }

    if (pendingOperator && !replaceDisplay) {
      const result = calculate(storedValue, current, pendingOperator);
      if (result === null) {
        setDisplay('Error');
        setExpression('No se puede dividir entre cero');
        setStoredValue(null);
        setPendingOperator(null);
        setReplaceDisplay(true);
        return;
      }
      const formatted = formatNumber(result);
      setDisplay(formatted);
      setStoredValue(result);
      setPendingOperator(operator);
      setExpression(`${formatted} ${operators[operator]}`);
    } else {
      setStoredValue(current);
      setPendingOperator(operator);
      setExpression(`${display} ${operators[operator]}`);
    }
    setReplaceDisplay(true);
    setLastOperation(null);
  }, [clear, display, pendingOperator, replaceDisplay, storedValue]);

  const equals = useCallback(() => {
    if (pendingOperator && storedValue !== null) {
      const right = Number(display);
      const result = calculate(storedValue, right, pendingOperator);
      if (result === null) {
        setDisplay('Error');
        setExpression('No se puede dividir entre cero');
        setStoredValue(null);
        setPendingOperator(null);
        setReplaceDisplay(true);
        setLastOperation(null);
        return;
      }
      setDisplay(formatNumber(result));
      setExpression(`${formatNumber(storedValue)} ${operators[pendingOperator]} ${display} =`);
      setLastOperation({ operator: pendingOperator, value: right });
      setStoredValue(null);
      setPendingOperator(null);
      setReplaceDisplay(true);
      return;
    }

    if (lastOperation) {
      const left = Number(display);
      const result = calculate(left, lastOperation.value, lastOperation.operator);
      if (result !== null) {
        setDisplay(formatNumber(result));
        setExpression(`${formatNumber(left)} ${operators[lastOperation.operator]} ${formatNumber(lastOperation.value)} =`);
      }
      setReplaceDisplay(true);
    }
  }, [display, lastOperation, pendingOperator, storedValue]);

  const applyPercent = useCallback(() => {
    if (display === 'Error') return;
    setDisplay(formatNumber(Number(display) / 100));
    setReplaceDisplay(true);
  }, [display]);

  const toggleSign = useCallback(() => {
    if (display === 'Error' || display === '0') return;
    setDisplay(display.startsWith('-') ? display.slice(1) : `-${display}`);
  }, [display]);

  const backspace = useCallback(() => {
    if (display === 'Error') {
      clear();
      return;
    }
    if (replaceDisplay) return;
    setDisplay((current) => {
      const next = current.slice(0, -1);
      return !next || next === '-' ? '0' : next;
    });
  }, [clear, display, replaceDisplay]);

  const handleKeyDown = useCallback((event) => {
    if (/^[0-9.]$/.test(event.key)) {
      event.preventDefault();
      enterDigit(event.key);
    } else if (event.key === '+') {
      event.preventDefault();
      chooseOperator('add');
    } else if (event.key === '-') {
      event.preventDefault();
      chooseOperator('subtract');
    } else if (event.key === '*') {
      event.preventDefault();
      chooseOperator('multiply');
    } else if (event.key === '/') {
      event.preventDefault();
      chooseOperator('divide');
    } else if (event.key === 'Enter' || event.key === '=') {
      event.preventDefault();
      equals();
    } else if (event.key === 'Escape') {
      clear();
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      backspace();
    } else if (event.key === '%') {
      applyPercent();
    }
  }, [applyPercent, backspace, chooseOperator, clear, enterDigit, equals]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const buttons = [
    { label: 'AC', action: clear, kind: 'utility', aria: 'Borrar todo' },
    { label: '±', action: toggleSign, kind: 'utility', aria: 'Cambiar signo' },
    { label: '%', action: applyPercent, kind: 'utility', aria: 'Porcentaje' },
    { label: '÷', action: () => chooseOperator('divide'), kind: 'operator', aria: 'Dividir' },
    { label: '7', action: () => enterDigit('7') },
    { label: '8', action: () => enterDigit('8') },
    { label: '9', action: () => enterDigit('9') },
    { label: '×', action: () => chooseOperator('multiply'), kind: 'operator', aria: 'Multiplicar' },
    { label: '4', action: () => enterDigit('4') },
    { label: '5', action: () => enterDigit('5') },
    { label: '6', action: () => enterDigit('6') },
    { label: '−', action: () => chooseOperator('subtract'), kind: 'operator', aria: 'Restar' },
    { label: '1', action: () => enterDigit('1') },
    { label: '2', action: () => enterDigit('2') },
    { label: '3', action: () => enterDigit('3') },
    { label: '+', action: () => chooseOperator('add'), kind: 'operator', aria: 'Sumar' },
    { label: '0', action: () => enterDigit('0'), kind: 'zero' },
    { label: '.', action: () => enterDigit('.'), aria: 'Punto decimal' },
    { label: '=', action: equals, kind: 'equals', aria: 'Igual' },
  ];

  return (
    <main className="page-shell">
      <header className="masthead">
        <a className="wordmark" href="/" aria-label="Cuenta clara, inicio">
          <span className="wordmark-icon" aria-hidden="true">c</span>
          cuenta clara
        </a>
        <span className="masthead-note">Las cuentas, en su sitio.</span>
      </header>

      <section className="workspace" aria-label="Calculadora">
        <div className="intro">
          <p className="intro-kicker">Una herramienta sencilla</p>
          <h1>Haz espacio<br />para lo importante.</h1>
          <p className="intro-copy">
            Sumas rápidas, cuentas del día a día y todo lo que merece quedar claro.
          </p>
          <p className="keyboard-hint">
            <span className="keycap">↵</span>
            También puedes usar tu teclado
          </p>
        </div>

        <div className="calculator">
          <div className="display-panel" aria-live="polite" aria-atomic="true">
            <div className="expression">{expression || '\u00a0'}</div>
            <output className={`display-value${display === 'Error' ? ' is-error' : ''}`}>
              {display}
            </output>
          </div>
          <div className="keypad">
            {buttons.map(({ label, action, kind = '', aria }) => (
              <button
                className={`key ${kind}`}
                type="button"
                key={label}
                onClick={action}
                aria-label={aria || label}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="calculator-footnote">Cuenta clara, sin complicaciones.</p>
        </div>
      </section>

      <footer className="page-footer">
        <span>Hecha para el día a día</span>
        <span className="footer-dot" aria-hidden="true" />
        <span>Simplemente funciona</span>
      </footer>
    </main>
  );
}

export default App;
