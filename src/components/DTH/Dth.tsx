import React, { useState, useEffect } from 'react';

const Dth = () => {
  const [seconds, setSeconds] = useState(0); // Состояние для отслеживания секунд

  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds(prev => prev + 1); // Увеличиваем секунды каждую секунду
    }, 1000);

    return () => clearInterval(interval); // Очищаем интервал при размонтировании
  }, []);

  const containerStyle = {
    display: 'flex',
    width: '100%',
    alignItems: 'center', // Выравниваем по вертикали по центру
  };

  const divStyle: React.CSSProperties = {
    flex: 1,
    padding: '20px',
    boxSizing: 'border-box' as React.CSSProperties['boxSizing'],
    textAlign: 'center', // Центрируем текст внутри div
  };

  const timerStyle: React.CSSProperties = {
    padding: '10px',
    fontSize: '24px',
    fontWeight: 'bold',
  };

  return (
    <div style={containerStyle}>
      <div style={divStyle}>
        <p>Первый div</p>
      </div>
      <div style={{ ...divStyle, textAlign: 'center' }}>
        <div style={timerStyle}>
          {seconds} секунд
        </div>
      </div>
      <div style={divStyle}>
        <p>Второй div</p>
      </div>
    </div>
  );
}

export default Dth;
